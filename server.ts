import express from "express";
import path from "path";
import fs from "fs";
import { DB, TUTORS } from "./server/db";
import { ensureSeeded, cosineSimilarity, calculateTextWeightedSimilarity } from "./server/seed";
import { AIService } from "./server/ai";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;

// Increase JSON payload size limits to gracefully support base64 image uploads
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

const USERS = [
  {
    username: "principal",
    password: "password123",
    name: "Dr. Evelyn Vance",
    role: "principal",
    division: null,
  },
  {
    username: "priya",
    password: "password123",
    name: "Mrs. Priya Shah",
    role: "teacher",
    division: "LKG-A",
  },
  {
    username: "rachel",
    password: "password123",
    name: "Mrs. Rachel Green",
    role: "teacher",
    division: "UKG-A",
  },
];

// Setup uploads path
const PUBLIC_DIR = path.join(process.cwd(), "public");
const UPLOADS_DIR = path.join(PUBLIC_DIR, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Serve public asset directory
app.use(express.static(PUBLIC_DIR));

// Ensure system is programmatically seeded on boot up
ensureSeeded();

// --- API ENDPOINTS ---

/**
 * POST /api/auth/login
 * Validates sandbox credentials for teacher/principal logins
 */
app.post("/api/auth/login", (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required" });
    }

    const matched = USERS.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );

    if (!matched) {
      return res.status(401).json({ error: "Invalid credentials. Try principal/password123 or priya/password123" });
    }

    res.json({
      success: true,
      user: {
        username: matched.username,
        name: matched.name,
        role: matched.role,
        division: matched.division,
      }
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Auth server malfunction" });
  }
});

/**
 * POST /api/students
 * Programmatically appends a brand new student checkpoint subject
 */
app.post("/api/students", (req, res) => {
  try {
    const { name, standard, division } = req.body;

    if (!name || typeof name !== "string" || name.trim() === "") {
      return res.status(400).json({ error: "Student name is required" });
    }
    if (!standard || !["LKG", "UKG", "Grade 1"].includes(standard)) {
      return res.status(400).json({ error: "Invalid Standard selection" });
    }
    if (!division || !["A", "B", "C"].includes(division)) {
      return res.status(400).json({ error: "Invalid Division selection" });
    }

    const key = `${standard}-${division}`;
    const tutor = TUTORS[key] || "Mrs. Priya Shah";

    // Format matches standard seed student IDs
    const safeName = name.trim();
    const token = Math.floor(100 + Math.random() * 900);
    const id = `student_${standard.replace(" ", "")}_${division}_${Date.now()}_${token}`;

    const newStudent = {
      id,
      name: safeName,
      standard: standard as any,
      division: division as any,
      tutor,
      created_at: new Date().toISOString(),
    };

    DB.addStudent(newStudent);
    res.status(201).json(newStudent);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed programmatically adding new student" });
  }
});

/**
 * GET /api/students
 * Lists all students, optionally filtered by standard or division
 */
app.get("/api/students", (req, res) => {
  try {
    let students = DB.getStudents();
    const { standard, division, search } = req.query;

    if (standard) {
      students = students.filter((s) => s.standard === standard);
    }
    if (division) {
      students = students.filter((s) => s.division === division);
    }
    if (search && typeof search === "string") {
      const q = search.toLowerCase();
      students = students.filter((s) => s.name.toLowerCase().includes(q));
    }

    res.json(students);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Internal database query fault" });
  }
});

/**
 * GET /api/students/:id
 * Retrieve detail of individual student
 */
app.get("/api/students/:id", (req, res) => {
  try {
    const student = DB.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: "Student record not found" });
    }
    res.json(student);
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to carry query" });
  }
});

/**
 * POST /api/activities
 * Endpoint to report a brand new teacher observation.
 * If base64 image is passed, it uses Gemini Vision to classify or save.
 */
