# Intervexa – AI-Powered Interview Preparation Platform

> **Practice Smarter. Perform Better.**

Intervexa is a full-stack AI-powered interview preparation platform built with **React, Node.js, Express.js, MongoDB Atlas, and Retrieval-Augmented Generation (RAG)**. Students, developers, and job seekers can practice topic-wise questions, take multi-question AI mock interviews with instant evaluation, analyze resumes against target roles and Job Descriptions (JDs), chat with a RAG-grounded AI Interview Coach, and track performance analytics over time.

---

## 1. Architecture Overview

Intervexa uses a clean **monolithic client-server architecture** with **MongoDB Atlas** serving as both the operational database and the vector store (`knowledge_chunks`) for RAG.

```mermaid
flowchart TD
    subgraph Client["Frontend (React 18 + Tailwind CSS + Vite)"]
        UI["React SPA (Port 5173)"]
        AuthCtx["AuthContext & JWT Storage"]
        AxiosClient["Axios HTTP Client"]
    end

    subgraph Server["Backend (Node.js + Express.js)"]
        Express["Express App (Port 5000)"]
        AuthMW["JWT Auth Middleware"]

        subgraph Routes["API Routes"]
            R1["/api/auth (Register, Login, Me)"]
            R2["/api/questions (Practice, Filters, Topics)"]
            R3["/api/bookmarks (Save Questions)"]
            R4["/api/interviews (AI Mock Sessions)"]
            R5["/api/resumes (PDF + JD Matching)"]
            R6["/api/analytics (Dynamic Stats & Charts)"]
            R7["/api/ai (Chat, Eval, RAG Endpoints)"]
        end

        RAG["RAG Service (Chunking, Embeddings, Cosine + Lexical Retrieval)"]
        PDFEngine["Multer + pdf-parse"]
    end

    subgraph AI["Google Gemini API"]
        LLM["Gemini Flash (Generation & Structured JSON)"]
        Embed["text-embedding-004 (Embeddings)"]
    end

    subgraph Database["MongoDB Atlas (Mongoose)"]
        C_Users[("users")]
        C_Questions[("questions")]
        C_Interviews[("interviews")]
        C_Answers[("answers")]
        C_Bookmarks[("bookmarks")]
        C_Resumes[("resume_analyses")]
        C_Chunks[("knowledge_chunks (Vectors)")]
    end

    UI --> AxiosClient
    AxiosClient -->|Bearer JWT + JSON| Express
    Express --> AuthMW --> Routes
    Routes --> Database
    Routes --> PDFEngine
    Routes --> RAG
    RAG --> C_Chunks
    RAG --> Embed
    Routes --> LLM
```

---

## 2. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 18 (Vite) | Fast, responsive Single Page Application (SPA) |
| **Styling** | Tailwind CSS | Modern SaaS UI with responsive layouts & custom SVG charts |
| **Routing & State** | React Router v6 + Context API | Protected routes, auth session persistence, toast notifications |
| **API Client** | Axios | HTTP client with JWT request/response interceptors |
| **Backend** | Node.js + Express.js | Modular RESTful API server |
| **Database & Vector Store** | MongoDB Atlas + Mongoose | Document storage, aggregation pipelines, and RAG `knowledge_chunks` |
| **Authentication** | JWT (`jsonwebtoken`) + `bcryptjs` | Stateless token auth and salted password hashing |
| **AI & RAG** | Google Gemini API + Custom RAG | Question generation, answer evaluation, JD matching, and coaching |
| **Resume Extraction** | `multer` + `pdf-parse` | In-memory PDF validation (5 MB limit) and text extraction |
| **Testing** | Node.js Test Runner (`node --test`) | Automated unit and API integration tests |

---

## 3. Project Directory Structure

