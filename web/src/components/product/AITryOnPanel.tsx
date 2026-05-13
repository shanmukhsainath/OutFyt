"use client";
import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, ScanFace, Sparkles, X, ArrowRight,
  RotateCcw, ZoomIn, CheckCircle, AlertCircle,
  ImageIcon, Loader2
} from "lucide-react";

type Step = "idle" | "uploading" | "processing" | "done" | "error";

interface AITryOnPanelProps {
  productImage: string;   // The garment / product image URL
  productName: string;
  aiMatch?: number;
  initialPersonFile?: File | null;
  initialPersonPreview?: string | null;
}

export function AITryOnPanel({
  productImage,
  productName,
  aiMatch,
  initialPersonFile,
  initialPersonPreview,
}: AITryOnPanelProps) {
  const [step, setStep] = useState<Step>("idle");
  const [personPreview, setPersonPreview] = useState<string | null>(() => initialPersonPreview ?? null);
  const [personFile, setPersonFile] = useState<File | null>(() => initialPersonFile ?? null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((file: File) => {
    setPersonFile(file);
    setPersonPreview(URL.createObjectURL(file));
    setStep("idle");
    setResultUrl(null);
    setError(null);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleFileChange(file);
  }, [handleFileChange]);

  const runTryOnWithFile = useCallback(async (file: File) => {
    setStep("processing");
    setError(null);
    setResultUrl(null);

    try {
      const form = new FormData();
      form.append("person", file);
      form.append("garmentUrl", productImage);

      const res = await fetch("/api/tryon", { method: "POST", body: form });
      const json = await res.json();

      if (!res.ok || json.error) {
        throw new Error(json.error ?? "AI generation failed");
      }

      setResultUrl(json.resultUrl);
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStep("error");
    }
  }, [productImage]);

  const runTryOn = useCallback(async () => {
    if (!personFile) {
      fileInputRef.current?.click();
      return;
    }

    await runTryOnWithFile(personFile);
  }, [personFile, runTryOnWithFile]);

  const handleFileSelection = useCallback(async (file: File) => {
    handleFileChange(file);
    await runTryOnWithFile(file);
  }, [handleFileChange, runTryOnWithFile]);

  const reset = () => {
    setStep("idle");
    setPersonPreview(null);
    setPersonFile(null);
    setResultUrl(null);
    setError(null);
    setShowComparison(false);
  };

  return (
    <div className="bg-zinc-950 border border-zinc-800 rounded-3xl overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-violet-900/50 to-cyan-900/30 border-b border-violet-500/20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-violet-500 to-cyan-400 flex items-center justify-center shadow-lg">
            <ScanFace className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-white text-base">AI Try-On</h3>
            <p className="text-xs text-violet-300">Powered by public try-on API</p>
          </div>
        </div>
        {aiMatch && (
          <div className="flex items-center gap-1.5 bg-violet-500/20 border border-violet-500/30 rounded-full px-3 py-1">
            <Sparkles className="w-3.5 h-3.5 text-violet-300" />
            <span className="text-xs font-bold text-violet-300">{aiMatch}% match</span>
          </div>
        )}
      </div>

      <div className="p-6 space-y-6">

        {/* Step 1: Upload person photo */}
        <div>
          <p className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-violet-500 text-white text-xs flex items-center justify-center font-bold">1</span>
            Upload Your Photo
          </p>

          <div
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className={`relative rounded-2xl border-2 border-dashed transition-all cursor-pointer overflow-hidden ${
              personPreview
                ? "border-violet-500/60 bg-violet-500/5"
                : "border-zinc-700 hover:border-violet-500/60 hover:bg-violet-500/5 bg-zinc-900"
            }`}
            onClick={() => !personPreview && fileInputRef.current?.click()}
          >
            {personPreview ? (
              <div className="relative">
                <div className="relative h-64 w-full">
                  <Image src={personPreview} alt="Your photo" fill className="object-contain" />
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); reset(); }}
                  className="absolute top-3 right-3 w-8 h-8 bg-zinc-900/80 hover:bg-zinc-800 rounded-xl flex items-center justify-center border border-zinc-700 transition-colors"
                >
                  <X className="w-4 h-4 text-zinc-300" />
                </button>
                <div className="absolute bottom-3 left-3 bg-green-500/20 border border-green-500/30 rounded-xl px-2 py-1 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3 text-green-400" />
                  <span className="text-[10px] text-green-400 font-semibold">Photo ready</span>
                </div>
              </div>
            ) : (
              <div className="h-40 flex flex-col items-center justify-center gap-3 p-4">
                <div className="w-12 h-12 rounded-2xl bg-zinc-800 flex items-center justify-center">
                  <Upload className="w-6 h-6 text-zinc-500" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-white">Drop your photo here</p>
                  <p className="text-xs text-zinc-500 mt-0.5">or click to browse · JPG, PNG, WEBP</p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-violet-600 hover:bg-violet-500 text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Choose Photo
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && void handleFileSelection(e.target.files[0])}
            />
          </div>
        </div>

        {/* Step 2: Garment preview */}
        <div>
          <p className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-violet-500 text-white text-xs flex items-center justify-center font-bold">2</span>
            Garment to Try On
          </p>
          <div className="relative h-40 rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900">
            <Image src={productImage} alt={productName} fill className="object-contain" unoptimized />
            <div className="absolute bottom-2 left-2 right-2 glass rounded-xl px-3 py-1.5">
              <p className="text-xs text-white font-medium truncate">{productName}</p>
            </div>
          </div>
        </div>

        {/* Generate button */}
        <AnimatePresence mode="wait">
          {step === "idle" && (
            <motion.button
              key="generate-btn"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              disabled={!personFile}
              onClick={runTryOn}
              className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-bold text-base transition-all ${
                personFile
                  ? "bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-500 hover:to-cyan-500 text-white shadow-lg shadow-violet-500/25"
                  : "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700"
              }`}
            >
              <Sparkles className="w-5 h-5" />
              {personFile ? "Generate AI Try-On" : "Upload photo to continue"}
              {personFile && <ArrowRight className="w-4 h-4" />}
            </motion.button>
          )}

          {step === "processing" && (
            <motion.div
              key="processing"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full rounded-2xl bg-gradient-to-r from-violet-900/40 to-cyan-900/30 border border-violet-500/20 p-6 text-center space-y-3"
            >
              <div className="flex justify-center">
                <div className="relative w-14 h-14">
                  <div className="absolute inset-0 rounded-full border-4 border-violet-500/20" />
                  <div className="absolute inset-0 rounded-full border-4 border-violet-500 border-t-transparent animate-spin" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-violet-400" />
                  </div>
                </div>
              </div>
              <p className="text-white font-bold">AI is generating your try-on…</p>
              <p className="text-zinc-400 text-sm">This takes 30–90 seconds depending on the model queue.</p>
              <div className="flex justify-center gap-1 pt-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.3 }}
                    className="w-2 h-2 rounded-full bg-violet-400"
                  />
                ))}
              </div>
            </motion.div>
          )}

          {step === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full rounded-2xl bg-red-500/10 border border-red-500/20 p-5 space-y-3"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
                <p className="text-red-400 font-semibold text-sm">AI Try-On Failed</p>
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed">{error}</p>
              <div className="flex gap-2">
                <button
                  onClick={runTryOn}
                  className="flex items-center gap-1.5 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Retry
                </button>
                <button
                  onClick={reset}
                  className="px-4 py-2 text-zinc-400 hover:text-white text-xs font-semibold rounded-xl transition-colors"
                >
                  Reset
                </button>
              </div>
            </motion.div>
          )}

          {step === "done" && resultUrl && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-4"
            >
              {/* Success banner */}
              <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-2xl px-4 py-3">
                <CheckCircle className="w-4 h-4 text-green-400 shrink-0" />
                <p className="text-green-400 text-sm font-semibold">AI try-on generated successfully!</p>
              </div>

              {/* Result image */}
              <div className="relative rounded-2xl overflow-hidden border border-violet-500/30 bg-zinc-900">
                <div className="relative w-full h-96">
                  <Image
                    src={resultUrl}
                    alt="AI try-on result"
                    fill
                    className="object-contain"
                    unoptimized
                  />
                </div>
                <div className="absolute top-3 left-3 bg-violet-500/90 text-white text-xs font-bold px-2 py-1 rounded-lg flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Generated
                </div>
                <div className="absolute top-3 right-3 flex gap-2">
                  <a
                    href={resultUrl}
                    download="outfyt-tryon.png"
                    className="w-8 h-8 glass rounded-xl flex items-center justify-center text-white hover:bg-white/20 transition-colors"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </a>
                </div>
              </div>

              {/* Side-by-side comparison toggle */}
              <button
                onClick={() => setShowComparison(!showComparison)}
                className="w-full flex items-center justify-center gap-2 py-2.5 glass border border-zinc-700 hover:border-violet-500/40 text-sm font-medium text-zinc-300 hover:text-white rounded-2xl transition-all"
              >
                <ImageIcon className="w-4 h-4" />
                {showComparison ? "Hide" : "Show"} Side-by-Side Comparison
              </button>

              <AnimatePresence>
                {showComparison && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="grid grid-cols-2 gap-3 overflow-hidden"
                  >
                    <div className="space-y-2">
                      <p className="text-xs text-center text-zinc-500 font-medium">Original</p>
                      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-zinc-800 bg-zinc-900">
                        <Image src={personPreview!} alt="Original" fill className="object-cover" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-xs text-center text-violet-400 font-medium">AI Try-On ✨</p>
                      <div className="relative aspect-[3/4] rounded-2xl overflow-hidden border border-violet-500/30 bg-zinc-900">
                        <Image src={resultUrl} alt="AI result" fill className="object-contain" unoptimized />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Action buttons */}
              <div className="flex gap-3">
                <button
                  onClick={reset}
                  className="flex items-center gap-1.5 px-5 py-3 glass border border-zinc-700 hover:border-zinc-500 text-white text-sm font-semibold rounded-2xl transition-all"
                >
                  <RotateCcw className="w-4 h-4" /> Try Another
                </button>
                <button
                  onClick={runTryOn}
                  className="flex-1 flex items-center justify-center gap-1.5 py-3 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-semibold rounded-2xl transition-all border border-zinc-700"
                >
                  <Loader2 className="w-4 h-4" /> Regenerate
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Tips */}
        {step === "idle" && (
          <div className="border-t border-zinc-800 pt-4">
            <p className="text-xs text-zinc-500 font-semibold mb-2 uppercase tracking-wider">Tips for best results</p>
            <ul className="space-y-1.5 text-xs text-zinc-500">
              <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Use a full-body or upper-body photo</li>
              <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Stand against a plain background</li>
              <li className="flex items-center gap-2"><span className="text-green-400">✓</span> Good lighting improves accuracy</li>
              <li className="flex items-center gap-2"><span className="text-amber-400">~</span> Processing can take 30–90 seconds</li>
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
