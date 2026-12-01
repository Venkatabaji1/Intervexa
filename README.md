# Intervexa

**Practice Smarter. Perform Better.**

Intervexa is a full-stack AI-powered interview preparation platform built with React, Node.js, Express.js, MongoDB Atlas, and Retrieval-Augmented Generation (RAG).

---

## Key Features

- **Authentication:** JWT + `bcryptjs` registration/login with protected routes and per-user data isolation.
- **Dynamic Dashboard & Analytics:** Live MongoDB-aggregated metrics, score progression SVG chart, and topic mastery breakdowns.
- **Interview Prep Library:** Filterable Technical & HR question bank with sample answers, explanations, bookmarks, and completion tracking.
- **AI Mock Interview:** Multi-question role-based mock interviews with per-answer Gemini evaluation and final reports.
- **AI Resume Analyzer:** PDF resume parsing (`pdf-parse`) with optional Job Description (JD) matching and automatic RAG indexing.
- **AI Interview Assistant:** Multi-mode RAG coach grounded in the curated knowledge base, question bank, and uploaded user resumes.

---

## Architecture

```mermaid
flowchart TD
    UI["React SPA (Port 5173)"] -->|Bearer JWT + JSON| API["Express API (Port 5000)"]
    API --> DB["MongoDB Atlas (Operational Collections)"]
    API --> RAG["RAG Service (Chunking + Hybrid Retrieval)"]
    RAG --> Vec["MongoDB knowledge_chunks"]
    RAG --> Embed["Gemini text-embedding-004"]
    API --> LLM["Google Gemini Flash"]
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Context API |
| **Backend** | Node.js, Express.js, `jsonwebtoken`, `bcryptjs`, `multer`, `pdf-parse` |
| **Database & Vector Store** | MongoDB Atlas, Mongoose |
| **AI & RAG** | Google Gemini API (`gemini-flash-lite-latest`, `text-embedding-004`), custom RAG pipeline |
| **Testing** | Node.js Test Runner (`node --test`) |

---

## Project Structure

```text
intervexa/
├── backend/
│   ├── src/
│   │   ├── config/        # env.js, db.js
│   │   ├── controllers/   # auth, question, bookmark, interview, resume, analytics, ai
│   │   ├── data/          # knowledgeBase.js (RAG docs)
│   │   ├── middleware/    # authMiddleware.js
│   │   ├── models/        # User, Question, Interview, Answer, Bookmark, ResumeAnalysis, KnowledgeChunk
│   │   ├── routes/        # Express API routes
│   │   ├── scripts/       # seed.js
│   │   └── services/      # aiService.js, ragService.js
│   ├── tests/             # api.test.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/    # UI components by feature
│   │   ├── context/       # AuthContext, ToastContext
│   │   ├── layouts/       # MainLayout, DashboardLayout
│   │   ├── pages/         # Application pages
│   │   ├── routes/        # AppRoutes, ProtectedRoute
│   │   └── services/      # Axios API clients
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## API Endpoints

| Group | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health`, `GET /api/health/db` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Questions** | `GET /api/questions`, `GET /api/questions/:id`, `POST /api/questions`, `GET /api/questions/categories`, `GET /api/questions/topics`, `POST /api/questions/:id/complete` |
| **Bookmarks** | `GET /api/bookmarks`, `POST /api/bookmarks`, `DELETE /api/bookmarks/:id` |
| **Interviews** | `POST /api/interviews`, `GET /api/interviews`, `GET /api/interviews/:id`, `POST /api/interviews/:id/answers`, `POST /api/interviews/:id/complete` |
| **Resumes** | `POST /api/resumes/analyze`, `GET /api/resumes`, `GET /api/resumes/latest`, `GET /api/resumes/:id` |
| **Analytics** | `GET /api/analytics/dashboard`, `GET /api/analytics/performance`, `GET /api/analytics/topics` |
| **AI & RAG** | `POST /api/ai/chat`, `POST /api/ai/generate-questions`, `POST /api/ai/evaluate-answer`, `GET /api/ai/rag/status`, `POST /api/ai/rag/ingest`, `GET /api/ai/rag/search` |

---

## Setup and Run

### 1. Environment Variables

Copy `.env.example` to `.env` in the root (and/or `backend/.env`):

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/intervexa?retryWrites=true&w=majority
DB_NAME=intervexa
JWT_SECRET_KEY=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:5173
```

### 2. Backend

```bash
cd backend
npm install
npm run seed
npm start
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

### 4. Tests & Build

```bash
cd backend && npm test
cd frontend && npm run build
```

---


