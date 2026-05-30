import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, SlidersHorizontal, BookOpen, Calendar, HelpCircle, FileText, Bot, Compass, CheckCircle2, Trophy, Loader2, Sparkles } from "lucide-react";
import { Activity, Student } from "../types";

interface SearchPortalProps {
  activities: Activity[];
  students: Student[];
  onSearchExecuted: (query: string, semantic: boolean) => Promise<void>;
  searchResults: Activity[];
  searchMetadata: any;
  chatResponse: string | null;
  loading: boolean;
}

const CATEGORY_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  creative: { bg: "bg-rose-50/50", text: "text-rose-700", border: "border-rose-100" },
  cognitive: { bg: "bg-violet-50/50", text: "text-violet-700", border: "border-violet-100" },
  language: { bg: "bg-sky-50/50", text: "text-sky-700", border: "border-sky-100" },
  motor: { bg: "bg-emerald-50/50", text: "text-emerald-700", border: "border-emerald-100" },
  "social-emotional": { bg: "bg-amber-50/50", text: "text-amber-700", border: "border-amber-100" },
  scientific: { bg: "bg-teal-50/50", text: "text-teal-700", border: "border-teal-100" },
};

const parseInlineMarkdown = (line: string) => {
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g;
  const parts = line.split(regex);
  
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-extrabold text-slate-950 font-sans">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={i} className="font-semibold text-indigo-900 italic font-sans">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-1 py-0.5 rounded border border-indigo-150">
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
};

const renderMarkdown = (text: string) => {
  return text.split("\n").map((line, index) => {
    if (line.startsWith("### ")) {
      const title = line.replace("### ", "");
      return (
        <h4 key={index} className="text-xs uppercase font-extrabold text-indigo-950 mt-4 mb-1.5 tracking-wider flex items-center gap-1.5 font-sans">
          {parseInlineMarkdown(title)}
        </h4>
      );
    }
    if (line.startsWith("## ")) {
      const title = line.replace("## ", "");
      return (
        <h3 key={index} className="text-sm font-black text-indigo-950 mt-4 mb-2 border-b border-indigo-100/50 pb-1 flex items-center gap-1.5 font-sans">
          {parseInlineMarkdown(title)}
        </h3>
      );
    }
    if (line.startsWith("# ")) {
      const title = line.replace("# ", "");
      return (
        <h2 key={index} className="text-md font-black text-indigo-900 mt-5 mb-3 flex items-center gap-2 font-display">
          {parseInlineMarkdown(title)}
        </h2>
      );
    }
    if (line.startsWith("- ")) {
      const content = line.replace("- ", "");
      return (
        <li key={index} className="text-xs text-gray-700 ml-4 list-disc pl-1 mb-1.5 font-sans leading-relaxed">
          {parseInlineMarkdown(content)}
        </li>
      );
    }
    if (line.trim() === "") {
      return <div key={index} className="h-2" />;
    }
    return (
      <p key={index} className="text-xs text-gray-600 leading-relaxed font-sans mb-1">
        {parseInlineMarkdown(line)}
      </p>
    );
  });
};

