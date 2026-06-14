# IELTS Trainer Pro: Software Architecture Document
**Version:** 1.0.0  
**Author:** Senior Software Architect, Senior React Engineer, Senior UI/UX Designer & EdTech Product Architect  
**Status:** Under Review  

---

## 1. Product Specification & Target Users

IELTS Trainer Pro is a high-performance, offline-ready, and AI-enhanced IELTS preparation platform. It is designed to simulate the computer-delivered IELTS exam exactly, while providing diagnostic analytics, vocabulary/grammar building modules, and collaborative features for educators and institutions.

### 1.1 Target User Persona Definitions

```mermaid
graph TD
    User([IELTS Trainer Pro Users]) --> Student[IELTS Student]
    User --> Teacher[English Teacher]
    User --> Center[IELTS Center Admin]
    User --> Institution[Academic Admin]

    Student --> |Practice & Mock Exams| LocalDB[(IndexedDB)]
    Teacher --> |Grade & Monitor| Student
    Center --> |Manage Cohorts| Teacher & Student
    Institution --> |Global Analytics| Center
```

#### A. IELTS Student (Primary User)
* **Needs:** Realistic computer-delivered mock test environments, instant feedback on grammar/vocabulary, band score estimations, detailed progress tracking over time, and offline access to study materials.
* **Pain Points:** Lack of realistic speaking practice interfaces, slow feedback on writing submissions, difficulty tracking sub-skill progress (e.g., matching headings in Reading vs. multiple choice).

#### B. English Teacher / Grader
* **Needs:** A dashboard to monitor student mock exam performance, interface to grade Writing Tasks (Task 1 & 2) and Speaking audio recordings with detailed criteria (Grammatical Range, Lexical Resource, Coherence, Task Achievement), and tools to assign homework.
* **Pain Points:** Manual score keeping, grading speaking recordings via email/chat, lack of granular insight into student error patterns.

#### C. IELTS Test Center Manager
* **Needs:** Ability to schedule cohort mock tests, lockdown browser configurations for digital labs, teacher assignment, and performance exports for institution reporting.
* **Pain Points:** Complex network configurations for labs, data loss during tests, managing student login credentials.

#### D. Institutional Administrator (Academic Institutions)
* **Needs:** High-level dashboard showing performance metrics across multiple branches/centers, curriculum alignment tracking, and teacher efficiency reports.
* **Pain Points:** Disjointed spreadsheets, lack of standardized metrics, difficulty auditing grading consistency.

---

## 2. System Architecture

IELTS Trainer Pro is designed as a **Local-First, Offline-Ready Single Page Application (SPA)** with a background sync engine. This ensures that a student taking a 3-hour exam does not lose their progress if their internet connection drops, a critical requirement for IELTS mock exams.

### 2.1 High-Level Architecture Diagram

```mermaid
rect rgb(30, 30, 40)
  note right of Client: Single Page Application (Vite + React)
  Client --> Core[Core App Logic / State Management]
  Core --> UI[Shadcn/UI + Framer Motion]
  Core --> MediaEngine[Audio Recorder & Web Speech API]
  Core --> Editor[TipTap Rich Text Editor]
  Core --> SyncEngine[Background Sync Service]
end

SyncEngine <--> API[API Gateway / Service Layer]
API <--> Backend[Cloud Backend - Node.js/Go]
Backend <--> CloudDB[(PostgreSQL)]

Core <--> Repo[Repository / Service Layer]
Repo <--> LocalDB[(IndexedDB - Dexie.js)]
```

### 2.2 Client Architecture Components

1. **Routing & Code Splitting:** React Router v7 with path-based dynamic imports to keep initial bundle size minimal.
2. **State Management:** A dual-state model:
   * **Global Client State (UI, Session, Active Test State):** Zustand for lightweight, high-performance transient state.
   * **Persistent State (Passages, User Submissions, Audio, Scores):** IndexedDB managed via Dexie.js.
3. **Rich Text Editing:** TipTap Editor configured with customized plugins (character/word counting, selection-based highlighting for reading/writing prep, and draft autosaving).
4. **Speech & Audio Engine:** 
   * **Web Speech API:** For automated pronunciation evaluation, word-stress mapping, and listening-section dictation exercises.
   * **MediaStream Recording API:** For high-fidelity speaking audio capture, compressed locally to Ogg/WebM and stored as binary blobs in IndexedDB before syncing.
