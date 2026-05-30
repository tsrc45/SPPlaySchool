import React, { useState } from "react";
import { motion } from "motion/react";
import { Bot, LogIn, Lock, User as UserIcon, ShieldAlert, Sparkles, School, Cpu } from "lucide-react";
import { User } from "../types";

interface LoginScreenProps {
  onLoginSuccess: (user: User) => void;
}

export default function LoginScreen({ onLoginSuccess }: LoginScreenProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorStr, setErrorStr] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent, directUser?: string, directPass?: string) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorStr(null);

    const checkUser = directUser || username;
    const checkPass = directPass || password;

    if (!checkUser || !checkPass) {
      setErrorStr("Please specify both a Username and a Password.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: checkUser, password: checkPass }),
      });
      const data = await res.json();

      if (res.ok) {
        onLoginSuccess(data.user);
      } else {
        setErrorStr(data.error || "Login rejected by authorization core.");
      }
    } catch (err) {
      console.error(err);
      setErrorStr("Network anomaly. Is the local integration server up?");
    } finally {
      setLoading(false);
    }
  };

  const triggerFastLogin = (userType: "principal" | "priya" | "rachel") => {
    handleLogin(null as any, userType, "password123");
  };

  return (
    <div className="min-h-screen bg-slate-50/55 flex flex-col justify-center items-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[480px] bg-white border border-gray-100 rounded-3xl p-8 shadow-xl shadow-slate-100/50 space-y-8"
      >
        {/* Header Branding */}
        <div className="text-center space-y-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-600/20 mx-auto">
            <School className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-display font-black text-slate-950 tracking-tight">
              SP Play School Intelligence
            </h1>
            <p className="text-xs text-gray-400 mt-1 uppercase font-bold tracking-widest font-sans">
              observation analytics core
            </p>
          </div>
        </div>

        {/* Informative Guidance */}
        <div className="bg-indigo-50/30 border border-indigo-100/50 p-4 rounded-2xl text-[11px] text-gray-600 leading-relaxed space-y-2 flex gap-3">
          <Cpu className="w-5 h-5 text-indigo-600 flex-shrink-0 mt-0.5" />
          <div>
            <strong className="text-indigo-950 block pb-0.5">Role-Based Authorizations Secured:</strong>
            <p className="font-sans leading-relaxed">
              <strong>Principals</strong> hold executive override roles to register children, inspect cross-class analytics, and run AI parent summaries. <strong>Teachers</strong> can insert daily observational notes for their specific classrooms.
            </p>
          </div>
        </div>

        {/* Regular Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-450 block px-1">
              Tutor / Admin Username
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g., principal or priya"
                className="w-full text-xs text-gray-800 placeholder-gray-450 bg-gray-50 border border-gray-150 rounded-xl pl-10 pr-3 h-10 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between px-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-450 block">
                Security Password
              </label>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full text-xs text-gray-800 placeholder-gray-450 bg-gray-50 border border-gray-150 rounded-xl pl-10 pr-3 h-10 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>
          </div>

          {errorStr && (
            <div className="text-[11px] text-rose-750 bg-rose-50 border border-rose-100 p-3 rounded-xl flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-505 flex-shrink-0" />
              <span>{errorStr}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-950 text-white font-bold text-xs h-10 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] shadow-md shadow-gray-900/10"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5" />
                Authenticate Account
              </>
            )}
          </button>
        </form>

        {/* Separator */}
        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-gray-100"></div>
          <span className="flex-shrink mx-4 text-[9px] uppercase font-bold text-gray-400 tracking-wider">
            Fast Demonstration Login
          </span>
          <div className="flex-grow border-t border-gray-100"></div>
        </div>

        {/* Fast Toggles Grid */}
        <div className="grid grid-cols-1 gap-2.5">
          <button
            type="button"
            onClick={() => triggerFastLogin("principal")}
            className="w-full text-left p-3.5 rounded-2xl border border-indigo-150 text-indigo-950 bg-indigo-50/20 hover:bg-indigo-50 hover:transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-extrabold text-[10px]">
                PR
              </div>
              <div>
                <span className="block text-xs font-bold leading-tight group-hover:text-indigo-600 transition-colors">
                  Dr. Evelyn Vance (School Principal)
                </span>
                <span className="block text-[9px] text-indigo-600/70 mt-0.5">
                  Universal Overrides &bull; Multi-Class Analytics &bull; Register Subjects
                </span>
              </div>
            </div>
            <Sparkles className="w-4 h-4 text-indigo-400 opacity-60 group-hover:opacity-100 group-hover:scale-110 transition-all" />
          </button>

          <button
            type="button"
            onClick={() => triggerFastLogin("priya")}
            className="w-full text-left p-3.5 rounded-2xl border border-gray-150 text-gray-805 bg-gray-50/50 hover:bg-gray-100/70 hover:transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center text-gray-700 font-extrabold text-[10px]">
                PS
              </div>
              <div>
                <span className="block text-xs font-bold leading-tight group-hover:text-indigo-600 transition-colors">
                  Mrs. Priya Shah (LKG-A Tutor)
                </span>
                <span className="block text-[9px] text-gray-400 mt-0.5">
                  Classroom Observation Logs &bull; Direct Profile Filters
                </span>
              </div>
            </div>
            <LogIn className="w-4 h-4 text-gray-300 opacity-60 group-hover:opacity-100 transition-all" />
          </button>

          <button
            type="button"
            onClick={() => triggerFastLogin("rachel")}
            className="w-full text-left p-3.5 rounded-2xl border border-gray-150 text-gray-805 bg-gray-50/50 hover:bg-gray-100/70 hover:transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center text-gray-700 font-extrabold text-[10px]">
                RG
              </div>
              <div>
                <span className="block text-xs font-bold leading-tight group-hover:text-indigo-600 transition-colors">
                  Mrs. Rachel Green (UKG-A Tutor)
                </span>
                <span className="block text-[9px] text-gray-400 mt-0.5">
                  UKG-A Focus &bull; Micro developmental tagging
                </span>
              </div>
            </div>
            <LogIn className="w-4 h-4 text-gray-300 opacity-60 group-hover:opacity-100 transition-all" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