export default function SearchPortal({
  activities,
  students,
  onSearchExecuted,
  searchResults,
  searchMetadata,
  chatResponse,
  loading,
}: SearchPortalProps) {
  const [query, setQuery] = useState("");
  const [semanticMode, setSemanticMode] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedStandard, setSelectedStandard] = useState("");
  const [selectedDivision, setSelectedDivision] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Initialize Search with empty query on load
  useEffect(() => {
    onSearchExecuted("", false);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasSearched(true);
    onSearchExecuted(query, semanticMode);
  };

  // Run searches when change filters
  const applyStructuredFilters = () => {
    let filterString = query;
    onSearchExecuted(filterString, false);
  };

  // Filter local or search results based on traditional drop downs as well
  const displayedResults = searchResults.filter((act) => {
    if (selectedStudent && act.student_id !== selectedStudent) return false;
    if (selectedCategory && act.category !== selectedCategory) return false;
    if (selectedStandard && act.standard !== selectedStandard) return false;
    if (selectedDivision && act.division !== selectedDivision) return false;
    return true;
  });

  const clearFilters = () => {
    setQuery("");
    setSelectedStudent("");
    setSelectedCategory("");
    setSelectedStandard("");
    setSelectedDivision("");
    setHasSearched(false);
    onSearchExecuted("", false);
  };

  return (
    <div className="space-y-6">
      {/* Search Header Options */}
      <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-md font-bold text-gray-900 tracking-tight flex items-center gap-2">
              <Bot className="w-5 h-5 text-indigo-600 animate-pulse" />
              Intelligence Core Search Portal
            </h3>
            
            {/* AI Active Status Badge */}
            <div className="flex items-center gap-1.5 bg-indigo-50 border border-indigo-110 text-indigo-700 text-[10px] px-3 py-1.5 rounded-xl font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-300 animate-pulse" />
              Gemini AI Chat Pilot Active
            </div>
          </div>

          <div className="flex gap-2.5">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask pedagogical copilot... e.g. 'How is Sameera Verma doing with her drawings?' or 'who did fine motor skills?'"
                className="w-full text-sm text-gray-800 placeholder-gray-400 bg-gray-50/50 border border-gray-200 rounded-2xl pl-12 pr-4 h-12 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all font-sans"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] transition-all text-white font-semibold text-sm px-6 h-12 rounded-2xl flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
            >
              Analyze Search
            </button>
          </div>

          {/* Quick Guidance Labels */}
          {semanticMode && (
            <div className="text-[11px] text-gray-400 flex items-center gap-2 px-1">
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
              <span>
                Gemini processes keywords, finds relative synonyms, infers standards/dates, and performs cosine similarity comparison of 128-D vector coordinates.
              </span>
            </div>
          )}
        </form>

        {/* Structured dropdown filters */}
        <div className="mt-5 pt-5 border-t border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <SlidersHorizontal className="w-3.5 h-3.5 text-gray-500" />
            <span className="text-[11px] font-bold tracking-wider uppercase text-gray-500">
              Narrow Down Results (Taxonomy Grid)
            </span>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {/* Student Dropdown */}
            <select
              value={selectedStudent}
              onChange={(e) => {
                setSelectedStudent(e.target.value);
                applyStructuredFilters();
              }}
              className="text-xs text-gray-700 border border-gray-200 bg-gray-50/30 rounded-xl h-10 px-3 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">All Students (135)</option>
              {students.slice(0, 30).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>

            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                applyStructuredFilters();
              }}
              className="text-xs text-gray-700 border border-gray-200 bg-gray-50/30 rounded-xl h-10 px-3 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">All Domain Areas</option>
              {Object.keys(CATEGORY_STYLES).map((cat) => (
                <option key={cat} value={cat}>
                  {cat.toUpperCase()}
                </option>
              ))}
            </select>

            {/* Standard Dropdown */}
            <select
              value={selectedStandard}
              onChange={(e) => {
                setSelectedStandard(e.target.value);
                applyStructuredFilters();
              }}
              className="text-xs text-gray-700 border border-gray-200 bg-gray-50/30 rounded-xl h-10 px-3 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">All Standards</option>
              <option value="LKG">LKG</option>
              <option value="UKG">UKG</option>
              <option value="Grade 1">Grade 1</option>
            </select>

            {/* Division Dropdown */}
            <select
              value={selectedDivision}
              onChange={(e) => {
                setSelectedDivision(e.target.value);
                applyStructuredFilters();
              }}
              className="text-xs text-gray-700 border border-gray-200 bg-gray-50/30 rounded-xl h-10 px-3 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">All Divisions</option>
              <option value="A">Division A</option>
              <option value="B">Division B</option>
              <option value="C">Division C</option>
            </select>

            {/* Clear Filters Button */}
            <button
              onClick={clearFilters}
              className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-xl h-10 font-semibold px-4 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        </div>
      </div>

      {/* Dynamic AI Translate Search Meta Panel */}
      {hasSearched && semanticMode && searchMetadata && (
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-indigo-50/20 border border-indigo-100/50 rounded-2xl p-4 flex gap-3 text-xs"
        >
          <Bot className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5 animate-bounce" />
          <div className="space-y-1">
            <p className="font-semibold text-indigo-950">Gemini Parsing Evaluation:</p>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-indigo-800">
              {searchMetadata.student_name && (
                <span>
                  🎯 Target Student Name: <strong className="text-indigo-950">"{searchMetadata.student_name}"</strong>
                </span>
              )}
              {searchMetadata.category && (
                <span>
                  🏷️ Category: <strong className="text-indigo-950">"{searchMetadata.category}"</strong>
                </span>
              )}
              {searchMetadata.tags && searchMetadata.tags.length > 0 && (
                <span>
                  🏷️ Extracted Tags: <strong className="text-indigo-950">[{searchMetadata.tags.join(", ")}]</strong>
                </span>
              )}
              {searchMetadata.text_query && (
                <span>
                  🔍 Natural Semantic Focus: <strong className="text-indigo-950">"{searchMetadata.text_query}"</strong>
                </span>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* AI Chatbot Dialogue Box */}
      {hasSearched && chatResponse && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-indigo-100/85 p-6 rounded-3xl shadow-sm space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/10">
              <Bot className="w-5 h-4 text-white animate-pulse" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 block leading-tight">AI Pedagogical Copilot</h4>
              <span className="text-[10px] text-indigo-600 font-mono tracking-widest font-extrabold block uppercase mt-0.5">CONVERSATIONAL RETRIEVAL SYNTHESIS</span>
            </div>
          </div>
          <div className="border-l-2 border-indigo-100 pl-4 space-y-2 py-0.5">
            {renderMarkdown(chatResponse)}
          </div>
        </motion.div>
      )}

      {/* Grid of matched activity cards */}
      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-3">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          <p className="text-xs text-gray-500 font-medium">Running vector similarity sorting...</p>
        </div>
      ) : displayedResults.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-3xl py-12 px-6 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-gray-300 mx-auto" />
          <h4 className="text-sm font-bold text-gray-800">No student activities match targets</h4>
          <p className="text-xs text-gray-400 max-w-sm mx-auto">
            Try adjusting your query or resetting filters using the controls. Ensure spelling mimics initialized seed data.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedResults.map((act) => {
            const styles = CATEGORY_STYLES[act.category] || {
              bg: "bg-gray-50",
              text: "text-gray-700",
              border: "border-gray-200",
            };
            return (
              <motion.div
                key={act.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white border border-gray-100 hover:border-gray-200/80 hover:shadow-md transition-all rounded-3xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Top bar with vector similarity badge */}
                  <div className="p-5 pb-3 border-b border-gray-50 flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-bold text-purple-950">{act.student_name}</h4>
                      <p className="text-[10px] text-gray-400 font-mono mt-0.5 uppercase tracking-wide">
                        {act.standard} - Div {act.division}
                      </p>
                    </div>

                    {/* Highly technical Score pill for search evaluation */}
                    {act.score !== undefined ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-full">
                        <Trophy className="w-3 h-3 text-amber-500" />
                        {act.score}% Vector Match
                      </span>
                    ) : (
                      <span className="text-[9px] text-gray-400 font-mono">LEXICAL</span>
                    )}
                  </div>

                  {/* Image Attachment inside cards */}
                  {act.image_url && (
                    <div className="h-44 w-full bg-slate-900 border-b border-gray-50 overflow-hidden">
                      <img
                        src={act.image_url}
                        alt="Observational Visual Proof"
                        className="w-full h-full object-cover select-none"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  )}

                  <div className="p-5 space-y-4">
                    {/* Domain area indicator */}
                    <span
                      className={`inline-flex text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${styles.bg} ${styles.text} border ${styles.border}`}
                    >
                      {act.category.replace("-", " ")}
                    </span>

                    {/* Teacher exact transcript */}
                    <p className="text-xs text-gray-700 leading-relaxed font-sans italic italic-custom line-clamp-3">
                      "{act.raw_text}"
                    </p>

                    {/* List of skills learned */}
                    <div className="space-y-1.5">
                      <span className="text-[9px] text-gray-400 uppercase font-bold tracking-wider block">
                        Observed Milestones
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {act.skills.map((skill, i) => (
                          <span
                            key={i}
                            className="text-[10px] text-gray-600 bg-gray-50 border border-gray-150 rounded px-2 py-0.5"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer specs inside card */}
                <div className="p-5 pt-0 pb-4 flex justify-between items-center text-[10px] text-gray-400 border-t border-gray-50/50 mt-4">
                  <span className="flex items-center gap-1 mt-3">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(act.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  
                  {/* Sentiment visual indicator */}
                  <span
                    className={`inline-flex uppercase tracking-wider text-[8px] font-bold px-1.5 py-0.5 rounded mt-3 ${
                      act.sentiment === "positive"
                        ? "text-emerald-700 bg-emerald-50"
                        : act.sentiment === "constructive"
                        ? "text-amber-700 bg-amber-50"
                        : "text-gray-600 bg-gray-100"
                    }`}
                  >
                    {act.sentiment}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
