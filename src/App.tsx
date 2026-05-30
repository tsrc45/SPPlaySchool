import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  Search,
  Users,
  LineChart,
  School,
  Database,
  RefreshCw,
  Clock,
  LogOut,
  Info,
  ChevronRight,
  BookOpen
} from "lucide-react";
import { Student, Activity, AnalyticsData, User } from "./types";
import ObservationCapture from "./components/ObservationCapture";
import SearchPortal from "./components/SearchPortal";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import StudentProfiles from "./components/StudentProfiles";
import LoginScreen from "./components/LoginScreen";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const cached = localStorage.getItem("sp_intelligence_user");
    return cached ? JSON.parse(cached) : null;
  });

  const [activeTab, setActiveTab] = useState<"capture" | "search" | "analytics" | "students">("capture");
  const [students, setStudents] = useState<Student[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [searchResults, setSearchResults] = useState<Activity[]>([]);
  const [searchMetadata, setSearchMetadata] = useState<any | null>(null);
  const [chatResponse, setChatResponse] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  // Redirect principal away from capture log
  useEffect(() => {
    if (currentUser?.role === "principal" && activeTab === "capture") {
      setActiveTab("search");
    }
  }, [currentUser, activeTab]);

  // Loading States
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [loadingActivities, setLoadingActivities] = useState(true);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);

  // Syncing Trigger
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // 1. Fetch Students
  useEffect(() => {
    async function getStudents() {
      try {
        setLoadingStudents(true);
        const res = await fetch("/api/students");
        const data = await res.json();
        if (res.ok) {
          setStudents(data);
        }
      } catch (err) {
        console.error("Failed to load students", err);
      } finally {
        setLoadingStudents(false);
      }
    }
    getStudents();
  }, [refreshTrigger]);

  // 2. Fetch Analytics & Activities on change triggers
  useEffect(() => {
    async function loadStats() {
      try {
        setLoadingAnalytics(true);
        const res = await fetch("/api/analytics");
        const data = await res.json();
        if (res.ok) {
          setAnalytics(data);
        }
      } catch (err) {
        console.error("Failed to compile analytics", err);
      } finally {
        setLoadingAnalytics(false);
      }
    }

    async function loadAllActivities() {
      try {
        setLoadingActivities(true);
        const res = await fetch("/api/activities");
        const data = await res.json();
        if (res.ok) {
          setActivities(data.activities);
        }
      } catch (err) {
        console.error("Failed to load observations ledger", err);
      } finally {
        setLoadingActivities(false);
      }
    }

    loadStats();
    loadAllActivities();
  }, [refreshTrigger]);

  // Action: Trigger Search SearchPortal query translation
  const handleQuerySearch = async (query: string, semantic: boolean) => {
    try {
      setLoadingActivities(true);
      setChatResponse(null);
      const url = `/api/activities?search=${encodeURIComponent(query)}&semantic=${semantic}`;
      const res = await fetch(url);
      const data = await res.json();
      if (res.ok) {
        setSearchResults(data.activities);
        setSearchMetadata(data.search_translation);
        setChatResponse(data.chat_response || null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingActivities(false);
    }
  };

  const handleCreatedSuccess = () => {
    setRefreshTrigger((prev) => prev + 1);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem("sp_intelligence_user", JSON.stringify(user));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("sp_intelligence_user");
  };

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col justify-between font-sans">
      
      {/* GLOBAL HEADER */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-150 px-6 lg:px-12 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          {/* Logo Section */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-md shadow-indigo-600/10">
              <School className="w-5 h-5" />
            </div>
            <div>
              <span className="text-md font-black tracking-tight text-slate-950 block">SP Play School</span>
              <span className="text-[10px] uppercase font-bold tracking-widest text-indigo-600 block mt-0.5">
                Activity Intelligence Core
              </span>
            </div>
          </div>

          {/* Navigation Controls */}
          <nav className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-2xl border border-gray-200/50">
            {currentUser?.role !== "principal" && (
              <button
                onClick={() => setActiveTab("capture")}
                className={`text-xs px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === "capture"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-gray-500 hover:text-gray-900"
                }`}
              >
                <Sparkles className="w-4 h-4 text-amber-500 fill-amber-300" />
                Capture Log
              </button>
            )}
            <button
              onClick={() => setActiveTab("search")}
              className={`text-xs px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "search"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <Search className="w-4 h-4 text-indigo-600" />
              Query Core
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`text-xs px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "analytics"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-900"
              }`}
            >
              <LineChart className="w-4 h-4 text-rose-600" />
              Analytics
            </button>
            <button
              onClick={() => setActiveTab("students")}
              className={`text-xs px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-1.5 ${
                activeTab === "students"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-gray-500 hover:text-gray-905"
              }`}
            >
              <Users className="w-4 h-4 text-violet-600" />
              Class Profiles
            </button>
          </nav>

          {/* User Session Info / Server status indicator */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="text-right">
              <span className="text-[9px] font-mono text-indigo-700 bg-indigo-50 border border-indigo-100 rounded px-2 py-0.5 uppercase tracking-wide font-extrabold inline-block">
                {currentUser.role} {currentUser.division ? `(${currentUser.division})` : ""}
              </span>
              <span className="text-[11px] font-extrabold text-slate-800 block mt-1">{currentUser.name}</span>
            </div>
            <button
              onClick={handleLogout}
              title="Sign Out of Ledger"
              className="w-10 h-10 rounded-2xl bg-gray-50 hover:bg-rose-50 border border-gray-200 hover:border-rose-200 text-gray-500 hover:text-rose-600 flex items-center justify-center transition-all active:scale-[0.95]"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>

        </div>
      </header>

      {/* GLOBAL HERO AREA (Aesthetic pairing, highly structured & architectural) */}
      <div className="bg-indigo-900 text-white py-8 px-6 lg:px-12 border-b border-indigo-950">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-5">
          <div>
            <span className="text-[10px] uppercase font-mono tracking-widest text-indigo-300 block mb-1">
              Active Session: May 2026
            </span>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white font-display">
              Student Activity Intelligence Platform
            </h1>
            <p className="text-xs text-indigo-100/85 mt-2 max-w-2xl leading-relaxed">
              SP Play School's interview-ready MVP. We run server-side Gemini 2.5/3.5 semantic parses to convert raw teacher observations and visual artifact uploads into structured developmental milestone ledgers.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="bg-indigo-950/55 border border-indigo-800 rounded-xl px-4 py-2.5 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-300 animate-spin" />
              <div className="text-[10px] font-mono">
                <span className="text-indigo-400 block pb-0.5">DB STATUS</span>
                <span className="text-white font-bold block">135 Active Students Seeding</span>
              </div>
            </div>
            
            <div className="bg-indigo-950/55 border border-indigo-800 rounded-xl px-4 py-2.5 flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-300 animate-pulse" />
              <div className="text-[10px] font-mono">
                <span className="text-indigo-400 block pb-0.5">LEDGER ENTRIES</span>
                <span className="text-white font-bold block">{activities.length} Recorded Metrics</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CORE WORKSPACE CONTENT AREA */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 lg:p-8">
        <AnimatePresence mode="wait">
          {activeTab === "capture" && (
            <motion.div
              key="capture"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              <ObservationCapture onActivityCreated={handleCreatedSuccess} students={students} currentUser={currentUser} />
            </motion.div>
          )}

          {activeTab === "search" && (
            <motion.div
              key="search"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              <SearchPortal
                activities={activities}
                students={students}
                onSearchExecuted={handleQuerySearch}
                searchResults={searchResults}
                searchMetadata={searchMetadata}
                chatResponse={chatResponse}
                loading={loadingActivities}
              />
            </motion.div>
          )}

          {activeTab === "analytics" && (
            <motion.div
              key="analytics"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              <AnalyticsDashboard analytics={analytics} loading={loadingAnalytics} />
            </motion.div>
          )}

          {activeTab === "students" && (
            <motion.div
              key="students"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
            >
              <StudentProfiles students={students} activities={activities} currentUser={currentUser} onStudentAdded={handleCreatedSuccess} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>


    </div>
  );
}