5. **Data Visualization:** Chart.js (via `react-chartjs-2`) using custom dark-mode themes for band score analytics, progress graphs, and time-allocation heatmaps.

---

## 3. Folder & Routing Structure

### 3.1 Folder Structure Layout

The project uses a **Feature-Folder Architecture** to isolate business domains. General-purpose utilities and shared components live in core/shared folders, while features contain their own pages, components, hooks, and schemas.

```text
src/
├── assets/                    # Static assets (images, IELTS listening audio samples)
├── components/                # Reusable presentation UI elements (Atomic components)
│   ├── ui/                    # Shadcn/UI primitives (Button, Card, Dialog, etc.)
│   └── shared/                # Layout components (Navbar, Sidebar, Footer, LoadingScreen)
├── config/                    # Global config constants, IndexedDB connection settings
│   ├── db.ts                  # Dexie.js initialization and database schema registration
│   └── constants.ts           # IELTS bands, timer lengths, score mappings
├── features/                  # Domain-Driven Modules
│   ├── dashboard/             # Student, Teacher, Admin dashboards
│   │   ├── components/
│   │   ├── hooks/
│   │   └── pages/
│   ├── vocabulary/            # Flashcard systems, context matching, spaced repetition
│   ├── grammar/               # Sentence restructuring, tense drills, fill-in-the-blanks
│   ├── listening/             # Practice modules, audio control, section 1-4 UI
│   ├── reading/               # Side-by-side passage & question layouts, text highlighter
│   ├── writing/               # Writing areas, word count track, outline planners
│   ├── speaking/              # Audio recorder, cue-card prompts, prompt playback
│   └── admin-teacher/         # Teacher/Admin assignment and grading views
├── hooks/                     # Custom global React hooks (useSpeechToText, useTimer)
├── layouts/                   # Layout wrappers (AuthLayout, DashboardLayout, TestLayout)
├── lib/                       # Third-party wrappers (axios, utils, Chart.js config)
├── routes/                    # Router configuration and guards
│   ├── index.tsx              # Routes mapping table
│   └── RouteGuards.tsx        # Auth, role, and active-test locking guards
├── services/                  # Service Layer (API clients & Dexie Repository functions)
│   ├── api.ts                 # Axios instance with interceptors
│   ├── sync.ts                # Background synchronization worker configuration
│   └── dbServices.ts          # Local IndexedDB data access objects (DAOs)
├── store/                     # Zustand Global Stores
│   ├── useAuthStore.ts        # User session, authentication tokens, profile info
│   └── useTestStore.ts        # Active exam state (answers, time remaining, active section)
├── types/                     # Global TypeScript interfaces
│   ├── index.ts               # General models
│   ├── test.ts                # Exam, section, question, and submission types
│   └── user.ts                # User, Student, Teacher, Admin profile models
├── styles/                    # Global styles
│   └── index.css              # Custom variables, Tailwind directives, dark theme
├── main.tsx                   # React application entrypoint
└── App.tsx                    # Root App component containing routing and providers
```

### 3.2 Routing Structure

We implement strict path names and routing guards for role-based navigation.

```
/                             -> Marketing / Landing Page
/auth
  ├── /login                  -> Email/Password & SSO Login
  ├── /register               -> Role-specific sign-up wizard
  └── /forgot-password        -> Password recovery form
/student
  ├── /dashboard              -> Main student dashboard (Stats, Quick Start)
  ├── /practice
  │     ├── /listening        -> Section selection / practice hub
  │     ├── /reading          -> Reading passage list
  │     ├── /writing          -> Writing tasks (Task 1 & Task 2)
  │     └── /speaking         -> Cue card & part 1-3 simulator
  ├── /test
  │     ├── /:testId/prep     -> Instructions & hardware checks (mic/headphone)
  │     ├── /:testId/active   -> Computer-Delivered Exam mode (Lockout UX)
  │     └── /:testId/result   -> Automated feedback, scoring overview
  ├── /vocabulary             -> Flashcards, Lexical resource builder
  └── /grammar                -> Grammar diagnostics and exercises
/teacher
  ├── /dashboard              -> Teacher Overview (Classes list, grading queue)
  ├── /cohorts/:id            -> Detail view of a class / cohort performance
  ├── /grading
  │     ├── /list             -> Active writing/speaking submission queue
  │     └── /:submissionId    -> Detailed grading interface (Band rubric scorecard)
  └── /assignments            -> Homework creation & distribution panel
/admin
  ├── /dashboard              -> System health, Center stats, billing
  ├── /users                  -> User list, invitations, role management
  ├── /centers                -> Branches configuration
  └── /curriculum             -> Global Test library / database editor
```

