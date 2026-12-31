# Trip AI — Multi-Agent AI Travel Planner

<p align="center">
  <a href="https://trip-ai-planner.vercel.app">
    <img src="https://img.shields.io/badge/LIVE_SITE-trip--ai--planner.vercel.app-0E4D52?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Site" />
  </a>
</p>

<p align="center">
  <a href="https://trip-ai-planner.vercel.app"><strong>Live Demo »</strong></a>
  ·
  <a href="https://github.com/sukhilaal/Ai-trip-planner/blob/main/ARCHITECTURE.md">Architecture</a>
  ·
  <a href="https://github.com/sukhilaal/Ai-trip-planner/blob/main/API_DOCUMENTATION.md">API Docs</a>
  ·
  <a href="https://github.com/sukhilaal/Ai-trip-planner/blob/main/DATABASE_SCHEMA.md">Database Schema</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Three.js-WebGL-000000?style=flat-square&logo=three.js&logoColor=white" alt="Three.js" />
  <img src="https://img.shields.io/badge/Framer_Motion-Animations-0055FF?style=flat-square&logo=framer&logoColor=white" alt="Framer Motion" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js Express" />
  <img src="https://img.shields.io/badge/Prisma-5-2D3748?style=flat-square&logo=prisma&logoColor=white" alt="Prisma" />
  <img src="https://img.shields.io/badge/Neon-PostgreSQL-00E599?style=flat-square&logo=postgresql&logoColor=black" alt="Neon PostgreSQL" />
  <img src="https://img.shields.io/badge/LangGraph-Multi--Agent-0E4D52?style=flat-square" alt="LangGraph" />
  <img src="https://img.shields.io/badge/Gemini-3.5_Flash--Lite-4285F4?style=flat-square&logo=google&logoColor=white" alt="Gemini" />
  <img src="https://img.shields.io/badge/Firebase-Auth-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase Auth" />
  <img src="https://img.shields.io/badge/Razorpay-Test_Mode-0C2451?style=flat-square&logo=razorpay&logoColor=white" alt="Razorpay" />
  <img src="https://img.shields.io/badge/Unsplash-API-000000?style=flat-square&logo=unsplash&logoColor=white" alt="Unsplash" />
  <img src="https://img.shields.io/badge/Leaflet-Maps-199900?style=flat-square&logo=leaflet&logoColor=white" alt="Leaflet" />
  <img src="https://img.shields.io/badge/Recharts-Analytics-22B5BF?style=flat-square" alt="Recharts" />
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Vercel-Full--Stack-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

