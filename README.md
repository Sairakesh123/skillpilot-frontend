### 2. Frontend `README.md` (`skillpilot-frontend`)

Save this as `README.md` inside `C:\Users\sujit\Downloads\skillpilot-release-candidate\release-candidate\frontend`:

```markdown
# SkillPilot — AI Interview & Coding Studio (Frontend)

React + TypeScript single-page workspace for **SkillPilot**, delivering structured resume analysis, adaptive AI interviews, live Java/Python coding assessments, and performance analytics.

- **Live Deployment:** https://skillpilot-ai-interview.netlify.app
- **Backend Repository:** https://github.com/Sairakesh123/skillpilot-backend

## Key Features

- **Dashboard & Telemetry:** Tracks interview rubric averages, score trajectories, skill strengths, and improvement areas across sessions.
- **Resume Upload & Skill Mapping:** Drag-and-drop PDF/DOCX upload with live progress tracking and extracted skill/project breakdown.
- **Interactive Interview Studio:** Multi-turn adaptive Q&A with STAR framework guidance, instant AI rubric evaluation, and strong-answer benchmarks.
- **Coding Studio:** Integrated code editor supporting Java and Python with automated sample/hidden test execution and AI code review.
- **AI Interview Coach:** Persistent ChatGPT-style technical interview practice powered by Spring AI `ChatMemory`.
- **Reports & Session History:** Detailed post-assessment performance reports and historical session lookup per authenticated Google account.

## Tech Stack

- **Core:** React 18, TypeScript, Vite
- **State & Forms:** Zustand, React Hook Form, Zod
- **UI & Visualization:** Tailwind CSS, Radix UI, Framer Motion, Recharts, Lucide Icons
- **HTTP & Auth:** Axios with credentialed cross-origin cookies and automatic CSRF token handling

## Environment Variables

Configure these in `.env` (or in Netlify Site Environment Variables):

```env
VITE_API_ORIGIN=[https://your-backend-origin.example.com](https://your-backend-origin.example.com)
VITE_API_BASE_URL=[https://your-backend-origin.example.com/api/resume](https://your-backend-origin.example.com/api/resume)
