# Trip AI — Multi-Agent AI Travel Planning Platform

Trip AI is a production-oriented full-stack travel planning platform powered by **5 collaborating LangGraph AI agents** (Research, Itinerary, Budget, Map, and Image), **Google Gemini 2.5 Flash**, **Firebase Google Authentication**, **PostgreSQL + Prisma ORM**, **Redis**, and **Razorpay** payments.

## Project Structure

```text
trip-ai/
├── client/                # React + TypeScript + Vite + Tailwind + Radix UI + Recharts + Leaflet
├── server/                # Express + TypeScript + Prisma + LangGraph + Firebase Admin + Razorpay
├── docker-compose.yml     # Local PostgreSQL, Redis, backend & frontend stack
├── IMPLEMENTATION_PLAN.md
├── ARCHITECTURE.md
├── DATABASE_SCHEMA.md
└── API_DOCUMENTATION.md
```

## Key Features
- **5-Agent LangGraph Workflow**: Research Agent, Itinerary Agent, Budget Agent, Map Agent, and Image Agent with typed shared state, retries, timeouts, and execution logging (`AgentExecution`).
- **Google Authentication & RBAC**: Firebase ID token verification on the backend with HMAC-signed HTTP-only session cookies and `USER` / `ADMIN` roles.
- **Trip Coins Wallet & Razorpay**: 150 free coins on first signup (strictly once), 50 coins per AI trip generation, atomic idempotent deductions, automatic refund on core failure, Razorpay checkout + signature & webhook verification.
- **Interactive Trip Results**: Overview, Day-wise Itinerary, Budget Charts (Recharts), Interactive Map (Leaflet + Google Maps links), Travel Guides, and WhatsApp public sharing (no private user data exposed).
- **Admin Dashboard**: Real database aggregations, monthly analytics charts, Travel Package CRUD, User directory, Trip log, and Payment management.

## Environment Setup

1. Copy env templates:
   - `server/.env.example` → `server/.env`
   - `client/.env.example` → `client/.env`
2. Required credentials:
   - `DATABASE_URL` (Neon PostgreSQL or local Docker PostgreSQL)
   - `SESSION_SECRET` (random 32+ char secret)
   - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
   - `VITE_FIREBASE_*` (Web SDK config)
   - `GEMINI_API_KEY` (Google AI Studio)
   - `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `VITE_RAZORPAY_KEY_ID`
   - Optional: `REDIS_URL`, `UNSPLASH_ACCESS_KEY` or `PEXELS_API_KEY`

## Local Development

```bash
# Backend
cd server
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run dev

# Frontend
cd client
npm install
npm run dev
```

## Docker Development

```bash
docker compose up --build
```

## Automated Tests

```bash
cd server
npm test
```

## Promoting an Admin User

Admin privileges cannot be set from the client. Promote a user securely in PostgreSQL:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```