---

## 4. IndexedDB Database Schema (Dexie.js)

Since the client must run offline and save exam attempts locally, the local schema must mirror the cloud database schemas. IndexedDB indexes are optimized for quick queries on submissions and status.

```typescript
// src/config/db.ts
import Dexie, { Table } from 'dexie';
import { User, Test, TestSubmission, VocabFlashcard, GrammarExercise } from '../types';

export class IELTSDatabase extends Dexie {
  users!: Table<User, string>;
  tests!: Table<Test, string>;
  submissions!: Table<TestSubmission, string>;
  flashcards!: Table<VocabFlashcard, string>;
  grammarExercises!: Table<GrammarExercise, string>;

  constructor() {
    super('IELTSTrainerProDB');
    this.version(1).stores({
      users: 'id, email, role, syncStatus',
      tests: 'id, type, difficulty, isMockExam, syncStatus',
      submissions: 'id, userId, testId, bandScore, status, syncStatus, createdAt',
      flashcards: 'id, userId, word, nextReviewDate, box, syncStatus',
      grammarExercises: 'id, userId, category, status, syncStatus'
    });
  }
}

export const db = new IELTSDatabase();
```

---

## 5. System Database Schema (PostgreSQL)

For backend synchronization, we define relational schema tables to host the multi-tenant SaaS architecture.

```sql
-- Enums
CREATE TYPE user_role AS ENUM ('STUDENT', 'TEACHER', 'CENTER_ADMIN', 'SYSTEM_ADMIN');
CREATE TYPE test_type AS ENUM ('ACADEMIC', 'GENERAL_TRAINING');
CREATE TYPE ielts_section AS ENUM ('LISTENING', 'READING', 'WRITING', 'SPEAKING');
CREATE TYPE submission_status AS ENUM ('DRAFT', 'SUBMITTED', 'GRADING', 'COMPLETED');
CREATE TYPE sync_status AS ENUM ('SYNCED', 'PENDING_UPLOAD', 'PENDING_DOWNLOAD', 'CONFLICT');

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    center_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Centers Table (For multi-tenancy)
CREATE TABLE centers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    address TEXT,
    contact_email VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Cohorts/Classes Table
CREATE TABLE cohorts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    center_id UUID REFERENCES centers(id) ON DELETE CASCADE,
    teacher_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Cohort-Student Mapping
CREATE TABLE cohort_students (
    cohort_id UUID REFERENCES cohorts(id) ON DELETE CASCADE,
    student_id UUID REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (cohort_id, student_id)
);

-- IELTS Tests Master Table
CREATE TABLE tests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    type test_type NOT NULL,
    is_mock_exam BOOLEAN DEFAULT FALSE,
    time_limit INT NOT NULL, -- in minutes
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Test Sections (Reading, Listening, Writing, Speaking)
CREATE TABLE test_sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    test_id UUID REFERENCES tests(id) ON DELETE CASCADE,
    section_type ielts_section NOT NULL,
    sort_order INT NOT NULL,
    instructions TEXT,
    passage_content TEXT, -- JSON structure for Reading passages/multimedia links for Listening
    audio_url VARCHAR(512) -- URL for Listening section audio files
);

-- Questions Table
CREATE TABLE questions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID REFERENCES test_sections(id) ON DELETE CASCADE,
    question_number INT NOT NULL,
    question_type VARCHAR(100) NOT NULL, -- "MULTIPLE_CHOICE", "FILL_IN_BLANKS", "MATCHING_HEADINGS", etc.
    prompt TEXT NOT NULL,
    options JSONB, -- For dropdowns / matching options
    correct_answer TEXT NOT NULL, -- Raw text answer or key mapping
    explanation TEXT
);

-- Test Submissions Table
CREATE TABLE test_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    test_id UUID REFERENCES tests(id) ON DELETE CASCADE,
    status submission_status NOT NULL DEFAULT 'DRAFT',
    band_score NUMERIC(2, 1), -- Calculated overall band (e.g. 7.5)
    listening_band NUMERIC(2, 1),
    reading_band NUMERIC(2, 1),
    writing_band NUMERIC(2, 1),
    speaking_band NUMERIC(2, 1),
    time_spent INT, -- in seconds
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Submission Answers (For Reading & Listening sections)
CREATE TABLE submission_answers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES test_submissions(id) ON DELETE CASCADE,
    question_id UUID REFERENCES questions(id) ON DELETE CASCADE,
    user_answer TEXT,
    is_correct BOOLEAN,
    time_spent INT -- time spent on individual question
);

-- Writing Submissions Detail Table
CREATE TABLE writing_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES test_submissions(id) ON DELETE CASCADE,
    section_id UUID REFERENCES test_sections(id),
    task_number INT NOT NULL, -- 1 or 2
    student_response TEXT NOT NULL,
    word_count INT NOT NULL,
    teacher_feedback TEXT,
    grammatical_range_score NUMERIC(2, 1),
    lexical_resource_score NUMERIC(2, 1),
    coherence_cohesion_score NUMERIC(2, 1),
    task_achievement_score NUMERIC(2, 1)
);

-- Speaking Submissions Detail Table
CREATE TABLE speaking_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    submission_id UUID REFERENCES test_submissions(id) ON DELETE CASCADE,
    section_id UUID REFERENCES test_sections(id),
    part_number INT NOT NULL, -- 1, 2, or 3
    audio_url VARCHAR(512) NOT NULL, -- S3/Cloud Storage link to voice recording
    transcript TEXT, -- Speech-to-Text output for grammar diagnostics
    pronunciation_score NUMERIC(2, 1),
    fluency_score NUMERIC(2, 1),
    lexical_score NUMERIC(2, 1),
    grammar_score NUMERIC(2, 1),
    teacher_feedback_audio_url VARCHAR(512)
);
```

