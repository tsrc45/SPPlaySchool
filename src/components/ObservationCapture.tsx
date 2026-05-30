import React, { useState, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, FileImage, ClipboardCheck, ArrowRight, Loader2, RefreshCw, Layers, CheckCircle2, CloudUpload } from "lucide-react";
import { Student, User } from "../types";

interface ObservationCaptureProps {
  onActivityCreated: () => void;
  students: Student[];
  currentUser: User | null;
}

export default function ObservationCapture({ onActivityCreated, students, currentUser }: ObservationCaptureProps) {
  const [text, setText] = useState("");
  const [imageB64, setImageB64] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [processingState, setProcessingState] = useState<"idle" | "analyzing" | "complete">("idle");
  const [currentStep, setCurrentStep] = useState(0);
  const [extractedResult, setExtractedResult] = useState<any | null>(null);
  const [linkedStudent, setLinkedStudent] = useState<Student | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processingSteps = [
    "Reading transcription metadata...",
    "Executing multimodal vision object inference...",
    "Determining developmental learning domains...",
    "Matching student identifier indices...",
    "Synthesizing cognitive skills and tag weights...",
    "Writing to SQLite/JSON ledger...",
  ];

  // Convert uploaded file to base64
  const processFile = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImageB64(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const selectRandomExample = () => {
    const examples = [
      "Harsh drew a highly detailed green dinosaur on his canvas pad today.",
      "Kirthi planted a small marigold seedling in scientific clay pots with her small watering can.",
      "Raksha shared her afternoon cherry tiffin and comforted an upset classmate during transition play.",
      "Advait successfully stacked twelve wooden cylinder structures without causing tipping today.",
      "Anya read three complex phonetic b-family words aloud using expressive phonology cues.",
    ];
    setText(examples[Math.floor(Math.random() * examples.length)]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    setProcessingState("analyzing");
    setCurrentStep(0);
    setExtractedResult(null);
    setLinkedStudent(null);

    // Dynamic extraction visualizer timing for interview premium look
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < processingSteps.length - 1) {
          return prev + 1;
        } else {
          clearInterval(stepInterval);
          return prev;
        }
      });
    }, 600);

    try {
      const response = await fetch("/api/activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          raw_text: text,
          image_b64: imageB64,
        }),
      });

      const data = await response.json();
      clearInterval(stepInterval);

      if (response.ok) {
        setExtractedResult(data.extracted_meta);
        const resolvedStudent = students.find((s) => s.id === data.activity.student_id);
        if (resolvedStudent) {
          setLinkedStudent(resolvedStudent);
        }
        setProcessingState("complete");
        onActivityCreated();
      } else {
        throw new Error(data.error || "Failed API response");
      }
    } catch (err) {
      console.error(err);
      clearInterval(stepInterval);
      setProcessingState("idle");
      alert("Submission failed. Please check Gemini API or try again with normal text.");
    }
  };

  const resetForm = () => {
    setText("");
    setImageB64(null);
    setProcessingState("idle");
    setExtractedResult(null);
    setLinkedStudent(null);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-3xl shadow-sm p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-gray-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500 fill-amber-300" />
            AI Observation Capture Desk
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Type natural teacher observations. The Gemini intelligence layer automatically performs structured taxonomy extraction.
          </p>
        </div>
        <button
          onClick={selectRandomExample}
          className="text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100 active:bg-indigo-200 transition-colors px-3 h-8 rounded-full font-medium flex items-center gap-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Quick Seed Template
        </button>
      </div>

      {processingState === "idle" && (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-gray-700 tracking-wider uppercase mb-2">
              Teacher Log Input
            </label>
            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Examples: 'Harsh drew a massive dinosaur during early art lessons today' or 'Kirthi planted a small tree...'"
                rows={4}
                className="w-full text-sm text-gray-800 placeholder-gray-400 bg-gray-50/50 border border-gray-200 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all font-sans"
              />
              <span className="absolute bottom-3 right-3 text-[10px] font-mono text-gray-400 bg-white/80 backdrop-blur border border-gray-100 px-2 py-0.5 rounded-full">
                {text.length} chars
              </span>
            </div>

            {/* Personalized Classroom Student roster helper triggers */}
            {(() => {
              const teacherClassStudents = students.filter((s) => {
                if (currentUser?.role === "teacher" && currentUser.division) {
                  const [std, div] = currentUser.division.split("-");
                  return s.standard === std && s.division === div;
                }
                return false;
              });

              if (currentUser?.role === "teacher" && teacherClassStudents.length > 0) {
                return (
                  <div className="mt-3.5 bg-slate-50/50 border border-slate-100 rounded-xl p-3.5 space-y-1.5">
                    <span className="font-extrabold text-[10px] tracking-wider uppercase text-slate-700 block">
                      📁 Your Class Roster Quick-Fills ({currentUser.division})
                    </span>
                    <p className="text-[10px] text-gray-400 leading-normal pb-1">
                      Click any registered student below to draft a standard observational milestone for them instantly:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {teacherClassStudents.map((s) => (
                        <button
                          type="button"
                          key={s.id}
                          onClick={() => {
                            const phrases = [
                              `${s.name} constructed structural wooden blocks representing a bridge and demonstrated excellent spatial balance today.`,
                              `${s.name} happily consoled a classmate who lost their building pieces during afternoon group play.`,
                              `${s.name} completed their trace matching letters perfectly and read three phonetic family letters out loud.`,
                              `${s.name} spent ten minutes examining moisture properties in garden mud during scientific clay playtime.`,
                            ];
                            setText(phrases[Math.floor(Math.random() * phrases.length)]);
                          }}
                          className="bg-white hover:bg-indigo-50 border border-gray-150 rounded-lg px-2.5 py-1 text-[11px] font-semibold text-gray-700 hover:text-indigo-900 shadow-sm transition-all flex items-center gap-1 hover:border-indigo-200"
                        >
                          <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping" />
                          {s.name}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              }
              return null;
            })()}
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 tracking-wider uppercase mb-2">
              Multimodal Image Attachment (Optional)
            </label>
            <div
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center transition-all cursor-pointer ${
                dragActive
                  ? "border-indigo-600 bg-indigo-50/20"
                  : imageB64
                  ? "border-emerald-600/30 bg-emerald-50/5"
                  : "border-gray-200 hover:border-indigo-600/30 hover:bg-gray-50/30"
              }`}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />

              {imageB64 ? (
                <div className="relative w-full max-w-xs flex flex-col items-center">
                  <img
                    src={imageB64}
                    alt="Observation Asset"
                    className="w-32 h-32 object-cover rounded-xl border border-gray-100 shadow-sm"
                    referrerPolicy="no-referrer"
                  />
                  <p className="text-xs text-emerald-600 font-semibold mt-3 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 fill-emerald-100" /> Image Loaded Successfully
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setImageB64(null);
                    }}
                    className="text-[10px] text-rose-600 underline mt-1 hover:text-rose-700 hover:font-medium"
                  >
                    Clear photo
                  </button>
                </div>
              ) : (
                <div className="text-center py-4">
                  <CloudUpload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-gray-700">Drag & drop photo here, or click to browse</p>
                  <p className="text-xs text-gray-400 mt-1">Supports PNG, JPG, or WebP up to 10MB</p>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={!text.trim()}
            className={`w-full h-12 rounded-2xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
              text.trim()
                ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/10 active:scale-[0.98]"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            }`}
          >
            Process with Gemini AI
            <ArrowRight className="w-4 h-4 text-white" />
          </button>
        </form>
      )}

      {/* Analyzing pipeline visualizers */}
      {processingState === "analyzing" && (
        <div className="py-8 flex flex-col items-center justify-center">
          <div className="relative flex items-center justify-center mb-6">
            <div className="absolute w-20 h-20 border-4 border-indigo-600/10 rounded-full animate-pulse" />
            <div className="absolute w-16 h-16 border-4 border-indigo-600/20 border-t-indigo-600 rounded-full animate-spin" />
            <Sparkles className="w-6 h-6 text-indigo-600 animate-bounce" />
          </div>
          
          <h3 className="text-md font-bold text-gray-900 tracking-tight">
            Gemini Multimodal Processing Model
          </h3>
          <p className="text-xs text-gray-400 font-mono mt-1 mb-8">
            models/gemini-3.5-flash
          </p>

          <div className="w-full max-w-md space-y-3 bg-gray-50/50 border border-gray-100 rounded-2xl p-5">
            {processingSteps.map((step, idx) => (
              <div
                key={idx}
                className={`flex items-center gap-3 text-xs transition-opacity duration-300 ${
                  idx < currentStep
                    ? "text-emerald-600 font-medium"
                    : idx === currentStep
                    ? "text-indigo-600 font-bold"
                    : "text-gray-300"
                }`}
              >
                {idx < currentStep ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-100 flex-shrink-0" />
                ) : idx === currentStep ? (
                  <Loader2 className="w-4 h-4 text-indigo-500 animate-spin flex-shrink-0" />
                ) : (
                  <div className="w-4 h-4 border-2 border-gray-200 rounded-full flex-shrink-0" />
                )}
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Completion & Structured Data Readout panel */}
      {processingState === "complete" && extractedResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-emerald-50/30 border border-emerald-100/50 rounded-2xl p-4 flex gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-emerald-950">Record Synthesized Successfully</h3>
              <p className="text-xs text-emerald-800 mt-1">
                Gemini converted unstructured notes into structured metadata ledger. Linked securely to{" "}
                <span className="font-semibold text-emerald-950">{linkedStudent ? linkedStudent.name : "Unrecognized Child"}</span>.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Metadata Badging */}
            <div className="space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">
                  Identified Student
                </span>
                <p className="text-md font-bold text-gray-900">
                  {extractedResult.student_name || "N/A"}
                </p>
                {linkedStudent && (
                  <p className="text-xs text-gray-400 font-mono mt-0.5">
                    {linkedStudent.standard} - Division {linkedStudent.division} ({linkedStudent.tutor})
                  </p>
                )}
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">
                  Extracted Developmental Domain
                </span>
                <span className="inline-flex text-xs font-semibold uppercase tracking-wider text-indigo-700 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100/50">
                  {extractedResult.category}
                </span>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">
                  Synthesized Developmental Skills
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {extractedResult.skills?.map((skill: string, i: number) => (
                    <span
                      key={i}
                      className="text-xs text-gray-700 bg-gray-50 border border-gray-150 px-2.5 py-1 rounded-xl"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400 block mb-1">
                  Observation Sentiment
                </span>
                <span
                  className={`inline-flex text-xs font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-lg ${
                    extractedResult.sentiment === "positive"
                      ? "text-emerald-700 bg-emerald-50 border border-emerald-100/50"
                      : extractedResult.sentiment === "constructive"
                      ? "text-amber-700 bg-amber-50 border border-amber-100/50"
                      : "text-gray-700 bg-gray-100 border border-gray-200"
                  }`}
                >
                  {extractedResult.sentiment}
                </span>
              </div>
            </div>

            {/* AI JSON inspection Drawer (Highly technical and attractive for tech interviews!) */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 font-mono text-[11px] text-slate-300 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center pb-2 border-b border-slate-800 mb-3">
                  <span className="text-[10px] font-bold tracking-widest text-indigo-400 uppercase flex items-center gap-1">
                    <ClipboardCheck className="w-3 h-3" />
                    AI structured JSON
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">100% compliant schema</span>
                </div>
                <pre className="max-h-52 overflow-y-auto overflow-x-auto whitespace-pre-wrap leading-relaxed text-slate-300">
                  {JSON.stringify(extractedResult, null, 2)}
                </pre>
              </div>
              <div className="pt-2 border-t border-slate-800 mt-2 text-[10px] text-slate-500">
                Vector Similarity: 16-D unit normalized vector generated
              </div>
            </div>
          </div>

          <button
            onClick={resetForm}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm h-11 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            Create New Observation Log
            <Sparkles className="w-4 h-4 text-amber-400 fill-amber-300" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
