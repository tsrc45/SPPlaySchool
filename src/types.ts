export interface User {
  username: string;
  name: string;
  role: "principal" | "teacher";
  division: string | null; // e.g., "LKG-A" or null if Principal
}

export interface Student {
  id: string;
  name: string;
  standard: "LKG" | "UKG" | "Grade 1";
  division: "A" | "B" | "C";
  tutor: string;
  created_at: string;
}

export interface Activity {
  id: string;
  student_id: string;
  raw_text: string;
  activity: string;
  category: "creative" | "cognitive" | "language" | "motor" | "social-emotional" | "scientific";
  skills: string[];
  tags: string[];
  sentiment: "positive" | "neutral" | "constructive";
  image_url?: string;
  created_at: string;
  student_name: string;
  standard: "LKG" | "UKG" | "Grade 1";
  division: "A" | "B" | "C";
  score?: number; // Semantic search match confidence
}

export interface AnalyticsData {
  totalStudents: number;
  totalActivities: number;
  activitiesThisMonth: number;
  mostActiveDivision: string;
  categoryChartData: { name: string; value: number }[];
  skillsChartData: { name: string; count: number }[];
  sentimentChartData: { name: string; value: number }[];
  trendChartData: any[];
  aiInsight: string;
}
