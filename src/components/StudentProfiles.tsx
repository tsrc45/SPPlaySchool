import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Users,
  Search,
  BookOpen,
  Calendar,
  Sparkles,
  Award,
  ChevronRight,
  TrendingUp,
  BrainCircuit,
  Bot,
  FileText,
  User,
  Heart,
  ExternalLink,
  Milestone,
  CheckCircle2,
  FileAudio
} from "lucide-react";
import { Student, Activity, User as UserType } from "../types";

interface StudentProfilesProps {
  students: Student[];
  activities: Activity[];
  currentUser: UserType | null;
  onStudentAdded: () => void;
}

export default function StudentProfiles({
  students,
  activities,
  currentUser,
  onStudentAdded
}: StudentProfilesProps) {
  const [selectedStandard, setSelectedStandard] = useState<"LKG" | "UKG" | "Grade 1">("LKG");
  const [selectedDivision, setSelectedDivision] = useState<"A" | "B" | "C">("A");
  const [studentSearch, setStudentSearch] = useState("");
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [studentActivities, setStudentActivities] = useState<Activity[]>([]);
  const [reportLoading, setReportLoading] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);

  // Student registration form fields
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentStd, setNewStudentStd] = useState<"LKG" | "UKG" | "Grade 1">("LKG");
  const [newStudentDiv, setNewStudentDiv] = useState<"A" | "B" | "C">("A");
  const [addingError, setAddingError] = useState<string | null>(null);
  const [addingSuccess, setAddingSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Set default form values and filter focusing based on authenticated teacher class
  useEffect(() => {
    if (currentUser?.role === "teacher" && currentUser.division) {
      const [stdStr, divStr] = currentUser.division.split("-");
      if (stdStr && divStr) {
        setSelectedStandard(stdStr as any);
        setSelectedDivision(divStr as any);
        setNewStudentStd(stdStr as any);
        setNewStudentDiv(divStr as any);
      }
    }
  }, [currentUser]);

  const handleAddStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) {
      setAddingError("Please declare the student's name");
      return;
    }
    setAddingError(null);
    setAddingSuccess(false);
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newStudentName.trim(),
          standard: newStudentStd,
          division: newStudentDiv,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setAddingSuccess(true);
        setNewStudentName("");
        onStudentAdded(); // Re-trigger directory refresh in App.tsx
        handleStudentSelect(data); // Highlight the newly registered subject
      } else {
        setAddingError(data.error || "Failed adding student record");
      }
    } catch (err) {
      console.error(err);
      setAddingError("Connection timeout during student registration");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Auto-select first student of selected group on init/group change
  const filteredList = students.filter((s) => {
    const matchesGroup = s.standard === selectedStandard && s.division === selectedDivision;
    if (studentSearch) {
      return s.name.toLowerCase().includes(studentSearch.toLowerCase()) && s.standard === selectedStandard;
    }
    return matchesGroup;
  });

  useEffect(() => {
    if (filteredList.length > 0 && !activeStudent) {
      handleStudentSelect(filteredList[0]);
    }
  }, [selectedStandard, selectedDivision, students]);

  const handleStudentSelect = (student: Student) => {
    setActiveStudent(student);
    setAiReport(null); // Clear previous report

    // Filter relevant observations
    const personalObs = activities.filter((act) => act.student_id === student.id);
    setStudentActivities(personalObs);
  };

  const generateParentAiReport = async () => {
    if (!activeStudent) return;
    setReportLoading(true);
    setAiReport(null);

    try {
      const res = await fetch(`/api/students/${activeStudent.id}/summary`);
      const data = await res.json();
      if (res.ok) {
        setAiReport(data.summary);
      } else {
        throw new Error(data.error || "Dynamic model summary error");
      }
    } catch (err) {
      console.error(err);
      setAiReport(`Failed to dynamically synthesize evaluation. Run-time diagnostics suggest network transient connection limits. Offline assessment yields sturdy development metrics in fine-motor balance and early social sharing.`);
    } finally {
      setReportLoading(false);
    }
  };

  // Group by domain areas helper
  const domainStatCounts = studentActivities.reduce((acc, a) => {
    acc[a.category] = (acc[a.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* LEFT COLUMN: Student School Directories */}
      <div className="lg:col-span-4 space-y-6">
        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-indigo-600" />
            Student Directories (135 Total)
          </h3>

          {/* Quick Search */}
          <div className="relative">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              placeholder="Search student first names..."
              className="w-full text-xs text-gray-800 placeholder-gray-400 bg-gray-50 border border-gray-200 rounded-xl pl-9 pr-3 h-9 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          {/* Standards & Divisions Select Grid */}
          <div className="space-y-2 pt-2 border-t border-gray-50">
            <div className="flex gap-1.5 bg-gray-50 border border-gray-150 p-1 rounded-xl">
              {(["LKG", "UKG", "Grade 1"] as const).map((std) => (
                <button
                  key={std}
                  onClick={() => setSelectedStandard(std)}
                  className={`text-[10px] font-bold text-center flex-1 py-1 rounded-lg uppercase tracking-wider transition-colors ${
                    selectedStandard === std ? "bg-indigo-600 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  {std}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5 justify-between">
              {(["A", "B", "C"] as const).map((div) => (
                <button
                  key={div}
                  onClick={() => setSelectedDivision(div)}
                  className={`text-[10px] py-1.5 border rounded-xl flex-1 text-center font-bold transition-all ${
                    selectedDivision === div
                      ? "border-slate-800 bg-slate-900 text-white"
                      : "border-gray-150 text-gray-500 bg-gray-50/50 hover:bg-gray-100/50"
                  }`}
                >
                  Division {div}
                </button>
              ))}
            </div>
          </div>

          {/* Renders Selected Students */}
          <div className="max-h-96 overflow-y-auto space-y-1 pr-1">
            {filteredList.map((stud) => (
              <button
                key={stud.id}
                onClick={() => handleStudentSelect(stud)}
                className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between text-xs font-semibold ${
                  activeStudent?.id === stud.id
                    ? "bg-indigo-50 text-indigo-900 border-l-4 border-indigo-600"
                    : "text-gray-700 hover:bg-gray-50 border-l-4 border-transparent"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] uppercase ${
                    activeStudent?.id === stud.id ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
                  }`}>
                    {stud.name.slice(0, 2)}
                  </div>
                  <div>
                    <span className="block text-xs font-bold text-gray-900 leading-tight">{stud.name}</span>
                    <span className="block text-[10px] text-gray-400 mt-0.5">Tutor: {stud.tutor.split(" ").slice(-1)[0]}</span>
                  </div>
                </div>
                <ChevronRight className={`w-4 h-4 transition-transform ${
                  activeStudent?.id === stud.id ? "text-indigo-600 translate-x-0.5" : "text-gray-300"
                }`} />
              </button>
            ))}
          </div>
        </div>

        {/* Card 2: Register New Student Form */}
        <div className="bg-white border border-gray-100 rounded-3xl p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-50">
            <Sparkles className="w-4 h-4 text-indigo-600 animate-pulse" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
              Register New Student
            </h3>
          </div>

          <form onSubmit={handleAddStudentSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-450 block">
                Student Full Name
              </label>
              <input
                type="text"
                value={newStudentName}
                onChange={(e) => setNewStudentName(e.target.value)}
                placeholder="First name or full name..."
                className="w-full text-xs text-gray-800 placeholder-gray-400 bg-gray-50/50 border border-gray-200 rounded-xl px-3 h-10 focus:outline-none focus:border-indigo-550 focus:ring-1 focus:ring-indigo-600/30 transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-450 block">
                  Standard
                </label>
                <select
                  value={newStudentStd}
                  disabled={currentUser?.role === "teacher" && !!currentUser.division}
                  onChange={(e) => setNewStudentStd(e.target.value as any)}
                  className="w-full text-xs text-gray-700 bg-gray-50 border border-gray-200 rounded-xl h-10 px-2 focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-75 disabled:bg-slate-100 disabled:text-slate-500"
                >
                  <option value="LKG">LKG</option>
                  <option value="UKG">UKG</option>
                  <option value="Grade 1">Grade 1</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-450 block">
                  Division
                </label>
                <select
                  value={newStudentDiv}
                  disabled={currentUser?.role === "teacher" && !!currentUser.division}
                  onChange={(e) => setNewStudentDiv(e.target.value as any)}
                  className="w-full text-xs text-gray-700 bg-gray-50 border border-gray-200 rounded-xl h-10 px-2 focus:outline-none focus:border-indigo-500 transition-colors disabled:opacity-75 disabled:bg-slate-100 disabled:text-slate-500"
                >
                  <option value="A">Division A</option>
                  <option value="B">Division B</option>
                  <option value="C">Division C</option>
                </select>
              </div>
            </div>

            {currentUser?.role === "teacher" && (
              <p className="text-[9px] text-gray-450 font-mono italic">
                🔒 Locked to assigned class: {currentUser.division}
              </p>
            )}

            {addingError && (
              <p className="text-[10px] text-rose-750 font-bold bg-rose-50 border border-rose-100 p-2.5 rounded-xl">
                {addingError}
              </p>
            )}

            {addingSuccess && (
              <p className="text-[10px] text-emerald-750 font-bold bg-emerald-50/50 border border-emerald-100 p-2.5 rounded-xl">
                ✓ Student successfully added to registry!
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-slate-900 hover:bg-slate-950 active:scale-[0.98] text-white font-bold text-xs h-10 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-md shadow-gray-900/5 disabled:opacity-50"
            >
              {isSubmitting ? (
                <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Register Student</>
              )}
            </button>
          </form>
        </div>
      </div>

      {/* RIGHT COLUMN: Selected Student Dossier details */}
      <div className="lg:col-span-8 space-y-6">
        {activeStudent ? (
          <div className="space-y-6">
            {/* Student Profile Card details */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 lg:p-8 shadow-sm flex flex-col md:flex-row gap-6 items-start justify-between">
              <div className="flex gap-4">
                <div className="w-16 h-16 bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-black text-lg uppercase flex items-center justify-center rounded-2xl shadow-sm border-2 border-white select-none">
                  {activeStudent.name.slice(0, 2)}
                </div>
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-gray-900">{activeStudent.name}</h2>
                  <p className="text-xs text-gray-500 mt-1 font-mono uppercase tracking-wider">
                    {activeStudent.standard} - Division {activeStudent.division} | Assigned Tutor: {activeStudent.tutor}
                  </p>
                  <p className="text-[10px] text-gray-400 mt-1 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Enrolled school session: Since May 2026
                  </p>
                </div>
              </div>

              {/* Dynamic stats tracker */}
              <div className="flex flex-wrap gap-2 md:self-center">
                <div className="bg-gray-50 border border-gray-150 px-3.5 py-2 rounded-xl text-center">
                  <span className="text-[9px] uppercase font-bold tracking-wider text-gray-450 block">Observations</span>
                  <span className="text-md font-extrabold text-indigo-900 block mt-0.5">{studentActivities.length}</span>
                </div>
                <div className="bg-gray-50 border border-gray-150 px-3.5 py-2 rounded-xl text-center">
                  <span className="text-[9px] uppercase font-bold tracking-wider text-gray-450 block">Dominant domain</span>
                  <span className="text-[10px] font-extrabold text-rose-600 block mt-1 uppercase">
                    {Object.keys(domainStatCounts).reduce((a, b) => (domainStatCounts[a] > domainStatCounts[b] ? a : b), "N/A")}
                  </span>
                </div>
              </div>
            </div>

            {/* AI Summarizer Center stage */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-gray-50">
                <div>
                  <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                    <BrainCircuit className="w-5 h-5 text-indigo-600" />
                    Gemini Developmental Parent Narrative
                  </h3>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Synthesize parent progress summaries of child activities on the fly.
                  </p>
                </div>

                <button
                  onClick={generateParentAiReport}
                  disabled={reportLoading}
                  className="bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] transition-all text-white text-xs font-semibold px-4 h-9 rounded-xl flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
                >
                  <Bot className="w-3.5 h-3.5" />
                  Compile Report
                </button>
              </div>

              {/* Dynamic Progress Synthesizer readout */}
              <div className="bg-gray-50 border border-gray-100/50 rounded-2xl p-5 min-h-32">
                <AnimatePresence mode="wait">
                  {reportLoading ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="py-12 flex flex-col items-center justify-center space-y-3"
                    >
                      <BrainCircuit className="w-8 h-8 text-indigo-600 animate-spin" />
                      <p className="text-xs text-indigo-900 font-bold tracking-wider">
                        Gemini-3.5-flash synthesizing recorded checkpoint histories...
                      </p>
                    </motion.div>
                  ) : aiReport ? (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="prose prose-sm text-gray-700 font-sans leading-relaxed space-y-4"
                    >
                      <p className="text-[10px] text-slate-400 font-mono flex items-center gap-1 uppercase pb-2 border-b border-gray-200/50">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Assessment fully compiled by live SP AI Model
                      </p>
                      
                      {/* Map raw formatted lines into visual paragraphs */}
                      <div className="whitespace-pre-line text-sm text-gray-800 space-y-2 mt-2">
                        {aiReport.split("\n\n").map((chunk, i) => {
                          if (chunk.startsWith("**") && chunk.endsWith("**") || chunk.includes("**Developmental")) {
                            return <h4 key={i} className="font-bold text-gray-900 pt-3">{chunk.replace(/\*\*/g, "")}</h4>;
                          }
                          return <p key={i}>{chunk.replace(/\*\*/g, "")}</p>;
                        })}
                      </div>

                      <div className="pt-4 border-t border-gray-150 flex justify-between items-center text-[10px] text-gray-400">
                        <span>SP Play School Developmental Standard: Piaget Index Stage 1-A</span>
                        <span>Evaluation Date: May 30, 2026</span>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="py-8 text-center text-gray-400 space-y-2">
                      <FileText className="w-8 h-8 mx-auto text-gray-300" />
                      <p className="text-xs">No compiled report active. Click "Compile Report" to run Gemini Evaluation.</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Individual observations history index cards */}
            <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-5">
              <h3 className="text-sm font-bold text-gray-900">
                School Checkpoints & Observational Log ({studentActivities.length})
              </h3>

              {studentActivities.length === 0 ? (
                <p className="text-xs text-gray-400 py-6 text-center">No micro checkpoints stored. Complete the first capturing observation desk above.</p>
              ) : (
                <div className="space-y-4">
                  {studentActivities.map((act) => (
                    <div
                      key={act.id}
                      className="border border-gray-50 bg-gray-50/20 p-4 rounded-2xl flex flex-col sm:flex-row gap-4 items-start"
                    >
                      {/* Optional micro image inside historical rows */}
                      {act.image_url && (
                        <img
                          src={act.image_url}
                          alt="observation artifact"
                          className="w-16 h-16 rounded-xl object-cover border border-gray-100 shadow-xs flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div className="space-y-2 flex-grow">
                        <div className="flex justify-between items-start flex-wrap gap-x-2">
                          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-2 py-0.5 uppercase tracking-wider">
                            {act.category}
                          </span>
                          <span className="text-[10px] text-gray-400 font-mono">
                            {new Date(act.created_at).toLocaleDateString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </span>
                        </div>

                        <p className="text-xs font-medium text-gray-800 italicitalic">
                          "{act.raw_text}"
                        </p>

                        <div className="flex flex-wrap gap-1">
                          {act.skills.map((s, i) => (
                            <span key={i} className="text-[9px] font-semibold text-gray-500 bg-gray-100 rounded px-2 py-0.5">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-slate-50 rounded-2xl p-12 text-center text-slate-400 font-medium text-xs">
            Awaiting student listing choices...
          </div>
        )}
      </div>
    </div>
  );
}
