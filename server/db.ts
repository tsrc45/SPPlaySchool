import fs from "fs";
import path from "path";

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
  embedding?: number[];
  created_at: string;
}

export const TUTORS: Record<string, string> = {
  "LKG-A": "Mrs. Priya Shah",
  "LKG-B": "Mrs. Anjali Naik",
  "LKG-C": "Mrs. Sarah James",
  "UKG-A": "Mrs. Rachel Green",
  "UKG-B": "Mrs. Monica Geller",
  "UKG-C": "Mrs. Deepa Krishnan",
  "Grade 1-A": "Mrs. Kavitha Nair",
  "Grade 1-B": "Mrs. Shalini Roy",
  "Grade 1-C": "Mrs. Harini Bala",
};

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

interface DatabaseSchema {
  students: Student[];
  activities: Activity[];
}

export class DB {
  private static instance: DatabaseSchema | null = null;

  private static load() {
    if (this.instance) return this.instance;

    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    if (fs.existsSync(DB_FILE)) {
      try {
        const data = fs.readFileSync(DB_FILE, "utf-8");
        this.instance = JSON.parse(data);
        return this.instance!;
      } catch (err) {
        console.error("Failed to read database, initializing fresh template", err);
      }
    }

    this.instance = {
      students: [],
      activities: [],
    };
    this.save();
    return this.instance;
  }

  public static save() {
    if (!this.instance) return;
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(this.instance, null, 2), "utf-8");
  }

  public static getStudents(): Student[] {
    const db = this.load();
    return db.students;
  }

  public static getStudentById(id: string): Student | undefined {
    const db = this.load();
    return db.students.find((s) => s.id === id);
  }

  public static getStudentByName(name: string): Student | undefined {
    const db = this.load();
    // Case-insensitive direct match, or starting match
    const clean = name.toLowerCase().trim();
    return db.students.find(
      (s) => s.name.toLowerCase() === clean || s.name.toLowerCase().startsWith(clean)
    );
  }

  public static getActivities(): Activity[] {
    const db = this.load();
    return db.activities;
  }

  public static getActivityById(id: string): Activity | undefined {
    const db = this.load();
    return db.activities.find((a) => a.id === id);
  }

  public static addActivity(activity: Activity) {
    const db = this.load();
    db.activities.unshift(activity); // Add to beginning (latest first)
    this.save();
  }

  public static addStudent(student: Student) {
    const db = this.load();
    db.students.push(student);
    this.save();
  }

  public static seedData(students: Student[], activities: Activity[]) {
    this.instance = { students, activities };
    this.save();
  }

  public static clearAll() {
    this.instance = { students: [], activities: [] };
    this.save();
  }
}
