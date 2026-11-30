import { NextResponse } from "next/server";
import { claudeErrorMessage, getAnthropicClient } from "@/lib/anthropic";
import {
  geminiErrorMessage,
  geminiLogReason,
  generateGeminiJson,
  getGeminiClient,
  isGeminiSelected,
} from "@/lib/gemini";
import {
  MAX_SCAN_FILE_BYTES,
  MAX_SCAN_FILE_LABEL,
  normalizePaymentScan,
  PAYMENT_SCAN_SCHEMA,
  paymentScanPrompt,
} from "@/lib/payment-scan";

// Reads the money details off a job document (receipt, invoice, payment schedule, change order)
// for Job Files. Uses the same AI provider as the Quote Checker (AI_PROVIDER in .env.local).

const ACCEPTED_TYPES: Record<string, true> = {
  "application/pdf": true,
  "image/jpeg": true,
  "image/png": true,
  "image/webp": true,
};

const SCAN_TOOL = {
  name: "record_payment_document",
  description: "Record the money details on a home repair job document.",
  input_schema: PAYMENT_SCAN_SCHEMA,
};

const READ_FAILED = "Could not read that document. Try a clearer photo, or add the payments by hand.";
const AI_UNAVAILABLE = "The AI assistant isn't available right now. Please try again later.";

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Could not read the upload." }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file was uploaded." }, { status: 400 });
  }
  if (!ACCEPTED_TYPES[file.type]) {
    return NextResponse.json({ error: "Please use a photo (JPEG, PNG, WEBP) or a PDF." }, { status: 400 });
  }
  if (file.size > MAX_SCAN_FILE_BYTES) {
    return NextResponse.json({ error: `File is too large (${MAX_SCAN_FILE_LABEL} max).` }, { status: 400 });
  }

  // The person's own date, so "already paid" vs "still due" matches their calendar.
  const sentToday = formData.get("today");
  const today =
    typeof sentToday === "string" && /^\d{4}-\d{2}-\d{2}$/.test(sentToday)
      ? sentToday
      : new Date().toISOString().slice(0, 10);

  const base64Data = Buffer.from(await file.arrayBuffer()).toString("base64");
  const prompt = paymentScanPrompt(today);

  if (isGeminiSelected()) {
    let client;
    try {
      client = getGeminiClient();
    } catch (error) {
      console.error("AI is not configured:", error);
      return NextResponse.json({ error: AI_UNAVAILABLE }, { status: 503 });
    }
    try {
      const raw = await generateGeminiJson(
        client,
        [{ inlineData: { mimeType: file.type, data: base64Data } }, { text: prompt }],
        PAYMENT_SCAN_SCHEMA
      );
      if (!raw) return NextResponse.json({ error: READ_FAILED }, { status: 502 });
      return NextResponse.json(normalizePaymentScan(raw, today));
    } catch (error) {
      console.error(`Gemini could not read a payment document (${geminiLogReason(error)}):`, error);
      return NextResponse.json({ error: geminiErrorMessage(error, READ_FAILED) }, { status: 502 });
    }
  }

  let client;
  try {
    client = getAnthropicClient();
  } catch (error) {
    console.error("AI is not configured:", error);
    return NextResponse.json({ error: AI_UNAVAILABLE }, { status: 503 });
  }

  const documentBlock =
    file.type === "application/pdf"
      ? {
          type: "document" as const,
          source: { type: "base64" as const, media_type: "application/pdf" as const, data: base64Data },
        }
      : {
          type: "image" as const,
          source: {
            type: "base64" as const,
            media_type: file.type as "image/jpeg" | "image/png" | "image/webp",
            data: base64Data,
          },
        };

  try {
    const response = await client.messages.create({
      model: "claude-sonnet-5-5",
      max_tokens: 4096,
      tools: [SCAN_TOOL],
      // Claude Sonnet 5.5 rejects forcing a specific tool; the prompt asks for it instead.
      tool_choice: { type: "auto" },
      messages: [
        {
          role: "user",
          content: [documentBlock, { type: "text", text: `${prompt} Record it with the ${SCAN_TOOL.name} tool.` }],
        },
      ],
    });
    const toolUse = response.content.find((block) => block.type === "tool_use");
    if (!toolUse || toolUse.type !== "tool_use") {
      return NextResponse.json({ error: READ_FAILED }, { status: 502 });
    }
    return NextResponse.json(normalizePaymentScan(toolUse.input, today));
  } catch (error) {
    console.error("Claude could not read a payment document:", error);
    return NextResponse.json({ error: claudeErrorMessage(error, READ_FAILED) }, { status: 502 });
  }
}
