"use client";

import { useEffect, useRef, useState } from "react";

// Which browser and computer this is, only to word the "how to allow the camera" steps.
function browserName() {
  const ua = navigator.userAgent;
  if (/Edg\//.test(ua)) return "Microsoft Edge";
  if (/Firefox\//.test(ua)) return "Firefox";
  if (/Chrome\//.test(ua)) return "Google Chrome";
  if (/Safari\//.test(ua)) return "Safari";
  return "your browser";
}

function siteSettingSteps(browser: string) {
  if (browser === "Safari") return "Safari menu → Settings for This Website → Camera → Allow";
  if (browser === "Firefox") return "click the camera icon in the address bar and remove the block";
  return "click the icon just left of the web address → Camera → Allow";
}

// Tells the person exactly what is blocking the camera: the browser, or the computer itself.
function cameraErrorMessage(e: unknown): string {
  const { name = "", message = "" } = (e ?? {}) as { name?: string; message?: string };
  const browser = browserName();
  const isMac = /Macintosh|Mac OS X/.test(navigator.userAgent);
  const upload = "Or use \"Upload photo or PDF\" instead.";
  const systemSteps = isMac
    ? `On your Mac, open System Settings → Privacy & Security → Camera and turn on ${browser}. Then quit ${browser} completely (⌘Q), reopen it, and try again.`
    : `Open your computer's camera privacy settings (Windows: Settings → Privacy & security → Camera) and allow ${browser}. Then restart ${browser} and try again.`;

  if (name === "NotAllowedError" || name === "SecurityError") {
    // Chrome and Edge say "by system" when the computer, not the browser, is blocking it.
    if (/system/i.test(message)) return `Your computer is blocking ${browser} from using the camera. ${systemSteps} ${upload}`;
    return `${browser} is blocking the camera for this site. To allow it, ${siteSettingSteps(browser)}, then press Try again. If it's already allowed there: ${systemSteps} ${upload}`;
  }
  if (name === "NotFoundError" || name === "OverconstrainedError") return `No camera was found. ${upload}`;
  if (name === "NotReadableError" || name === "AbortError") {
    return `The camera is busy or couldn't start. Quit other apps that use it (Zoom, FaceTime, Teams, Photo Booth), then press Try again. If that doesn't help: ${systemSteps} ${upload}`;
  }
  return `Couldn't start the camera (${name || "unknown problem"}). Press Try again. ${upload}`;
}

// A camera window for computers (laptops' webcams). Phones don't need it: their file picker
// opens the phone camera directly. Uses the browser's built-in camera access, so the browser
// asks the person for permission the first time. Nothing is recorded; only the one photo they
// take is handed back.
export default function CameraCapture({
  onCapture,
  onClose,
}: {
  onCapture: (photo: File) => void;
  onClose: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0); // bumped by "Try again"

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;
    (async () => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setError(
          window.isSecureContext
            ? "This browser can't use the camera. Use \"Upload photo or PDF\" instead."
            : "The camera only works on a secure (https) address. Use \"Upload photo or PDF\" instead."
        );
        return;
      }
      try {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment", width: { ideal: 1920 }, height: { ideal: 1080 } },
            audio: false,
          });
        } catch (e) {
          // Some webcams and browsers reject the preferred size or camera side: ask for any camera.
          const name = (e as { name?: string } | null)?.name;
          if (name !== "OverconstrainedError" && name !== "NotReadableError") throw e;
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
        if (cancelled) return stream.getTracks().forEach((t) => t.stop());
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch (e) {
        if (!cancelled) setError(cameraErrorMessage(e));
      }
    })();
    // Turn the camera off (and its light) as soon as this window closes.
    return () => {
      cancelled = true;
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [attempt]);

  function tryAgain() {
    setError(null);
    setReady(false);
    setAttempt((n) => n + 1);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function takePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return setError("Couldn't take the photo. Try again.");
        onCapture(new File([blob], `warranty-photo-${Date.now()}.jpg`, { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9
    );
  }

  return (
    <div role="dialog" aria-modal="true" aria-label="Take a photo"
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-4">
      <div className="flex w-full max-w-2xl flex-col gap-4 rounded-2xl border border-border bg-card p-5 text-card-foreground">
        <h3 className="font-heading text-lg">Take a photo</h3>
        {error ? (
          <p className="text-sm text-destructive" role="alert">{error}</p>
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              Hold the warranty flat and fill the frame, in good light.
            </p>
            <video ref={videoRef} autoPlay playsInline muted onLoadedData={() => setReady(true)}
              className="aspect-video w-full rounded-xl bg-secondary object-contain" />
          </>
        )}
        <div className="flex gap-3">
          {error && (
            <button type="button" onClick={tryAgain}
              className="rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground transition-opacity hover:opacity-90">
              Try again
            </button>
          )}
          {!error && (
            <button type="button" onClick={takePhoto} disabled={!ready}
              className="rounded-full bg-primary px-5 py-2 text-sm text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-50">
              {ready ? "📷 Take photo" : "Starting camera…"}
            </button>
          )}
          <button type="button" onClick={onClose}
            className="rounded-full border border-border px-5 py-2 text-sm transition-colors hover:border-primary">
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
