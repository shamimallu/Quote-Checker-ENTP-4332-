import { NextResponse } from "next/server";
import { lookupArea } from "@/lib/area-lookup";

export async function GET(request: Request) {
  const zip = new URL(request.url).searchParams.get("zip") ?? "";
  const area = lookupArea(zip);
  if (!area) {
    return NextResponse.json({ error: `We don't have area figures for ZIP ${zip.slice(0, 5)}.` }, { status: 404 });
  }
  return NextResponse.json(area);
}