```text
intervexa/
├── frontend/                         # React.js Frontend (Vite + Tailwind CSS)
│   ├── src/
│   │   ├── components/
│   │   │   ├── analytics/            # Summary cards, SVG progression chart, topic bars, history
│   │   │   ├── assistant/            # ChatMessage (with RAG source pills), QuickPromptPills, ChatInput
│   │   │   ├── dashboard/            # Dynamic dashboard widgets
│   │   │   ├── interview/            # Mock interview config, question session, feedback, report
│   │   │   ├── questions/            # QuestionCard, QuestionFilters, AddQuestionModal
│   │   │   └── resume/               # ResumeUploadZone (with JD input), ResumeAnalysisResults
│   │   ├── context/                  # AuthContext, ToastContext
│   │   ├── layouts/                  # MainLayout, DashboardLayout
│   │   ├── pages/                    # Home, Login, Register, Dashboard, Preparation, MockInterview,
│   │   │                             # ResumeAnalyzer, AIAssistant, Analytics
│   │   ├── routes/                   # AppRoutes, ProtectedRoute, PublicOnlyRoute
│   │   └── services/                 # Axios API modules
│   └── package.json
│
├── backend/                          # Node.js + Express + MongoDB + RAG Backend
│   ├── src/
│   │   ├── config/                   # env.js, db.js (MongoDB Atlas connection & health)
│   │   ├── controllers/              # auth, question, bookmark, interview, resume, analytics, ai
│   │   ├── data/                     # Curated interview knowledgeBase.js for RAG
│   │   ├── middleware/               # authMiddleware.js (JWT verification)
│   │   ├── models/                   # User, Question, Interview, Answer, Bookmark,
│   │   │                             # ResumeAnalysis, KnowledgeChunk
│   │   ├── routes/                   # Express routers mounted under /api/*
│   │   ├── scripts/                  # seed.js (seeds questions & indexes RAG chunks)
│   │   ├── services/                 # ragService.js, aiService.js
│   │   ├── utils/                    # serialize.js
│   │   ├── app.js                    # Express app setup, CORS, error handling
│   │   └── server.js                 # Server entry point
│   ├── tests/                        # Automated tests (node --test)
│   └── package.json
│
├── .env.example                      # Environment variables template
├── start_backend.bat                 # Windows 1-click backend launcher
├── seed_questions.bat                # Windows 1-click MongoDB + RAG seeder
└── README.md
```

---

## 4. Key Features

- **Authentication**: Registration and login with `bcryptjs` password hashing, JWT tokens, and protected frontend/backend routes.
- **Dynamic Dashboard**: Real-time metrics aggregated from MongoDB (`total_questions_attempted`, `completed_interviews`, `average_score`, strong/weak topics, and recommended topics).
- **Interview Preparation Library**: Technical & HR question bank filterable by category, topic, difficulty, search keyword, and bookmarks; supports adding custom questions (automatically indexed into RAG).
- **AI Mock Interview Studio**: Configure target role, experience level, category, difficulty, and question count (3–10). Progresses one question at a time with instant AI evaluation (`/10` score, strengths, missing concepts, sample answer) and generates a final report.
- **AI Resume Analyzer + Job Description Matching**: Upload a PDF resume and optionally paste a **Job Description** to extract technical competencies, view JD alignment & matched requirements, uncover skill gaps, and index resume chunks into MongoDB for RAG.
- **AI Interview Coach (RAG Studio)**: Multi-mode conversational assistant (*Balanced Coach*, *Technical Deep-Dive*, *HR & STAR Method*, *Resume-Grounded*) displaying live MongoDB RAG chunk counts and retrieved source citations per response.
- **Performance Analytics**: Chronological score progression SVG chart, topic mastery breakdowns (*Mastered*, *Proficient*, *Developing*, *Needs Focus*), and searchable interview session history.

---

## 5. Setup & Running Locally

### Prerequisites
- **Node.js 18+** (tested on Node v24) & **npm**
- **MongoDB Atlas** cluster (or local MongoDB server)
- **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/))

### Step 1: Configure `.env`
Copy `.env.example` to `.env` in the root (and/or `backend/.env`) and set your credentials:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/intervexa?retryWrites=true&w=majority
DB_NAME=intervexa
JWT_SECRET_KEY=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
FRONTEND_URL=http://localhost:5173
```

### Step 2: Backend Setup & Seeding
```bash
cd backend
npm install

# Seed initial practice questions & index RAG knowledge chunks into MongoDB Atlas
npm run seed

# Start the Express server (http://127.0.0.1:5000)
npm start
```

### Step 3: Frontend Setup
```bash
cd frontend
npm install

# Start Vite dev server (http://localhost:5173)
npm run dev
```

### Step 4: Run Tests & Production Build
```bash
# Backend tests (node --test)
cd backend
npm test

# Frontend production build
cd frontend
npm run build
```

---

## 6. Security & Reliability

- Passwords hashed with `bcryptjs`; stateless JWT Bearer tokens verified by `tokenRequired` middleware.
- Strict user-level data isolation across interviews, answers, bookmarks, resume analyses, and RAG resume chunks (`user_id`).
- PDF uploads validated for `.pdf` extension, `%PDF-` magic header, and 5 MB max size.
- Live Gemini LLM calls only (no fake AI responses); returns clear `503` errors if the AI service is unavailable.
#   I n t e r v e x a  
 