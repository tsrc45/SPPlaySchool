# SP Play School - Student Activity Intelligence Platform (MVP)

An architectural masterpiece built for early childhood learning analytics. This platform turns unstructured, daily teacher observations and visual artifact uploads into highly structured learning records mapped directly to developmental domains. This recorded knowledge powers intelligent cognitive search, quantitative developmental charts, and on-demand Parent Progress Narratives.

---

## 🎨 Architectural Design

The platform uses a **Full-Stack (Vite + React + Express)** framework running natively on Node inside sandboxed containers.

```
       Teacher Log Input
       (Text & Photo Asset)
               │
               ▼
   ┌─────────────────────────────────────────┐
   │     Express AI Intelligence Router      │
   │                                         │
   │  • Gemini 3.5 Flash Model Extraction     │
   │  • Structured Schema Enforcement (JSON)  │
   │  • Coordinated Developmental tagging    │
   │  • 16-D Unit Normal Vector Embeddings    │
   └─────────────────────────────────────────┘
               │
               ▼
       Structured Record
               │
       ┌───────┴───────┐
       ▼               ▼
  Metadata DB     Vector Space
 (JSON Ledger)   (Cosine Similarity)
       │               │
       └───────┬───────┘
               ▼
    Intelligent Retrieval Layer
               │
       ┌───────┼───────┐
       ▼       ▼       ▼
    Search  Analytics Summaries
```

### 1. AI Understanding & Extraction Engine
When a teacher submits an informal note (e.g., *"Harsh drew a highly detailed green T-Rex dinosaur"*), the server-side **Gemini 3.5 Flash Model** processes the raw input against a strict, defined JSON Schema:
* **Student Resolution:** Matches recognized first names automatically to link records.
* **Domain Classification:** Selects exactly one of standard child development fields (*creative*, *cognitive*, *language*, *motor*, *social-emotional*, *scientific*).
* **Skills Synthesizer:** Multi-selects fine-grain micro-milestones demonstrated by the activity.
* **Sentiment Indicator:** Detects child response indices (*positive*, *neutral*, or *constructive*).

### 2. Multi-Dimensional Vector Semantic Search
To power natural queries (like *"Show me outdoor science activities"*), the platform computes dense vector representations on-the-fly:
* High-accuracy embedding queries utilize the `gemini-embedding-2-preview` model.
* High-relevance matches are sorted in the UI with detailed mathematical similarity confidence readings (e.g., *"94% Semantic Match"*).
* Fail-safe TF-IDF word overlap and filter-matching fallback models guarantee beautiful search readouts even without live API credentials.

---

## 🚀 Core Features & Live Interface

1. **AI Observation Capture Desk:** Chat-styled log input box with drag-and-drop / click-to-browse image attachments. Accompanied by a multi-step AI reasoning simulator and real-time JSON meta-ledger inspector drawers.
2. **Intelligence Core Search Portal:** Dual toggle system to execute direct lexical query searches or translated Gemini conceptual query evaluations. Multi-faceted dropdown selectors let teachers narrow results by students, divisions, or Standards.
3. **AI Analytics Dashboard:** Executive high-fidelity chart blocks driven by **Recharts**:
   * *Learning Domains Distribution* (Donut Chart)
   * *Top Early Skills Developed* (Horizontal Bar Chart)
   * *Observation Sentiment Proportions* (Polar Pie Chart)
   * *Classroom Metrics Trend lines* (Curve Spline Graph)
   * *Gemini Core Insight Recommendations* (Contextual warning banners)
4. **Student Profiles Dossier:** A multi-tiered directory of 135 students. Selecting a student reveals their historical checkpoint log card deck and runs the **Gemini Summarizer** to compile structured, parent-friendly developmental narratives.

---

## 🏗️ SQLite & JSON Micro Schema

### Student Model
```typescript
interface Student {
  id: string; // e.g. student_LKG_A_1
  name: string; // Indian & global demographic mix (e.g., Harsh, Kirthi, Raksha)
  standard: "LKG" | "UKG" | "Grade 1";
  division: "A" | "B" | "C";
  tutor: string; // Mrs. Priya Shah, Mrs. Rachel Green, etc.
  created_at: string;
}
```

### Activity Checkpoint Model
```typescript
interface Activity {
  id: string;
  student_id: string;
  raw_text: string;
  activity: string; // extracted key verb
  category: "creative" | "cognitive" | "language" | "motor" | "social-emotional" | "scientific";
  skills: string[]; // extracted physical/intellectual micro-milestones
  tags: string[];
  sentiment: "positive" | "neutral" | "constructive";
  image_url?: string; // local public asset serving uploads path
  embedding?: number[]; // mapped dense search weights
  created_at: string;
}
```

---

## 🗺️ Production Evolution Roadmap

The following design changes represent target roadmap integrations for transitioning this MVP into a high-concurrency production system:

1. **Enterprise Identity & Multi-Tenancy:**
   * Integrate JWT Encrypted User Token exchanges with MFA verification support.
   * Establish strict Role-Based Access Controls (RBAC) (Tutors, Academic Directors, Parents).
2. **Durable Distributed Storage:**
   * Migrate file-based JSON storage to high-availability PostgreSQL with connection pooling.
   * Shift local uploads directory into durable S3 visual chunk Buckets distributed behind a globally cached CloudFront CDN.
3. **Advanced Semantic Index Scaling:**
   * Leverage `pgvector` indexes inside PostgreSQL to store and query 768-D dense embeddings using HNSW (Hierarchical Navigable Small World) distance metrics, reducing retrieval costs.
4. **Analytics & observability:**
   * Deploy **Langfuse LLM Observability Pipelines** to trace prompt latencies, tokens cost, and evaluation drift.
   * Integrate automated regression evaluation sets to secure output guidelines.
5. **Agentic Parent Progress Reports:**
   * Design custom cron agents compiling monthly PDF reports, translating outputs to native regional languages.

---

*Architected and developed with high-contrast UI design pairings representing standard academic excellence paradigms.*
