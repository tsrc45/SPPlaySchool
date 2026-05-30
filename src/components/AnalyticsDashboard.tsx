import React from "react";
import { motion } from "motion/react";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import {
  TrendingUp,
  Award,
  Users,
  Compass,
  Sparkles,
  Bot,
  PieChart as PieIcon,
  MessageCircleOff,
  Smile,
  Activity as ActIcon,
} from "lucide-react";
import { AnalyticsData } from "../types";

interface AnalyticsDashboardProps {
  analytics: AnalyticsData | null;
  loading: boolean;
}

const COLORS = ["#f43f5e", "#8b5cf6", "#0284c7", "#10b981", "#f59e0b", "#14b8a6"];
const SENTIMENT_COLORS = ["#10b981", "#64748b", "#f59e0b"]; // Positive, Neutral, Constructive

export default function AnalyticsDashboard({ analytics, loading }: AnalyticsDashboardProps) {
  if (loading || !analytics) {
    return (
      <div className="py-24 flex flex-col items-center justify-center space-y-3 bg-white border border-gray-150 rounded-3xl p-6 shadow-sm">
        <ActIcon className="w-8 h-8 text-indigo-600 animate-spin" />
        <h3 className="text-sm font-semibold text-gray-800">Synthesizing school activity matrix</h3>
        <p className="text-xs text-gray-400">Compiling early childhood developmental metrics...</p>
      </div>
    );
  }

  // Fallbacks for empty chart arrays
  const categoryData = analytics.categoryChartData || [];
  const skillsData = analytics.skillsChartData || [];
  const sentimentData = analytics.sentimentChartData || [];
  const trendData = analytics.trendChartData || [];

  return (
    <div className="space-y-8">
      {/* KPI Info summaries */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-sky-50 text-sky-600 rounded-2xl">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
              Platform Students
            </span>
            <span className="text-2xl font-black text-gray-950 block mt-0.5">
              {analytics.totalStudents}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">
              3 Standards Seeding
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl animate-pulse">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
              Total Observations
            </span>
            <span className="text-2xl font-black text-gray-950 block mt-0.5">
              {analytics.totalActivities}
            </span>
            <span className="text-[10px] text-indigo-600 font-semibold mt-0.5 block">
              Real-time Ledger logs
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
              Captured This Month
            </span>
            <span className="text-2xl font-black text-gray-950 block mt-0.5">
              {analytics.activitiesThisMonth}
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold mt-0.5 block">
              100% Extraction Match
            </span>
          </div>
        </div>

        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
              Most Active Division
            </span>
            <span className="text-lg font-black text-gray-950 truncate max-w-[150px] block mt-0.5">
              {analytics.mostActiveDivision.split(" ")[0]}
            </span>
            <span className="text-[10px] text-amber-600 font-semibold mt-0.5 block">
              Tutor-guided active play
            </span>
          </div>
        </div>
      </div>

      {/* AI Intelligence Insights Center */}
      <div className="relative bg-indigo-950 border border-indigo-900 rounded-3xl p-6 text-white overflow-hidden shadow-lg shadow-indigo-900/10">
        <div className="absolute right-0 top-0 transform translate-x-1/4 -translate-y-1/4 opacity-10">
          <Bot className="w-64 h-64 text-indigo-400 animate-pulse" />
        </div>
        <div className="relative z-10 space-y-3">
          <h3 className="text-sm font-bold tracking-widest text-indigo-300 uppercase flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 fill-amber-300" />
            Gemini Core Learning Insights
          </h3>
          <p className="text-sm text-indigo-100/90 leading-relaxed font-sans max-w-4xl text-pretty border-l-2 border-indigo-400/50 pl-4 py-1 italic italic-custom">
            "{analytics.aiInsight}"
          </p>
          <p className="text-[10px] text-indigo-300 font-mono">
            Model parameters mapping Piaget developmental metrics dynamically computed on observation tags.
          </p>
        </div>
      </div>

      {/* Analytical Charts Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Chart 1: Developmental domains Distribution */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex gap-2.5 items-center">
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl">
              <PieIcon className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Learning Domains Distribution</h4>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">
                early checkpoints categorized by taxonomy
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            {categoryData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-400">
                Insufficient category data logs to map
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#f8fafc",
                      borderRadius: "12px",
                      fontSize: "11px",
                      border: "none",
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={8} iconType="circle" />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 2: Top Skills Developed */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex gap-2.5 items-center">
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Top Early Skills Developed</h4>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">
                Extracted milestones mapped from logs
              </p>
            </div>
          </div>
          <div className="h-64 w-full text-xs">
            {skillsData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-400">
                Awaiting skills mapping database seeds
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={skillsData} layout="vertical" margin={{ left: 24, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis type="number" stroke="#94a3b8" />
                  <YAxis dataKey="name" type="category" width={80} stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#f8fafc",
                      borderRadius: "12px",
                      border: "none",
                    }}
                  />
                  <Bar dataKey="count" fill="#4f46e5" radius={[0, 4, 4, 0]}>
                    {skillsData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 3: Sentiment Proportions */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex gap-2.5 items-center">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Smile className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Observation Sentiment</h4>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">
                Student response ratios classified on-the-fly
              </p>
            </div>
          </div>
          <div className="h-64 w-full">
            {sentimentData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-400">
                Awaiting sentiment classifications
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sentimentData}
                    cx="50%"
                    cy="45%"
                    innerRadius={0}
                    outerRadius={75}
                    dataKey="value"
                  >
                    {sentimentData.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={SENTIMENT_COLORS[index % SENTIMENT_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#f8fafc",
                      borderRadius: "12px",
                      border: "none",
                    }}
                  />
                  <Legend verticalAlign="bottom" height={36} iconSize={10} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Chart 4: Student Activity Trends */}
        <div className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex gap-2.5 items-center">
            <div className="p-2 bg-teal-50 text-teal-600 rounded-xl">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Classroom Metrics Trends</h4>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">
                Daily observation volume by Standards
              </p>
            </div>
          </div>
          <div className="h-64 w-full text-xs">
            {trendData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-400">
                Awaiting daily activity trend metrics
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#f8fafc",
                      borderRadius: "12px",
                      border: "none",
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="LKG" stroke="#f43f5e" activeDot={{ r: 6 }} strokeWidth={2.5} />
                  <Line type="monotone" dataKey="UKG" stroke="#4f46e5" strokeWidth={2.5} />
                  <Line type="monotone" dataKey="Grade 1" stroke="#10b981" strokeWidth={2.5} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
