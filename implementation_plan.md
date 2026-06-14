# Implementation Plan - IELTS Trainer Pro Dashboard Module

This document outlines the design, schema, and layout specs for building the production-quality IELTS Trainer Pro Student Dashboard module inside [ielts_vibe_code](file:///E:/code/ielts_vibe_code).

## Proposed Changes

We will implement the dashboard using modular sub-components, mock data layers, a dedicated Zustand state store, and an IndexedDB database layer for user goal tracking and activity history logs.

### 1. Database Schema Extensions (Dexie.js)
We need to register version 2 of the database schema in [db.ts](file:///E:/code/ielts_vibe_code/src/config/db.ts) to support dashboard states:
* `activityLogs`: Records user activities (e.g., "Practiced speaking cue card", "Learned 5 vocabulary words") for the timeline.
* `userGoals`: Stores target daily time goals and tracked study times.

#### [MODIFY] [db.ts](file:///E:/code/ielts_vibe_code/src/config/db.ts)
* Increment database version to 2.
* Define `activityLogs: 'id, userId, type, createdAt'` and `userGoals: 'id, userId, targetMinutes, completedMinutes, lastUpdatedDate'`.
* Update the seeding script to populate default goals and activity history.

---

### 2. TypeScript Interfaces
We need to define typescript specifications for the new dashboard-related schema elements in [types/index.ts](file:///E:/code/ielts_vibe_code/src/types/index.ts).

#### [MODIFY] [types/index.ts](file:///E:/code/ielts_vibe_code/src/types/index.ts)
* Define `ActivityLog` interfaces: `id`, `userId`, `actionText`, `type` ('PRACTICE' | 'VOCAB' | 'GRAMMAR'), `createdAt`.
* Define `UserGoal` interfaces: `id`, `userId`, `targetMinutes`, `completedMinutes`, `streakCount`, `lastCompletedDate`.

---

### 3. Global Dashboard State Store (Zustand)
We need to handle study goals, active streaks, chart filters, and dark-mode themes globally.

#### [NEW] [useDashboardStore.ts](file:///E:/code/ielts_vibe_code/src/store/useDashboardStore.ts)
* Tracks theme preference (`'light'` | `'dark'`).
* Method `toggleTheme()` to flip state and apply/remove the `.dark` class on the `documentElement`.
* Tracks active chart timeframes (`'weekly'` | `'monthly'`).
* Tracks active goal target status.

---

### 4. Dashboard Query Service Layer
We need queries to build aggregate stats for student performance metrics and retrieve recent activity feeds.

#### [NEW] [dashboardService.ts](file:///E:/code/ielts_vibe_code/src/services/dashboardService.ts)
* Method `getStudentStats(userId)` to fetch:
  * Total vocab learned and counts per box.
  * Grammar drills mastered.
  * Average band score based on completed submissions.
* Method `getActivityTimeline(userId)` to retrieve recent logs.
* Method `updateStudyGoal(userId, minutes)` to log study session contributions.

---

### 5. UI Elements & Progress Analytics (Chart.js)
To render responsive, beautiful charts, we will write a dedicated mock data provider and incorporate Chart.js with local configurations.

#### [NEW] [mockData.ts](file:///E:/code/ielts_vibe_code/src/features/dashboard/components/mockData.ts)
* Provide structured data arrays for:
  * Weekly scores (Listening, Reading, Writing, Speaking progress over 6 weeks).
  * Monthly band progress (overall score trends over 6 months).
  * Radar chart comparison of student current bands vs target bands.

#### [NEW] [ProgressCharts.tsx](file:///E:/code/ielts_vibe_code/src/features/dashboard/components/ProgressCharts.tsx)
* Renders 3 charts using Chart.js components:
  * Line Chart: IELTS Band Prediction Trend.
  * Bar Chart: Weekly hours spent studying.
  * Radar Chart: Current Skill Bands vs. Target Bands.
* Supports color-theming changes dynamically matching the dark-mode configuration.

---

### 6. Dashboard Component Architecture
We will decompose the main student dashboard view into dedicated presentation widgets:
* **[NEW] [WelcomeBanner.tsx](file:///E:/code/ielts_vibe_code/src/features/dashboard/components/WelcomeBanner.tsx):** Dynamic greeting, dark mode toggler, and streak counter badge.
* **[NEW] [GoalProgress.tsx](file:///E:/code/ielts_vibe_code/src/features/dashboard/components/GoalProgress.tsx):** SVG progress ring visualizing minutes studied vs daily target.
* **[NEW] [StatsGrid.tsx](file:///E:/code/ielts_vibe_code/src/features/dashboard/components/StatsGrid.tsx):** Numerical cards highlighting hours, vocab count, grammar count, and average band levels.
* **[NEW] [ActivityTimeline.tsx](file:///E:/code/ielts_vibe_code/src/features/dashboard/components/ActivityTimeline.tsx):** Vertical history trail tracking student milestones.
* **[NEW] [QuickNavigation.tsx](file:///E:/code/ielts_vibe_code/src/features/dashboard/components/QuickNavigation.tsx):** Interactive card deck directing to practice modules.

---

### 7. Core Pages & Routes Integration
We will update the student dashboard page to tie all these components together.

#### [MODIFY] [StudentDashboard.tsx](file:///E:/code/ielts_vibe_code/src/features/dashboard/pages/StudentDashboard.tsx)
* Wire up the services, global stores, and animation hooks (Framer Motion).
* Support responsive layout grid (Desktop: 3-column split; Tablet/Mobile: single vertical feed).

---

## Verification Plan

### Manual Verification
1. Open the dev server and log in as `student@ielts.com`.
2. Verify all widgets load smoothly with page-entrance animations.
3. Test the theme toggle (Sun/Moon icon in Header/Welcome banner) and confirm that dark mode styles are applied instantly.
4. Verify charts (Line, Bar, Radar) render correctly and resize dynamically when resizing the viewport.
5. Interact with "Study Goal Tracker" (log time) and verify the SVG ring updates its fill percentage.
6. Verify layout looks seamless on desktop, tablet, and mobile screens.
