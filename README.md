# SkillPilot — AI Interview & Coding Studio (Frontend)

React + TypeScript single-page workspace for **SkillPilot**, delivering structured resume analysis, adaptive AI interviews, live Java/Python coding assessments, and performance analytics.

- **Live Demo:** https://skillpilot-ai-interview.netlify.app
- **Backend Repository:** https://github.com/Sairakesh123/skillpilot-backend

---

## Features

- **Dashboard & Score Telemetry:** Visualizes interview rubric averages, question-by-question score trajectories, skill strengths, and targeted improvement areas across sessions.
- **Resume Upload & Skill Mapping:** Drag-and-drop PDF/DOCX upload with live upload progress and structured extraction of tech stack, experience depth, and project architecture.
- **Adaptive AI Interview Session:** Multi-turn mock interview tailored to your resume with STAR framework guidance, instant AI rubric scoring, and strong-answer benchmarks.
- **Coding Studio:** Integrated code editor supporting **Java** and **Python** with isolated Docker test execution and AI code quality review.
- **AI Interview Coach:** Freeform ChatGPT-style technical interview copilot backed by Spring AI `ChatMemory`.
- **Reports & Session History:** Full post-assessment performance reports and historical session lookup tied to your Google account.

---

## Tech Stack

- **Framework:** React 18, TypeScript, Vite
- **State & Forms:** Zustand, React Hook Form, Zod
- **Styling & UI:** Tailwind CSS, Radix UI, Framer Motion, Recharts, Lucide Icons
- **Networking & Auth:** Axios with credentialed cross-origin cookies (`JSESSIONID`) and automatic CSRF token handling

---

## Prerequisites

Before cloning and running the frontend locally, ensure you have:

1. **Node.js 18+** and **npm**
2. A running instance of the [**SkillPilot Backend**](https://github.com/Sairakesh123/skillpilot-backend) on `http://localhost:8080` (with Ollama and Docker Desktop active)

---

## Step-by-Step Setup & Local Run Instructions

### Step 1: Clone Both Repositories

```bash
git clone [https://github.com/Sairakesh123/skillpilot-frontend.git](https://github.com/Sairakesh123/skillpilot-frontend.git)
git clone [https://github.com/Sairakesh123/skillpilot-backend.git](https://github.com/Sairakesh123/skillpilot-backend.git)
```

### Step 2: Install Dependencies

```bash
cd skillpilot-frontend
npm install
```

### Step 3: Configure Environment Variables

Create a `.env` file in the root of `skillpilot-frontend` (never commit `.env` to Git):

```env
VITE_API_ORIGIN=http://localhost:8080
VITE_API_BASE_URL=http://localhost:8080/api/resume
```

### Step 4: Start the Development Server

```bash
npm run dev
```

Open **`http://localhost:5174`** in your browser and sign in with Google.

---

## Production Build & Deployment (Netlify)

1. Build the static bundle:
   ```bash
   npm run build
   ```
2. Configure these environment variables in your hosting provider (e.g., Netlify → **Site configuration → Environment variables**):
   - `VITE_API_ORIGIN` = `https://your-backend-domain.com`
   - `VITE_API_BASE_URL` = `https://your-backend-domain.com/api/resume`
3. Keep `public/_redirects` containing `/* /index.html 200` so client-side React Router routes reload cleanly.
4. Trigger a fresh deploy with **Clear cache and deploy site** whenever `VITE_API_ORIGIN` or `VITE_API_BASE_URL` changes.

---

## Project Structure

```text
src/
├── components/
│   ├── layout/        # AppShell navigation, theme switcher, user profile menu
│   ├── shared/        # CommandPalette, NotificationCenter, PageHeader
│   └── ui/            # Reusable Radix + Tailwind primitives
├── lib/
│   ├── api-client.ts  # Axios instances, CSRF interceptor, backend API helpers
│   └── utils.ts       # Formatting and UI helper functions
├── pages/             # Dashboard, ResumeUpload, Interview, Coding, Coach, Reports, History, Settings
├── stores/            # Zustand stores for auth, active sessions, and UI preferences
└── types/             # TypeScript interfaces matching backend DTOs
```
## Screenshots

### Dashboard & Performance Telemetry
<img width="1910" height="907" alt="image" src="https://github.com/user-attachments/assets/09b17288-5a98-4751-87be-8c6036f6afd9" />


### Resume Upload & Skill Mapping
<img width="1892" height="897" alt="image" src="https://github.com/user-attachments/assets/17590ba9-8778-4e40-b046-d25c66ea5f51" />

### Adaptive AI Interview & Rubric Feedback
<img width="1896" height="903" alt="image" src="https://github.com/user-attachments/assets/7f45ff1b-97b7-44bf-8915-9ed1bc071cfa" />

### Coding Studio (Java & Python Sandbox)
<img width="1903" height="907" alt="image" src="https://github.com/user-attachments/assets/5542a0f9-2775-4e3d-87cf-be4b882e9ebd" />