---

## 6. TypeScript Interfaces

Production-ready TypeScript definitions mapping directly to local and sync models.

```typescript
// src/types/user.ts
export type UserRole = 'STUDENT' | 'TEACHER' | 'CENTER_ADMIN' | 'SYSTEM_ADMIN';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  centerId?: string;
  syncStatus: 'SYNCED' | 'PENDING_UPLOAD' | 'PENDING_DOWNLOAD';
}

// src/types/test.ts
export type TestType = 'ACADEMIC' | 'GENERAL_TRAINING';
export type IELTSSectionType = 'LISTENING' | 'READING' | 'WRITING' | 'SPEAKING';
export type QuestionType = 
  | 'MULTIPLE_CHOICE' 
  | 'FILL_IN_BLANKS' 
  | 'MATCHING_HEADINGS' 
  | 'TRUE_FALSE_NOT_GIVEN' 
  | 'MAP_LABELLING';

export interface Question {
  id: string;
  questionNumber: number;
  questionType: QuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation?: string;
}

export interface TestSection {
  id: string;
  testId: string;
  sectionType: IELTSSectionType;
  sortOrder: number;
  instructions: string;
  passageContent?: string; // Rich passage text or JSON config
  audioUrl?: string; // For Listening section
  questions: Question[];
}

export interface Test {
  id: string;
  title: string;
  type: TestType;
  isMockExam: boolean;
  timeLimit: number; // in minutes
  sections: TestSection[];
  syncStatus: 'SYNCED' | 'PENDING_UPLOAD';
}

// src/types/submission.ts
export type SubmissionStatus = 'DRAFT' | 'SUBMITTED' | 'GRADING' | 'COMPLETED';

export interface AnswerItem {
  questionId: string;
  userAnswer: string;
  isCorrect?: boolean;
}

export interface WritingTaskSubmission {
  id: string;
  taskNumber: number;
  studentResponse: string;
  wordCount: number;
  teacherFeedback?: string;
  scores?: {
    grammaticalRange: number;
    lexicalResource: number;
    coherenceCohesion: number;
    taskAchievement: number;
  };
}

export interface SpeakingPartSubmission {
  id: string;
  partNumber: number;
  audioBlob?: Blob; // Local audio blob prior to sync
  audioUrl?: string; // Remote S3 URL
  transcript?: string;
  scores?: {
    pronunciation: number;
    fluency: number;
    lexicalResource: number;
    grammar: number;
  };
}

export interface TestSubmission {
  id: string;
  userId: string;
  testId: string;
  status: SubmissionStatus;
  answers: AnswerItem[]; // Reading & Listening
  writingSubmissions: WritingTaskSubmission[];
  speakingSubmissions: SpeakingPartSubmission[];
  bandScore?: number;
  sectionScores?: {
    listening?: number;
    reading?: number;
    writing?: number;
    speaking?: number;
  };
  timeSpent: number; // in seconds
  syncStatus: 'SYNCED' | 'PENDING_UPLOAD';
  createdAt: Date;
  updatedAt: Date;
}

// src/types/vocab.ts
export interface VocabFlashcard {
  id: string;
  userId: string;
  word: string;
  definition: string;
  exampleSentence: string;
  box: number; // Leitner system box (1-5)
  nextReviewDate: Date;
  syncStatus: 'SYNCED' | 'PENDING_UPLOAD';
}
```