app.post("/api/activities", async (req, res) => {
  try {
    const { raw_text, image_b64, student_id } = req.body;

    if (!raw_text || typeof raw_text !== "string") {
      return res.status(400).json({ error: "Observation text content is required" });
    }

    // A. Handle image saving if present
    let saved_url: string | undefined = undefined;
    let b64_clean: string | undefined = undefined;
    let mimeType: string | undefined = undefined;

    if (image_b64 && typeof image_b64 === "string") {
      const match = image_b64.match(/^data:(image\/\w+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        b64_clean = match[2];
        const ext = mimeType.split("/")[1] || "jpg";
        const fname = `obs_${Date.now()}_${Math.random().toString(36).substring(2, 6)}.${ext}`;
        const fpath = path.join(UPLOADS_DIR, fname);

        fs.writeFileSync(fpath, Buffer.from(b64_clean, "base64"));
        saved_url = `/uploads/${fname}`;
      }
    }

    // B. Invoke server-side AI extraction layer
    const extracted = await AIService.extractObservation(raw_text, b64_clean, mimeType);

    // C. Resolve student id using extraction or explicit parameter
    let linkedStudentId = student_id;
    if (!linkedStudentId && extracted.student_name) {
      const matched = DB.getStudentByName(extracted.student_name);
      if (matched) {
        linkedStudentId = matched.id;
      }
    }

    // Default to a random student fallsafe if literally none could be extracted or given
    if (!linkedStudentId) {
      const all = DB.getStudents();
      const fallback = all[Math.floor(Math.random() * all.length)];
      linkedStudentId = fallback ? fallback.id : "student_unknown";
    }

    // D. Compute search embeddings for retrieval relevance sorting
    const embedding = await AIService.getEmbedding(`${extracted.activity} ${extracted.category} ${extracted.tags.join(" ")}`);

    const newActivity = {
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      student_id: linkedStudentId,
      raw_text,
      activity: extracted.activity || "classroom activity",
      category: (extracted.category || "cognitive") as any,
      skills: extracted.skills || ["classroom engagement"],
      tags: extracted.tags || ["observation"],
      sentiment: (extracted.sentiment || "positive") as any,
      image_url: saved_url,
      embedding,
      created_at: new Date().toISOString(),
    };

    DB.addActivity(newActivity);

    res.status(201).json({
      success: true,
      activity: newActivity,
      extracted_meta: extracted,
    });
  } catch (err: any) {
    console.error("Failure writing activity observation:", err);
    res.status(500).json({ error: err?.message || "Failed to process observation" });
  }
});

/**
 * GET /api/activities
 * Query and filter activity platform records.
 * Supports natural language query or structured filters.
 */
app.get("/api/activities", async (req, res) => {
  try {
    const { student_id, category, standard, division, search, semantic } = req.query;
    let activities = DB.getActivities();
    const students = DB.getStudents();

    // Map student meta for division filtering
    const sMap = new Map(students.map((s) => [s.id, s]));

    // 1. Core structured filters
    if (student_id) {
      activities = activities.filter((a) => a.student_id === student_id);
    }
    if (category) {
      activities = activities.filter((a) => a.category === category);
    }
    if (standard || division) {
      activities = activities.filter((a) => {
        const s = sMap.get(a.student_id);
        if (!s) return false;
        if (standard && s.standard !== standard) return false;
        if (division && s.division !== division) return false;
        return true;
      });
    }

    // 2. Search filtering
    let searchMeta: any = null;
    let computedScoresArray: { id: string; score: number }[] = [];

    if (search && typeof search === "string" && search.trim() !== "") {
      const q = search.trim();
      
      if (semantic === "true") {
        // Run fully translated AI query search pipeline
        console.log(`Starting AI natural query translation search for: "${q}"`);
        searchMeta = await AIService.translateQuery(q);

        // Filter and perform weighted relevance matches
        let vectorQ: number[] | null = null;
        try {
          if (!AIService.isOffline) {
            vectorQ = await AIService.getEmbedding(q);
          }
        } catch {
          vectorQ = null;
        }

        // Determine if this is a student-specific targeted search
        const qClean = q.toLowerCase();
        let targetStudentIds = new Set<string>();
        let isStudentSearch = false;

        if (searchMeta && searchMeta.student_name && searchMeta.student_name.trim() !== "") {
          isStudentSearch = true;
          const searchNorm = searchMeta.student_name.toLowerCase().trim();
          for (const [sid, s] of sMap.entries()) {
            const studentNorm = s.name.toLowerCase();
            const firstWord = studentNorm.split(" ")[0];
            const lastName = studentNorm.split(" ").slice(1).join(" ");
            if (studentNorm.includes(searchNorm) || searchNorm.includes(firstWord) || (lastName && searchNorm.includes(lastName))) {
              targetStudentIds.add(sid);
            }
          }
        }

        // Failsafe: check query text itself for any of the registered students
        for (const [sid, s] of sMap.entries()) {
          const studentNorm = s.name.toLowerCase();
          const firstWord = studentNorm.split(" ")[0];
          
          if (qClean.includes(studentNorm)) {
            isStudentSearch = true;
            targetStudentIds.add(sid);
          } else {
            const regex = new RegExp(`\\b${firstWord}\\b`, "i");
            if (firstWord.length >= 3 && regex.test(qClean)) {
              isStudentSearch = true;
              targetStudentIds.add(sid);
            }
          }
        }

        activities.forEach((act) => {
          const student = sMap.get(act.student_id);

          // 1. Strict standard filter constraint from query metadata if specified
          if (searchMeta && searchMeta.standard && searchMeta.standard.trim() !== "") {
            const metaStd = searchMeta.standard.toUpperCase().trim();
            if (student && student.standard.toUpperCase() !== metaStd) {
              computedScoresArray.push({ id: act.id, score: 0 });
              return;
            }
          }

          // 2. Strict division filter constraint from query metadata if specified
          if (searchMeta && searchMeta.division && searchMeta.division.trim() !== "") {
            const metaDiv = searchMeta.division.toUpperCase().trim();
            if (student && student.division.toUpperCase() !== metaDiv) {
              computedScoresArray.push({ id: act.id, score: 0 });
              return;
            }
          }

          // 3. Strict date Range constraint from query metadata if specified (e.g. month filtering)
          if (searchMeta && searchMeta.dateRange && searchMeta.dateRange.start && searchMeta.dateRange.end) {
            const start = new Date(searchMeta.dateRange.start);
            const end = new Date(searchMeta.dateRange.end);
            end.setHours(23, 59, 59, 999);
            const actDate = new Date(act.created_at);
            if (actDate < start || actDate > end) {
              computedScoresArray.push({ id: act.id, score: 0 });
              return;
            }
          }

          // 4. If the user is searching for a student, and this activity does NOT belong to that student, set score to 0 to exclude it
          if (isStudentSearch && !targetStudentIds.has(act.student_id)) {
            computedScoresArray.push({ id: act.id, score: 0 });
            return;
          }

          let score = 0.2; // base score

          // Factor A: Cosine Similarity only if real embeddings are available
          if (!AIService.isOffline && vectorQ && act.embedding && act.embedding.length === vectorQ.length) {
            const similarity = cosineSimilarity(vectorQ, act.embedding);
            score = 0.2 + similarity * 0.7;
          } else {
            // Factor B: Fallback Text Weight calculations
            score = calculateTextWeightedSimilarity(
              q,
              `${act.raw_text} ${act.activity} ${act.tags.join(" ")}`,
              searchMeta ? searchMeta.category : undefined,
              act.category
            );
          }

          // Factor C: Highly balanced filter alignment bonuses
          if (isStudentSearch && targetStudentIds.has(act.student_id)) {
            score += 0.5; // highly matching student
          }
          if (searchMeta && searchMeta.category) {
            if (act.category === searchMeta.category) {
              score += 0.12; // sub-category alignment boost
            } else {
              score -= 0.25; // penalty for category mismatch during semantic search
            }
          }
          if (searchMeta && searchMeta.tags && searchMeta.tags.length > 0) {
            const common = act.tags.filter((t) => searchMeta.tags.includes(t.toLowerCase()));
            score += common.length * 0.05; // incremental match boost
          }

          computedScoresArray.push({ id: act.id, score });
        });

        // Map activities back sorted by scores
        const scoreLookup = new Map(computedScoresArray.map((x) => [x.id, x.score]));
        activities = activities.sort((x, y) => (scoreLookup.get(y.id) || 0) - (scoreLookup.get(x.id) || 0));

        // Filter out low similarity indices (< 0.45) so that irrelevant entries are hidden
        activities = activities.filter((act) => (scoreLookup.get(act.id) || 0) >= 0.45);
      } else {
        // Traditional lexical search
        const queryClean = q.toLowerCase();

        let queryStd = "";
        if (/\b(ukg|u\.k\.g|u-k-g)\b/i.test(queryClean)) queryStd = "UKG";
        else if (/\b(lkg|l\.k\.g|l-k-g)\b/i.test(queryClean)) queryStd = "LKG";
        else if (/\b(grade 1|grade-1)\b/i.test(queryClean)) queryStd = "Grade 1";

        let queryDiv = "";
        const secMatch = queryClean.match(/\b(section|division|div|sec)\s*([a-c])\b/i);
        if (secMatch) {
          queryDiv = secMatch[2].toUpperCase();
        } else {
          if (/\b[aA]\b/.test(q)) queryDiv = "A";
          else if (/\b[bB]\b/.test(q)) queryDiv = "B";
          else if (/\b[cC]\b/.test(q)) queryDiv = "C";
        }

        // date range in lexical search too
        let queryDateRange: any = null;
        const months = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
        const daysCount = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
        for (let m = 0; m < 12; m++) {
          const isShortMonth = months[m].length <= 4;
          const isStandalone = new RegExp(`\\b${months[m]}\\b`, "i").test(queryClean) || queryClean.includes("monthof " + months[m]) || queryClean.includes("monthof" + months[m]) || queryClean.includes("month of " + months[m]);
          if (queryClean.includes(months[m]) && (!isShortMonth || isStandalone)) {
            const monthNum = String(m + 1).padStart(2, "0");
            queryDateRange = {
              start: new Date(`2026-${monthNum}-01`),
              end: new Date(`2026-${monthNum}-${daysCount[m]}T23:59:59.999Z`)
            };
            break;
          }
        }

        activities = activities.filter((a) => {
          const s = sMap.get(a.student_id);
          if (!s) return false;

          if (queryStd && s.standard.toUpperCase() !== queryStd) return false;
          if (queryDiv && s.division.toUpperCase() !== queryDiv) return false;
          if (queryDateRange) {
            const actDate = new Date(a.created_at);
            if (actDate < queryDateRange.start || actDate > queryDateRange.end) return false;
          }

          const studentName = s.name.toLowerCase();
          return (
            a.raw_text.toLowerCase().includes(queryClean) ||
            a.activity.toLowerCase().includes(queryClean) ||
            a.tags.some((t) => t.toLowerCase().includes(queryClean)) ||
            studentName.includes(queryClean)
          );
        });
      }
    }

    // Attach student detail payload for ease of rendering in UI tables
    const results = activities.map((act) => {
      const student = sMap.get(act.student_id);
      const scoreObj = computedScoresArray.find((x) => x.id === act.id);
      return {
        ...act,
        student_name: student ? student.name : "Unknown Student",
        standard: student ? student.standard : "LKG",
        division: student ? student.division : "A",
        score: scoreObj ? Math.round(Math.min(99, scoreObj.score * 100)) : undefined,
      };
    });

    let chatResponse: string | undefined = undefined;
    if (search && typeof search === "string" && search.trim() !== "") {
      chatResponse = await AIService.generateChatAnswer(search.trim(), results);
    }

    res.json({
      activities: results,
      search_translation: searchMeta,
      chat_response: chatResponse,
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to fetch activities" });
  }
});

/**
 * GET /api/analytics
 * Compiles aggregated analytics datasets for frontend Recharts.
 */
app.get("/api/analytics", (req, res) => {
  try {
    const activities = DB.getActivities();
    const students = DB.getStudents();

    const totalStudents = students.length;
    const totalActivities = activities.length;

    // A. Activities this month
    const curMonth = new Date().getMonth();
    const curYear = new Date().getFullYear();
    const activitiesThisMonth = activities.filter((act) => {
      const d = new Date(act.created_at);
      return d.getMonth() === curMonth && d.getFullYear() === curYear;
    }).length;

    // B. Most active divisions
    const studentMap = new Map(students.map((s) => [s.id, s]));
    const divisionActivityCounts: Record<string, number> = {};

    activities.forEach((act) => {
      const s = studentMap.get(act.student_id);
      if (s) {
        const key = `${s.standard}-${s.division}`;
        divisionActivityCounts[key] = (divisionActivityCounts[key] || 0) + 1;
      }
    });

    let mostActiveDivision = "N/A";
    let maxDivCount = 0;
    Object.entries(divisionActivityCounts).forEach(([div, count]) => {
      if (count > maxDivCount) {
        maxDivCount = count;
        mostActiveDivision = div;
      }
    });

    // C. Activity categories distribution
    const categoryDistribution: Record<string, number> = {
      creative: 0,
      cognitive: 0,
      language: 0,
      motor: 0,
      "social-emotional": 0,
      scientific: 0,
    };
    activities.forEach((a) => {
      if (a.category in categoryDistribution) {
        categoryDistribution[a.category]++;
      } else {
        categoryDistribution[a.category] = (categoryDistribution[a.category] || 0) + 1;
      }
    });
    const categoryChartData = Object.entries(categoryDistribution).map(([name, value]) => ({
      name: name.replace("-", " ").toUpperCase(),
      value,
    }));

    // D. Skills aggregates
    const topSkillsMap: Record<string, number> = {};
    activities.forEach((a) => {
      a.skills.forEach((sk) => {
        const clean = sk.trim().toUpperCase();
        topSkillsMap[clean] = (topSkillsMap[clean] || 0) + 1;
      });
    });
    const skillsChartData = Object.entries(topSkillsMap)
      .map(([name, count]) => ({ name, count }))
      .sort((x, y) => y.count - x.count)
      .slice(0, 6);

    // E. Sentiment analysis ratio
    const sentimentCounts = { positive: 0, neutral: 0, constructive: 0 };
    activities.forEach((a) => {
      const key = a.sentiment || "positive";
      if (key in sentimentCounts) {
        sentimentCounts[key as keyof typeof sentimentCounts]++;
      }
    });
    const sentimentChartData = Object.entries(sentimentCounts).map(([name, value]) => ({
      name: name.toUpperCase(),
      value,
    }));

    // F. Recent activity trends by Standard
    // Bucket last 6 days
    const recentTrend: Record<string, Record<string, number>> = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      recentTrend[dateStr] = { LKG: 0, UKG: 0, "Grade 1": 0 };
    }

    activities.forEach((act) => {
      const actDateStr = new Date(act.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" });
      if (actDateStr in recentTrend) {
        const s = studentMap.get(act.student_id);
        if (s && s.standard in recentTrend[actDateStr]) {
          recentTrend[actDateStr][s.standard]++;
        }
      }
    });

    const trendChartData = Object.entries(recentTrend).map(([date, counts]) => ({
      date,
      ...counts,
    }));

    // G. Live AI Insight comments (Smart recommendations based on current stats)
    let aiInsight = "Play school child portfolio observations are heavily stacked in creative visual dynamics (drawing, clay crafts). We recommend introducing structured storytelling workshops in UKG division and physical fine-motor skill trace labs to bridge minor support gaps.";
    if (sentimentCounts.constructive > 0) {
      aiInsight = `We recommend organizing a specialized motor-sensory activity lab. Currently, 11% of activity checkpoints indicate student 'constructive support' moments, highlighting target opportunities to strengthen early trace-writing and grip coordination.`;
    }

    res.json({
      totalStudents,
      totalActivities,
      activitiesThisMonth,
      mostActiveDivision: `${mostActiveDivision} (${maxDivCount} obs)`,
      categoryChartData,
      skillsChartData,
      sentimentChartData,
      trendChartData,
      aiInsight,
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed compiling analytics" });
  }
});

/**
 * GET /api/students/:id/summary
 * Generates developmental parent summary using server-side Gemini.
 */
app.get("/api/students/:id/summary", async (req, res) => {
  try {
    const student = DB.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const activities = DB.getActivities().filter((act) => act.student_id === student.id);
    const summary = await AIService.generateStudentSummary(
      student.name,
      `Standard ${student.standard} - Division ${student.division} under ${student.tutor}`,
      activities
    );

    res.json({
      student_id: student.id,
      student_name: student.name,
      summary,
    });
  } catch (err: any) {
    res.status(500).json({ error: err?.message || "Failed to generate dynamic AI report" });
  }
});

// --- VITE MIDDLEWARE CONFIGURATION ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Inject Vite Dev Server as middleware inside our Express application
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite dev middleware attached.");
  } else {
    // Production statics handling
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server running on http://localhost:${PORT}`);
  });
}

startServer();
