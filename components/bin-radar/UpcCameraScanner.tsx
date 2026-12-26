"use client";

import * as React from "react";
import { Camera, Flashlight, Keyboard, ScanBarcode, X } from "lucide-react";

interface UpcCameraScannerProps {
  onDetected: (upc: string) => void;
  onClose: () => void;
}

type BarcodeDetectorCtor = new (options?: { formats?: string[] }) => {
  detect(source: HTMLVideoElement): Promise<Array<{ rawValue?: string }>>;
};

export function UpcCameraScanner({ onDetected, onClose }: UpcCameraScannerProps) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const [status, setStatus] = React.useState<"initializing" | "scanning" | "unsupported" | "error">("initializing");
  const [errorText, setErrorText] = React.useState<string | null>(null);
  const [torchOn, setTorchOn] = React.useState(false);
  const [torchSupported, setTorchSupported] = React.useState(false);
  const [manualUpc, setManualUpc] = React.useState("");

  const stopCamera = React.useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    let active = true;
    let rafId = 0;

    async function start() {
      const Detector = (window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }).BarcodeDetector;

      if (!navigator.mediaDevices?.getUserMedia) {
        setStatus("unsupported");
        setErrorText("Camera access is unavailable in this browser. Type the UPC digits below instead.");
        return;
      }

      if (!Detector) {
        setStatus("unsupported");
        setErrorText(
          "Live barcode auto-detection isn't exposed in this browser (e.g., iOS Safari). Enter the 12–17 digit comic UPC below for instant lookup."
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        const videoTrack = stream.getVideoTracks()[0];
        const caps = (videoTrack?.getCapabilities?.() ?? {}) as { torch?: boolean };
        if (caps.torch) setTorchSupported(true);

        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }

        const detector = new Detector({
          formats: ["upc_a", "upc_e", "ean_13", "ean_8", "code_128"],
        });

        setStatus("scanning");

        const scanLoop = async () => {
          if (!active) return;
          const el = videoRef.current;
          if (el && el.readyState >= 2) {
            try {
              const results = await detector.detect(el);
              const hit = results.find((r) => r.rawValue && r.rawValue.replace(/\D/g, "").length >= 8);
              if (hit?.rawValue) {
                const digits = hit.rawValue.replace(/\D/g, "");
                navigator.vibrate?.(40);
                stopCamera();
                onDetected(digits);
                return;
              }
            } catch {
              // Ignore single-frame decode misses
            }
          }
          rafId = window.requestAnimationFrame(() => {
            window.setTimeout(scanLoop, 180);
          });
        };

        scanLoop();
      } catch (err) {
        if (!active) return;
        setStatus("error");
        setErrorText(
          err instanceof Error
            ? `Camera permission denied or unavailable (${err.message}). Type the UPC digits below instead.`
            : "Unable to start camera. Type the UPC digits below instead."
        );
      }
    }

    start();

    return () => {
      active = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      stopCamera();
    };
  }, [onDetected, stopCamera]);

  async function toggleTorch() {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torchOn;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchOn(next);
    } catch {
      // Ignore if device rejects torch constraint
    }
  }

  function submitManual(e: React.FormEvent) {
    e.preventDefault();
    const digits = manualUpc.replace(/\D/g, "");
    if (digits.length >= 8) {
      stopCamera();
      onDetected(digits);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#05070C]/95 backdrop-blur-xl text-slate-100"
      role="dialog"
      aria-modal="true"
      aria-label="Comic UPC Barcode Scanner"
      style={{
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-3">
        <div className="flex items-center gap-2">
          <ScanBarcode className="h-5 w-5 text-emerald-400" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white">Show-Floor UPC Scanner</p>
            <p className="text-[11px] text-slate-400">Point at cover barcode or enter UPC digits</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {torchSupported && (
            <button
              type="button"
              onClick={toggleTorch}
              aria-label={torchOn ? "Turn flashlight off" : "Turn flashlight on"}
              className={`flex h-10 w-10 items-center justify-center rounded-lg border ${
                torchOn
                  ? "border-amber-400 bg-amber-500/20 text-amber-300"
                  : "border-slate-700 bg-slate-900 text-slate-300"
              }`}
            >
              <Flashlight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              stopCamera();
              onClose();
            }}
            aria-label="Close barcode scanner"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700 bg-slate-900 text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Camera Viewfinder */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden bg-black p-4">
        {status === "scanning" || status === "initializing" ? (
          <>
            <video
              ref={videoRef}
              playsInline
              muted
              className="h-full w-full max-w-lg rounded-2xl object-cover border border-slate-800"
            />
            {/* Reticle overlay */}
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-8">
              <div className="relative h-40 w-full max-w-xs rounded-xl border-2 border-emerald-400/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.45)]">
                <div className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 bg-emerald-400/90 shadow-[0_0_12px_#34d399]" />
                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/80 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-emerald-300">
                  {status === "initializing" ? "Starting camera..." : "Align barcode inside frame"}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="max-w-sm rounded-2xl border border-slate-800 bg-[#0B101C] p-6 text-center space-y-3">
            <Camera className="mx-auto h-8 w-8 text-cyan-400" />
            <p className="text-sm font-semibold text-white">Manual UPC Entry Ready</p>
            <p className="text-xs leading-relaxed text-slate-400">{errorText}</p>
          </div>
        )}
      </div>

      {/* Always-available Numeric UPC Fallback Bar */}
      <form
        onSubmit={submitManual}
        className="border-t border-slate-800 bg-[#090D16] p-4 space-y-2"
      >
        <label htmlFor="manual-upc-input" className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-slate-400">
          <Keyboard className="h-3.5 w-3.5 text-cyan-400" />
          <span>Enter Comic UPC / Barcode (8–17 digits)</span>
        </label>
        <div className="flex gap-2">
          <input
            id="manual-upc-input"
            type="text"
            inputMode="numeric"
            pattern="[0-9\-\s]*"
            value={manualUpc}
            onChange={(e) => setManualUpc(e.target.value)}
            placeholder="e.g. 07099230410310"
            className="min-h-[46px] flex-1 rounded-xl border border-slate-700 bg-[#0E1422] px-3.5 text-base font-mono text-white placeholder:text-slate-500 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={manualUpc.replace(/\D/g, "").length < 8}
            className="min-h-[46px] shrink-0 rounded-xl bg-emerald-400 px-5 text-xs font-bold uppercase tracking-wider text-slate-950 disabled:opacity-40"
          >
            Lookup
          </button>
        </div>
      </form>
    </div>
  );
}