---

## 7. Component & UI Architecture (State & UI Tokens)

To achieve **vibrant, highly polished premium aesthetics**, the application will use dark-mode glassmorphism accents, tailored Tailwind config color systems, smooth Framer Motion transitions, and robust atomic layouts.

### 7.1 Tailwind CSS System Tokens configuration (Tailwind Theme Extensions)
```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        background: 'hsl(var(--background))', // Sleek deep charcoal: hsl(224, 71%, 4%)
        foreground: 'hsl(var(--foreground))', // Crisp white: hsl(210, 20%, 98%)
        card: {
          DEFAULT: 'rgba(30, 41, 59, 0.4)', // Glassmorphic translucent cards
          border: 'rgba(255, 255, 255, 0.08)'
        },
        primary: {
          DEFAULT: 'hsl(262, 83%, 58%)', // Glowing Violet
          hover: 'hsl(262, 83%, 65%)'
        },
        accent: {
          teal: 'hsl(172, 66%, 50%)', // IELTS Listening/Reading accent
          amber: 'hsl(37, 90%, 51%)', // Writing warning/info accent
          emerald: 'hsl(142, 72%, 29%)' // Correct answers
        }
      },
      backdropBlur: {
        xs: '2px',
        md: '12px'
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
      }
    }
  }
}
```

---

## 8. Detailed UI Wireframe Layouts

### 8.1 Student Dashboard Wireframe
```text
+-----------------------------------------------------------------------------------+
|  IELTS TRAINER PRO   [Search]                           (Bell) (Sync) [Profile V] |
+-----------------------------------------------------------------------------------+
|  [DASHBOARD]     |  WELCOME BACK, ALEX!                                            |
|  [PRACTICE]      |  Track your progress toward Band 7.5.                          |
|  [VOCABULARY]    |                                                                |
|  [GRAMMAR]       |  +-----------------------------------------------------------+ |
|  [MOCK EXAMS]    |  |  OVERALL BAND TREND (Chart.js)                            | |
|                  |  |  Band 8.0 |                *---*                          | |
|  -- TEACHER --   |  |  Band 7.0 |          *----*                               | |
|  [CLASSES]       |  |  Band 6.0 |    *----*                                     | |
|  [FEEDBACK]      |  |           +---------------------------------------------+ | |
|                  |  |            Jan  Feb  Mar  Apr  May  Jun (Target: 7.5)     | |
|  [Settings]      |  +-----------------------------------------------------------+ |
|  [Log Out]       |                                                                |
|                  |  +------------------+ +------------------+ +------------------+ |
|                  |  | LISTENING ACCENT | | READING ACCENT   | | WRITING FEEDB  | |
|                  |  | Band: 7.0        | | Band: 7.5        | | Submissions: 3 | |
|                  |  | Speed: 1.2x (OK) | | Speed: 230 wpm   | | Next Task: 2   | |
|                  |  +------------------+ +------------------+ +------------------+ |
|                  |                                                                |
|                  |  [START FULL MOCK EXAM (Primary Button)]  [CONTINUE PRACTICE]  |
+-----------------------------------------------------------------------------------+
```