## Live Website
- **Production App (Frontend + API):** [https://trip-ai-planner.vercel.app](https://trip-ai-planner.vercel.app)
- **Backend Health Check:** [https://trip-ai-planner.vercel.app/health](https://trip-ai-planner.vercel.app/health)

---

## Overview

**Trip AI** is a full-stack, multi-agent AI travel planning platform. Enter your departure city, destination, dates, travelers, interests, and budget — **five collaborating LangGraph agents** research the destination, design a balanced day-wise itinerary, analyze costs, plot interactive map markers, and fetch real destination photography.

### Key Features
- **5-Agent LangGraph Pipeline:** `ResearchAgent` → `ItineraryAgent` → `BudgetAgent` → `MapAgent` → `ImageAgent` with typed shared state, retries, timeouts, partial-result preservation, and `AgentExecution` telemetry stored in PostgreSQL.
- **Google Auth & RBAC:** Firebase ID token verification on the backend, HMAC-signed HTTP-only session cookies, and `USER` / `ADMIN` roles.
- **Trip Coins & Razorpay Payments:** 150 free coins on first signup (strictly once), 50 coins per trip generation, atomic idempotent deductions, automatic refunds on core failures, Razorpay Test Mode checkout with HMAC signature & webhook verification, and an immutable wallet ledger.
- **Interactive Trip Experience:** Overview, Day-wise Itinerary, Recharts budget analytics, Leaflet interactive map with Google Maps links, Travel Guide Packages, and public WhatsApp sharing (never exposes private user data).
- **Admin Dashboard:** Real PostgreSQL aggregations, monthly revenue & trip charts, travel package CRUD, user directory, trip log, and payment log.
- **Custom Travel UI:** Deep Ocean Teal (`#0E4D52`) + Golden Amber (`#F5A623`) + Fresh Lime (`#78C81E`) palette, freehand display typography (`Caveat Brush` / `Architects Daughter`), 3D revolving globe logo with orbiting plane, Three.js SDF-rounded WebGL destination images, frosted blur-glass cards, and red-beam hover buttons.

---

## Project Structure

```text
trip-ai/
├── api/index.js                  # Vercel serverless entry for the Express backend
├── client/                       # React + TypeScript + Vite + Tailwind + Three.js + Framer Motion
├── server/                       # Express + TypeScript + Prisma + LangGraph + Firebase Admin + Razorpay
├── .agents/skills/               # Persistent Trip AI design system skill
├── docker-compose.yml            # Local PostgreSQL, Redis, backend & frontend stack
├── vercel.json                   # Unified full-stack Vercel build & rewrite config
├── IMPLEMENTATION_PLAN.md
├── ARCHITECTURE.md
├── DATABASE_SCHEMA.md
└── API_DOCUMENTATION.md
```

---

## Verification & LLM Evaluation

### Automated Engineering Checks (Verified)
| Check | Result | Notes |
| --- | :---: | --- |
| Backend TypeScript Build (`tsc`) | **PASS** | 0 errors |
| Backend Test Suite (`vitest run`) | **5 / 5 PASS** | Health, 404, auth guard, Zod validation, Razorpay HMAC signature |
| Frontend Build (`tsc && vite build`) | **PASS** | 0 errors |
| Live Neon DB Integration | **PASS** | `/api/coin-packages` (3 seeded) & `/api/packages` (4 seeded) |
| Live Firebase Admin Verification | **PASS** | `/api/auth/google` rejects invalid tokens with `401` |

### LLM Multi-Agent Evaluation Rubric
> Formal automated LLM-as-a-judge eval runs have **not** been executed yet. Below is the benchmark suite defined for measuring trip quality across destinations once an eval harness is run.

| Dimension | Metric | Target | Measured Score |
| --- | --- | :---: | :---: |
| Structured Output Validity | % of runs passing strict Zod schema validation | ≥ 95% | _Pending eval run_ |
| Day Count Accuracy | Exact match between requested days & generated days | 100% | _Pending eval run_ |
| Budget Arithmetic Consistency | `sum(categories) == estimatedTotalExpense` & accurate per-person math | 100% | _Pending eval run_ |
| Geographic Coordinate Coverage | % of itinerary stops geocoded with valid lat/lon | ≥ 75% | _Pending eval run_ |
| End-to-End Latency | Median full 5-agent workflow time | ≤ 45s | _Pending eval run_ |
| Partial-Result Resilience | Successful itinerary retained when optional agents fail | 100% | _Pending eval run_ |

---

## Local Development

```bash
# 1. Backend
cd server
cp .env.example .env
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed
npm run dev

# 2. Frontend
cd client
cp .env.example .env
npm install
npm run dev
```

### Environment Variables
- **Server (`server/.env`):** `DATABASE_URL`, `SESSION_SECRET`, `FRONTEND_URL`, `GEMINI_API_KEY`, `GEMINI_MODEL` (`gemini-3.5-flash-lite`), `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, optional `UNSPLASH_ACCESS_KEY` / `PEXELS_API_KEY`, optional `REDIS_URL`.
- **Client (`client/.env`):** `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_RAZORPAY_KEY_ID`.

### Docker Development

```bash
docker compose up --build
```

### Promoting an Admin User

Admin privileges cannot be set from the client. Promote a user securely in PostgreSQL:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

---

## License
MIT
