# System Architecture: Student Activity Intelligence (SAI)

This document provides a highly structured, operational overview of the **Student Activity Intelligence** system. The platform is designed for teachers and school heads (Principal/Educators) to record daily early childhood developmental observations and interact with a unified knowledge ledger through natural language queries.

---

## 🏗️ 1. System Topology Overview

The application utilizes a robust client-server design coupling a modern client-side Single Page Application (SPA) with an intelligent service proxy backend acting as the vector router and Gemini AI integration node.

```
       [ Client Browser (SPA Viewport) ]
                      │
                      ▼ (REST API / JSON)
        [ Node.js + Express Gateway (Port 3000) ]
        ┌─────────────┴─────────────┐
        ▼                           ▼
[ Local Schema Ledger ]     [ Google GenAI Services Manager ]
(Student Profiles,           (Query Translation, Semantic Scoring,
 Observation Activities)     Conversational Synthesis via Gemini-3.5)
```

### Key Components:
1. **Frontend Viewport (React + Vite)**: A touch-target friendly, highly readable UI engineered using Tailwind UT guidelines, `motion/react` animations, and Lucide React markers.
2. **Gateway Server (Express)**: Exposes endpoints for managing student records, saving new vision/raw observations, performing multi-dimensional semantic search, and proxying communication.
3. **AI Intelligence Engine (Gemini-3.5-Flash)**: Orchestrates natural language translation of raw queries into structured database filter directives, evaluates semantic context vectors, and synthesizes conversational pedagogical answers.

---

## 💾 2. Data & Domain Modeling

The transactional learning record ledger manages data in two interconnected entities stored within `/data/db.json`:

### 👤 Student Profile Entity (`Student`)
Represents an enrolled preschool child, organizing them strictly into developmental cohorts.
```typescript
interface Student {
  id: string;         // Unique deterministic identifier (e.g., student-xxxx)
  name: string;       // Public/Full name
  standard: string;   // Grade Segment ("LKG", "UKG", "Grade 1")
  division: string;   // Cohort Section ("A", "B", "C")
  roll_no: string;    // Section-specific serial identification
  guardian: string;   // Primary contact name
  avatar?: string;    // Graphical profile token
}
```

### 📝 Observation Activity Entity (`Activity`)
Captures unstructured milestone entries, tagged with critical taxonomy metrics.
```typescript
interface Activity {
  id: string;         // Log entry system key
  student_id: string; // Foreign key referencing Student
  raw_text: string;   // Unstructured qualitative text logging the milestone
  activity: string;   // Identified play/learning task (e.g. "origami")
  category: string;   // Pedagogical theme ("cognitive", "motor", "language", "creative", etc.)
  skills: string[];   // Observed micro-skills (e.g. ["fine motor agility", "spatial planning"])
  tags: string[];     // Context tags
  sentiment: string;  // Pedagogical sentiment ("positive", "constructive", "neutral")
  created_at: string; // ISO 8601 creation timestamp
  embedding?: number[]; // High-dimensional semantic location vector
}
```

---

## 🔍 3. Query Processing & Multi-Dimensional Search Pipeline

Unlike standard keyword search structures, the Search Portal executes a layered translation and matching cycle to ensure teachers receive precision queries matching specific cohorts, months, or students.

```
                   [ Raw Input Query ]
                            │
                            ▼
               [ 1. Query Translation (Gemini) ]
     (Translates query to JSON metadata containing Date, Core
       Standard, Division, Student Name, and Tag Criteria)
                            │
                            ▼
            [ 2. Context Filter Extraction ]
   (Ensures "UKG" constraints NEVER yield "LKG" student data)
                            │
                            ▼
           [ 3. Hybrid Lexical & Hybrid Scoring ]
   - Strict Section Compliance: Matches Standard, Division, Date
   - Semantic Matching: Cosine or Lexical proximity check
                            │
                            ▼
       [ 4. Custom Pedagogical Chatbot Synthesis ]
  (Gemini reviews matching activities and generates highly clean,
     encouraging structured markdown briefs for the educator)
```

### Steps of the Pipeline:

### A. Core Translation (Server-Side)
The endpoint `/api/activities` intercepts queries and runs them through `AIService.translateQuery(query)`. The service returns structured search metadata:
```json
{
  "student_name": "Sameera Verma",
  "standard": "UKG",
  "division": "A",
  "category": "motor",
  "tags": ["drawing"],
  "dateRange": {
    "start": "2026-05-01",
    "end": "2026-05-31"
  },
  "text_query": "drawings"
}
```

### B. Strict Cohort Enforcement (Server-Side Filter)
The underlying server engine iterates over computed elements and applies strict filter predicates:
1. **Grade Block Check**: If the query requests "UKG", students enrolled in "LKG" are discarded.
2. **Division Section Check**: Restricts matches strictly to "A", "B", or "C" divisions if found.
3. **Temporal Bounds Restriction**: Restricts timestamps strictly inside start/end query ranges (e.g., month of May 2026).
4. **Student Specific Targeted Search**: Overlays specific string parsing to isolates logs pertaining exclusively to specific children.

### C. Large Language Synthesis and AI Pedagogical Chatbot
The matching activities are formatted and fed into the AI Chatbot Prompt. Rather than just returning card layouts, the pedagogical copilot reviews the matched learning logs and produces a structured summary including:
* Direct, holistic answers to the prompt.
* Highlighted milestones of specified students.
* Development trends with pedagogical next steps.

---

## 🛠️ 4. API Endpoints Contract

All server endpoints are exposed on host `0.0.0.0` at port `3000` under the `/api` route block:

### `GET /api/activities`
* **Purpose**: Performs a dynamic semantic cohort-filtered search.
* **Query Parameters**:
  * `search` (*string*): The raw natural language expression.
  * `semantic` (*boolean*): Triggers semantic search score alignment when active.
* **Response**:
  ```json
  {
    "activities": [ ...matched filtered observation records... ],
    "search_translation": { ...structured search filters... },
    "chat_response": "Gemini synthesized pedagogical overview markdown text"
  }
  ```

### `GET /api/students`
* **Purpose**: Retrieves the full register of preschool students.

### `POST /api/activities`
* **Purpose**: Records a new observation entry. Leverages Gemini Vision parsing offline fallback models, generating automated tags, micro-skills, and categorization markers based on raw text logs.

---

## 🎨 5. Front-End View Design & Architecture

The viewport is segmented into cohesive, modular visual components:
* **Search Portal (`src/components/SearchPortal.tsx`)**: Hosts the primary text bar, the **AI Pedagogical Copilot** dynamic chatbot window (which renders compiled Markdown using custom inline token highlights), and responsive card grids displaying matched development logs.
* **Observation Capture (`src/components/ObservationCapture.tsx`)**: Provides forms and drag-and-drop file mock drop zones to log student activities, automatically querying the backend's semantic analyzer to suggest classifications in real-time.
* **Student Profiles (`src/components/StudentProfiles.tsx`)**: Allows educators to inspect individual student profiles and view personalized historical milestones.
* **Analytics (`src/components/AnalyticsDashboard.tsx`)**: Aggregates ledger data into readable charts illustrating cohort performance over developmental areas.