### 8.2 Reading Practice Module (Split-Screen Highlighting)
```text
+-----------------------------------------------------------------------------------+
| TEST: MOCK EXAM 4   | SECTION 1: READING | [Time Remaining: 54:12]      [SUBMIT]  |
+-----------------------------------------------------------------------------------+
| PASSAGE 1: THE RISE OF DIGITAL NATIONS      | QUESTIONS 1-5                       |
|                                             |                                     |
| [Highlight Text Button] [Add Note]          | 1. The primary purpose of digital   |
|                                             |    nations is to:                   |
| In the 21st century, technology has         |    (o) A. Replace physical currency|
| redefined sovereign boundaries...           |    (o) B. Provide stateless visas   |
|                                             |    (o) C. Create borderless citizens|
| Paragraph 2: | Highlight: "borderless       |    (o) D. Expand space travel      |
| citizens" |                                 |                                     |
| This concept allows individuals to reside   | 2. Match paragraph heading for A-D: |
| globally while paying taxes to digital      |    Paragraph A: [Select Option  v]  |
| network hubs. This challenges classic       |    Paragraph B: [Select Option  v]  |
| geopolitical theories...                    |                                     |
|                                             | 3. Fill in the blank (Max 2 words): |
|                                             |    Individuals live [ borderless  ] |
|                                             |    while paying taxes.              |
+-----------------------------------------------------------------------------------+
|  [1] [2] [3] [4] [5]  (Unanswered: 6-40)                   [Prev Sec]  [Next Sec] |
+-----------------------------------------------------------------------------------+
```

### 8.3 Writing Practice Interface (TipTap Editor integration)
```text
+-----------------------------------------------------------------------------------+
| TEST: PRACTICE 12   | WRITING TASK 2     | [Time Remaining: 34:00]      [SAVE DRAFT]|
+-----------------------------------------------------------------------------------+
| TASK TOPIC                                  | TIPTAP WRITING RESPONSE AREA        |
|                                             | [Bold] [Italic] [Heading] [Undo]    |
| Some people believe that universities should |                                     |
| focus on practical skills training for jobs | In contemporary society, the core   |
| rather than academic knowledge.             | purpose of higher education remains |
|                                             | a subject of debate. While vocational|
| To what extent do you agree or disagree?    | training prepares students for immediate|
|                                             | jobs, theoretical knowledge fosters |
| Minimum word count: 250 words               | deeper analytical abilities...      |
|                                             |                                     |
|                                             |                                     |
|                                             |                                     |
|                                             |                                     |
|                                             |                                     |
|                                             | Word Count: 284 words  (Target: 250)|
+-----------------------------------------------------------------------------------+
```

### 8.4 Speaking Practice Interface (MediaRecorder + Web Speech API)
```text
+-----------------------------------------------------------------------------------+
| TEST: SPEAKING TEST | PART 2: CUE CARD   | STATUS: [ RECORDING ] (Audio Waveform) |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|                                CUE CARD PROMPT                                    |
|                                                                                   |
|            Describe a book you read recently that made you change your mind.      |
|            You should say:                                                        |
|              - What book it was                                                   |
|              - Who wrote it                                                       |
|              - What it was about                                                  |
|            And explain how it changed your perspective.                           |
|                                                                                   |
|  +----------------------------+  +---------------------------------------------+  |
|  | Preparation Timer:         |  | Recording Time Elapsed:                     |  |
|  | [ 00:00 ] (Time's Up!)     |  | [ 01:24 / 02:00 ]                           |  |
|  +----------------------------+  +---------------------------------------------+  |
|                                                                                   |
|           [ STOP & SAVE RECORDING ]    [ PAUSE ]    [ PLAY PREVIEW ]              |
|                                                                                   |
+-----------------------------------------------------------------------------------+
```

### 8.5 Teacher Dashboard & Grading View
```text
+-----------------------------------------------------------------------------------+
|  IELTS TRAINER PRO   [Search]                           (Bell)        [Profile V] |
+-----------------------------------------------------------------------------------+
|  [COHORTS]       |  GRADING QUEUE > ALEX SMITH - MOCK EXAM 4 WRITING              |
|  [GRADING QUEUE] |                                                                |
|  [ASSIGNMENTS]   |  Student Essay:                                                |
|                  |  "In contemporary society, the core purpose of higher..."      |
|  -- STUDENT --   |                                                                |
|  [DASHBOARD]     |  Lexical Range Scorecard:                                      |
|                  |  - Coherence & Cohesion:   [ 7.0 ] [Select Rubric Standard v]  |
|                  |  - Lexical Resource:       [ 7.5 ] [Select Rubric Standard v]  |
|                  |  - Grammatical Range:      [ 6.5 ] [Select Rubric Standard v]  |
|                  |  - Task Achievement:       [ 7.0 ] [Select Rubric Standard v]  |
|                  |                                                                |
|                  |  Feedback Comments:                                            |
|                  |  +-----------------------------------------------------------+ |
|                  |  | Good coherence, but watch your use of conditional tenses  | |
|                  |  | in paragraph 3. Lexical diversity is highly appropriate... | |
|                  |  +-----------------------------------------------------------+ |
|                  |                                                                |
|                  |                  [ SUBMIT GRADING & REPORT BAND ]              |
+-----------------------------------------------------------------------------------+
```

