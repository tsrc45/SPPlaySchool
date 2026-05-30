import { DB, Student, Activity, TUTORS } from "./db";

// Helper to generate unique short IDs
function generateId(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).substring(2, 9)}`;
}

// Helper to generate a normalized unit vector of dimension 16
function generateRandomUnitVector(): number[] {
  const dim = 16;
  const vec = Array.from({ length: dim }, () => Math.random() * 2 - 1);
  const len = Math.sqrt(vec.reduce((sum, val) => sum + val * val, 0));
  return vec.map((v) => v / (len || 1));
}

// Cosine similarity calculations
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB) || 1);
}

// Word-overlap representation of embeddings (TF-IDF fallback helper)
export function calculateTextWeightedSimilarity(query: string, text: string, category?: string, activityCategory?: string): number {
  const stopwords = new Set([
    "a", "an", "the", "and", "or", "but", "is", "are", "was", "were", "be", "been", "being", 
    "in", "on", "at", "to", "for", "with", "by", "about", "of", "someone", "some", "one", 
    "their", "his", "her", "they", "he", "she", "its", "it", "this", "that", "these", "those", 
    "has", "had", "did", "does", "do", "as", "who", "whom", "which", "what", "why", "how", 
    "very", "highly", "detailed", "from", "up", "down", "today", "yesterday", "them"
  ]);

  const synonyms: Record<string, string> = {
    // Art / Drawing
    "draw": "artdraw", "drew": "artdraw", "drawing": "artdraw", "drawings": "artdraw",
    "paint": "artdraw", "painted": "artdraw", "painting": "artdraw", "paintings": "artdraw",
    "sketch": "artdraw", "sketched": "artdraw", "sketching": "artdraw", "art": "artdraw",
    "artwork": "artdraw", "crayon": "artdraw", "crayons": "artdraw", "color": "artdraw",
    "coloring": "artdraw", "colored": "artdraw",

    // Home / Residence
    "home": "homeres", "house": "homeres", "entrance": "homeres", "door": "homeres",
    "entry": "homeres", "apartment": "homeres", "gate": "homeres",

    // Gardening / Botany
    "garden": "botanygarden", "gardening": "botanygarden", "plant": "botanygarden",
    "planted": "botanygarden", "plants": "botanygarden", "sapling": "botanygarden",
    "tree": "botanygarden", "trees": "botanygarden", "flower": "botanygarden",
    "nature": "botanygarden",

    // Animals
    "cat": "animalpet", "cats": "animalpet", "dog": "animalpet", "dogs": "animalpet",
    "animal": "animalpet", "animals": "animalpet", "pet": "animalpet", "stray": "animalpet",

    // Logic / Math
    "puzzle": "logicmath", "puzzles": "logicmath", "jigsaw": "logicmath", "math": "logicmath",
    "counting": "logicmath", "count": "logicmath", "blocks": "logicmath", "block": "logicmath",
    "solve": "logicmath", "solved": "logicmath", "shapes": "logicmath", "shape": "logicmath"
  };

  function getWordRoot(word: string): string {
    const clean = word.toLowerCase().trim().replace(/[^a-z0-9]/g, "");
    if (synonyms[clean]) return synonyms[clean];
    
    // Check key contains clean or clean contains key for typo fallback
    for (const [key, val] of Object.entries(synonyms)) {
      if (clean.length >= 4 && (key.includes(clean) || clean.includes(key))) {
        return val;
      }
      if (clean.length === 3 && key.startsWith(clean)) {
        return val;
      }
    }

    if (clean.endsWith("ing")) return clean.slice(0, -3);
    if (clean.endsWith("ed")) return clean.slice(0, -2);
    if (clean.endsWith("s") && !clean.endsWith("ss")) return clean.slice(0, -1);
    return clean;
  }

  const qWords = query.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(/\u0020+/).filter(Boolean);
  const tWords = text.toLowerCase().replace(/[^a-z0-9 ]/g, "").split(/\u0020+/).filter(Boolean);

  if (qWords.length === 0) return 0;

  const qRoots: Record<string, number> = {};
  qWords.forEach((qw) => {
    if (stopwords.has(qw)) return;
    const root = getWordRoot(qw);
    if (root) {
      qRoots[root] = (qRoots[root] || 0) + 1.0;
    }
  });

  const tRoots: Record<string, number> = {};
  tWords.forEach((tw) => {
    if (stopwords.has(tw)) return;
    const root = getWordRoot(tw);
    if (root) {
      tRoots[root] = (tRoots[root] || 0) + 1.0;
    }
  });

  if (Object.keys(qRoots).length === 0) {
    qWords.forEach((qw) => {
      const root = getWordRoot(qw);
      if (root) qRoots[root] = 0.1;
    });
  }
  if (Object.keys(tRoots).length === 0) {
    tWords.forEach((tw) => {
      const root = getWordRoot(tw);
      if (root) tRoots[root] = 0.1;
    });
  }

  let dotProduct = 0;
  let qMag = 0;
  let tMag = 0;

  for (const root in qRoots) {
    qMag += qRoots[root] * qRoots[root];
    if (tRoots[root]) {
      dotProduct += qRoots[root] * tRoots[root];
    }
  }

  for (const root in tRoots) {
    tMag += tRoots[root] * tRoots[root];
  }

  const cosineScore = dotProduct / (Math.sqrt(qMag) * Math.sqrt(tMag) || 1);

  // Mild bonus for direct category matching, penalty for category mismatch
  let catBonus = 0;
  if (category && activityCategory) {
    if (category.toLowerCase() === activityCategory.toLowerCase()) {
      catBonus = 0.12;
    } else {
      catBonus = -0.25; // penalty for category mismatch
    }
  }

  const finalScore = cosineScore * 0.85 + catBonus;
  return Math.max(0.05, Math.min(0.99, finalScore));
}

const BOYS_NAMES = [
  "Harsh Vardhan", "Kabir Sen", "Aarav Sharma", "Ishaan Malhotra", "Advait Joshi",
  "Sai Karthik", "Arjun Nair", "Vihaan Rao", "Ranveer Singh", "Rohan Mehta",
  "Devendra Bhat", "Kunal Grover", "Rishi Patel", "Yusuf Khan", "Samar Verma"
];

const GIRLS_NAMES = [
  "Kirthi Murthy", "Raksha Hegde", "Anya Das", "Diya Reddy", "Ananya Deshmukh",
  "Meera Iyer", "Rhea Kapoor", "Saanvi Pillai", "Tara Choudhury", "Nisha Saxena",
  "Kiara Bhatia", "Zara Sheikh", "Avani Kulkarni", "Aditi Rao", "Gauri Joshi"
];

const LAST_NAMES = [
  "Beri", "Banerjee", "Menon", "Prasad", "Ahuja", "Reddy", "Verma", "Sarin", 
  "Dwivedi", "Iyer", "Chawla", "Shenoy", "Puri", "Jadhav", "Srinivasan"
];

export function ensureSeeded() {
  const currentStudents = DB.getStudents();
  if (currentStudents.length > 0) {
    console.log(`Database already seeded with ${currentStudents.length} students.`);
    return;
  }

  console.log("Seeding database with realistic SP Play School data...");

  const students: Student[] = [];
  const standards: ("LKG" | "UKG" | "Grade 1")[] = ["LKG", "UKG", "Grade 1"];
  const divisions: ("A" | "B" | "C")[] = ["A", "B", "C"];

  // Generate 135 students programmatically (3 standards * 3 divisions * 15 students)
  for (const std of standards) {
    for (const div of divisions) {
      const tutor = TUTORS[`${std}-${div}`] || "Assigned Tutor";
      for (let sIdx = 1; sIdx <= 15; sIdx++) {
        const id = `student_${std.replace(" ", "")}_${div}_${sIdx}`;
        // Select an elegant mixture of names
        let name = "";
        const combinedPool = sIdx % 2 === 0 ? GIRLS_NAMES : BOYS_NAMES;
        const nameSeed = combinedPool[(sIdx + std.length + div.charCodeAt(0)) % combinedPool.length];
        const lastName = LAST_NAMES[(sIdx * 3) % LAST_NAMES.length];
        // Ensure some exact names used in prompts are present!
        if (std === "LKG" && div === "A" && sIdx === 1) {
          name = "Harsh";
        } else if (std === "LKG" && div === "A" && sIdx === 2) {
          name = "Kirthi";
        } else if (std === "LKG" && div === "A" && sIdx === 3) {
          name = "Raksha";
        } else {
          // split first name part and attach a unique last name
          const first = nameSeed.split(" ")[0];
          name = `${first} ${lastName}`;
        }

        students.push({
          id,
          name,
          standard: std,
          division: div,
          tutor,
          created_at: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(), // 30 days ago
        });
      }
    }
  }

  // Pre-generate detailed student activities map for quick seed
  const studentMap: Record<string, Student> = {};
  students.forEach((s) => {
    studentMap[s.name.toLowerCase()] = s;
  });

  const getSId = (name: string): string => {
    const s = students.find((st) => st.name.toLowerCase().startsWith(name.toLowerCase()));
    return s ? s.id : students[Math.floor(Math.random() * students.length)].id;
  };

  const seedObservationalTemplates = [
    {
      student: "Harsh",
      raw_text: "Harsh drew a highly detailed green T-Rex dinosaur and colored it meticulously using charcoal crayons.",
      activity: "drawing",
      category: "creative" as const,
      skills: ["creativity", "fine motor skills", "color coordination"],
      sentiment: "positive" as const,
      tags: ["dinosaur", "art", "drawing", "T-Rex", "crayon"],
      timestampOffsetDays: 1,
    },
    {
      student: "Kirthi",
      raw_text: "Kirthi planted a small marigold tree sapling in the school garden patch and watered it with her miniature can.",
      activity: "gardening",
      category: "scientific" as const,
      skills: ["environmental awareness", "patience", "gross motor skills"],
      sentiment: "positive" as const,
      tags: ["gardening", "nature", "tree", "plant", "outdoor"],
      timestampOffsetDays: 2,
    },
    {
      student: "Raksha",
      raw_text: "Raksha carefully fed the local stray cat that visited the school fence, speaking to it in quiet, comforting whispers.",
      activity: "animal husbandry",
      category: "social-emotional" as const,
      skills: ["empathy", "patience", "caring", "nature interaction"],
      sentiment: "positive" as const,
      tags: ["cat", "animals", "empathy", "social responsibility"],
      timestampOffsetDays: 3,
    },
    {
      student: "Harsh",
      raw_text: "Harsh built a futuristic dual-thruster paper rocket and launched it across the playroom, logging distances with measuring tape.",
      activity: "crafting & mechanics",
      category: "cognitive" as const,
      skills: ["spatial planning", "fine motor skills", "spatial logic", "aerodynamics"],
      sentiment: "positive" as const,
      tags: ["rocket", "craft", "physics", "toy", "making"],
      timestampOffsetDays: 4,
    },
    {
      student: "Kirthi",
      raw_text: "Kirthi participated actively in the storytelling workshop, roleplaying as the clever rabbit and mimicking sound effects perfectly.",
      activity: "roleplay & oral interpretation",
      category: "language" as const,
      skills: ["vocal projection", "imagination", "expressive language", "story comprehension"],
      sentiment: "positive" as const,
      tags: ["storytelling", "drama", "speaking", "acting"],
      timestampOffsetDays: 5,
    },
    {
      student: "Ishaan",
      raw_text: "Ishaan solved a challenging 48-piece wooden animal jigsaw puzzle in under 10 minutes, showing incredible concentration.",
      activity: "puzzle solving",
      category: "cognitive" as const,
      skills: ["spatial recognition", "logic", "focus", "problem-solving"],
      sentiment: "positive" as const,
      tags: ["puzzle", "matching", "animals", "concentration"],
      timestampOffsetDays: 7,
    },
    {
      student: "Anya",
      raw_text: "Anya helped fold sheets of paper for origami, but struggled with precise double-folds. Needs minor guidance on finger pinch strength.",
      activity: "origami paper fold",
      category: "motor" as const,
      skills: ["fine motor development", "frustration tolerance"],
      sentiment: "constructive" as const,
      tags: ["origami", "paper craft", "folding", "coordination"],
      timestampOffsetDays: 8,
    },
    {
      student: "Aarav",
      raw_text: "Aarav shared his chocolate sandwich with Kabir who had forgotten his lunchbox, demonstrating lovely sharing habits.",
      activity: "lunch sharing",
      category: "social-emotional" as const,
      skills: ["sharing", "prosocial behavior", "empathy", "friendship"],
      sentiment: "positive" as const,
      tags: ["sharing", "empathy", "lunch", "peer bonding"],
      timestampOffsetDays: 9,
    },
    {
      student: "Diya",
      raw_text: "Diya successfully counted counting-blocks from 1 to 50 without skipping, using concrete materials for double verification.",
      activity: "numerical counting",
      category: "cognitive" as const,
      skills: ["mathematical logic", "number sense", "sequencing"],
      sentiment: "positive" as const,
      tags: ["math", "counting", "blocks", "logic"],
      timestampOffsetDays: 10,
    },
    {
      student: "Kabir",
      raw_text: "Kabir wrote all uppercase letters in standard English alphabets perfectly on the slate but lowercase letters need some tracking practice.",
      activity: "alphabet tracing",
      category: "language" as const,
      skills: ["pre-writing skills", "grapheme recognition", "phonics development"],
      sentiment: "constructive" as const,
      tags: ["alphabets", "writing", "alphabetic skills"],
      timestampOffsetDays: 11,
    },
    {
      student: "Meera",
      raw_text: "Meera ran in the outdoor obstacle course, jumping over plastic hurdles cleanly during gym play.",
      activity: "obstacle routing",
      category: "motor" as const,
      skills: ["gross motor coordination", "balance", "physical agility"],
      sentiment: "positive" as const,
      tags: ["outdoor", "obstacle", "running", "gym"],
      timestampOffsetDays: 12,
    },
    {
      student: "Rhea",
      raw_text: "Rhea separated standard leaves from maple and banyan leaves based on leaf veins and border patterns, showing high curious observational skill.",
      activity: "taxonomical sorting",
      category: "scientific" as const,
      skills: ["classification", "botanical science", "observation"],
      sentiment: "positive" as const,
      tags: ["sorting", "botany", "nature study", "leaves"],
      timestampOffsetDays: 13,
    },
    {
      student: "Advait",
      raw_text: "Advait built a towering multi-tiered castle using colorful LEGO blocks, keeping it standing and balanced for over an hour.",
      activity: "blocks building",
      category: "creative" as const,
      skills: ["spatial balance", "design planning", "fine motor agility"],
      sentiment: "positive" as const,
      tags: ["blocks", "lego", "modeling", "architecture"],
      timestampOffsetDays: 14,
    },
    {
      student: "Zara",
      raw_text: "Zara was highly receptive during choral singing. She followed rhythm beats on a hand drum precisely.",
      activity: "rhythmic drumming",
      category: "creative" as const,
      skills: ["rhyme and auditory synchronization", "tempo adjustment"],
      sentiment: "positive" as const,
      tags: ["music", "singing", "drumming", "rhythm"],
      timestampOffsetDays: 15,
    },
    {
      student: "Devendra",
      raw_text: "Devendra sorted solid spheres, cylinders, and cubes perfectly during spatial math quiz today.",
      activity: "3D shape sorting",
      category: "cognitive" as const,
      skills: ["spatial classification", "geometry base core"],
      sentiment: "positive" as const,
      tags: ["geometry", "quiz", "math", "shapes"],
      timestampOffsetDays: 16,
    }
  ];

  // Add 20 more random entries to make 35+ total activities across general students
  const activities: Activity[] = [];

  // Seed the specific custom templates
  seedObservationalTemplates.forEach((tmp) => {
    const sId = getSId(tmp.student);
    const date = new Date(Date.now() - tmp.timestampOffsetDays * 24 * 3600 * 1000).toISOString();
    activities.push({
      id: generateId("activity"),
      student_id: sId,
      raw_text: tmp.raw_text,
      activity: tmp.activity,
      category: tmp.category,
      skills: tmp.skills,
      tags: tmp.tags,
      sentiment: tmp.sentiment,
      created_at: date,
      embedding: generateRandomUnitVector(),
    });
  });

  // Seed 20 more robust entries programmatically
  const randomActivities = [
    { text: "completed a watercolor portrait of a house", category: "creative" as const, tag: "watercolor", skills: ["painting", "aesthetic choice"] },
    { text: "shared clay balls during group pottery making", category: "social-emotional" as const, tag: "pottery", skills: ["sharing", "peer coordination"] },
    { text: "practiced sounding out phonetic vowels sound 'A' and 'E'", category: "language" as const, tag: "vowels", skills: ["phonics spelling", "auditory sorting"] },
    { text: "carried direct water experiments with funnels and test tubes in lab and spoke of water pressure", category: "scientific" as const, tag: "liquids", skills: ["scientific hypothesis", "water play exploration"] },
    { text: "zipped up jacket and tied laced shoes with minimal assistance today!", category: "motor" as const, tag: "coordination", skills: ["fine motor flexibility", "self reliance stability"] },
    { text: "coached Kabir with counting, demonstrating delightful helpfulness during play math session", category: "social-emotional" as const, tag: "coaching", skills: ["interpersonal comfort", "cooperation leadership"] },
    { text: "observed magnets dragging iron filings under plastic boards, excited to show classmates how poles repel", category: "scientific" as const, tag: "magnets", skills: ["magnetic forces science", "curiosity induction"] },
    { text: "grew eager during the sound identification task, resolving 10 sound triggers with closed eyes", category: "cognitive" as const, tag: "auditory quiz", skills: ["auditory memory focus", "pattern deduction skills"] },
    { text: "struggled slight bit maintaining focus during alphabet cursive tracing, wandering towards play blocks after five tracings", category: "cognitive" as const, tag: "handwriting cursive", skills: ["sustained attention span", "writing resilience development"], sentiment: "constructive" as const },
    { text: "climbed the climbing frame with highly advanced grip structure, displaying fantastic confidence", category: "motor" as const, tag: "climbing", skills: ["grip power balance", "spatial gravity control"] },
  ];

  for (let i = 0; i < 20; i++) {
    const template = randomActivities[i % randomActivities.length];
    const randStd = students[Math.floor(Math.random() * students.length)];
    const date = new Date(Date.now() - (i + 4) * 24 * 3600 * 1000).toISOString();
    
    activities.push({
      id: generateId("activity"),
      student_id: randStd.id,
      raw_text: `${randStd.name.split(" ")[0]} ${template.text}.`,
      activity: template.tag,
      category: template.category,
      skills: template.skills,
      tags: [template.tag, template.category, "observational"],
      sentiment: ("sentiment" in template ? template.sentiment : "positive") as any,
      created_at: date,
      embedding: generateRandomUnitVector(),
    });
  }

  DB.seedData(students, activities);
  console.log(`Database seeded with 135 students and ${activities.length} activities.`);
}