---

## 9. Product & Learning Flows

### 9.1 Test Taking Workflow (Offline-Safe)
```mermaid
sequenceDiagram
    participant User as Student
    participant Store as Zustand Store
    participant DB as IndexedDB
    participant Server as PostgreSQL Server

    User->>Store: Start Test
    Store->>DB: Initialize TestSubmission (status: "DRAFT")
    Loop Every 15 seconds (Autosave)
        User->>Store: Answer Question
        Store->>DB: Save AnswerItem locally
    End
    User->>Store: Complete / Submit Test
    Store->>DB: Mark Submission (status: "SUBMITTED")
    Note over Store, DB: Sync worker detects offline/online transition
    Store->>Server: Sync Submission payload (POST /sync/submissions)
    Server-->>Store: Sync Successful (Confirm ID)
    Store->>DB: Mark Submission (syncStatus: "SYNCED")
```

### 9.2 Teacher Grading & Feedback Sync Flow
```mermaid
sequenceDiagram
    participant Teacher
    participant API as Sync Manager
    participant DB as Cloud Database
    participant Student

    Teacher->>API: Score Writing/Speaking & Save Feedback
    API->>DB: Write Grades (test_submissions status: "COMPLETED")
    DB-->>Student: Push Notification / Sync Status Update
    Student->>DB: Fetch Graded Report Card
    Student->>Student: View Band Breakdown & Play Teacher Audio Feedback
```

---

## 10. Project Implementation Roadmap

We propose a 4-phase rollout plan.

```mermaid
gantt
    title IELTS Trainer Pro Roadmap
    dateFormat  YYYY-MM-DD
    section Phase 1: Core Setup
    Workspace init, DB & Theme Configuration    :active, 2026-06-08, 14d
    State management, Core UI primitives         :2026-06-22, 10d
    section Phase 2: Offline Engine
    IndexedDB Setup (Dexie)                     :2026-07-02, 10d
    Offline-ready Reading/Listening modules      :2026-07-12, 14d
    Speech-to-text, TipTap editor config        :2026-07-26, 12d
    section Phase 3: Teacher & Admin Portal
    Grader View and Scoring Card Modules         :2026-08-07, 14d
    Sync engine background processes             :2026-08-21, 10d
    section Phase 4: Final Polishing
    Chart.js Analytics and Band estimation engine :2026-08-31, 12d
    Rigorous mock testing and PWA installation   :2026-09-12, 14d
```

### Phase 1: Core Setup & Shared Design System
* **Goals:** Configure React + Vite workspace, setup Tailwind system configurations with bespoke tokens, install Shadcn/UI primitives, and build standard user layouts.
* **Deliverable:** Fully styled visual landing pages, auth widgets, and dashboard frames.

### Phase 2: Practice Modules & Media Engagements (Local-First)
* **Goals:** Configure Dexie.js schemas, build split-screen Reading components with text highlight tools, Listening controller player, TipTap text editor module with live word trackers, and audio stream capture for Speaking section.
* **Deliverable:** Fully functional local-only mock test framework.

### Phase 3: Teacher Portal & Sync Infrastructure
* **Goals:** Build grading scorecards with standard IELTS rubrics, write API layers for synchronization, configure PostgreSQL db schemas, and setup background sync manager routines.
* **Deliverable:** End-to-end multi-tenant test-taking and review engine.

### Phase 4: Scoring Analytics, PWA Setup & Launch
* **Goals:** Enable Chart.js dashboard dashboards, create score translation mechanisms (translating correct question numbers to Band Scores 0-9), optimize asset bundles, configure service workers for complete offline mode.
* **Deliverable:** Production-grade web app ready for pilot test deployment.
