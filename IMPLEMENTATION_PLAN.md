# Trip AI — Implementation Plan

## Phase 1: Project Analysis & Architecture
- Audited existing Claude Code scaffold (`client/` and `server/`).
- Removed stray nested `trip-ai/trip-ai/` directory.
- Established clean modular separation across frontend (`client/`), backend (`server/`), and shared documentation.

## Phase 2: Backend Foundation
- Upgrade Prisma schema with `CoinPackage`, `AgentExecution`, `PaymentWebhookEvent`, indexes, and cascade rules.
- Add idempotent database seed (`prisma/seed.ts`) for coin packages and travel guide packages.
- Add environment configuration (`src/config/env.ts`), Prisma singleton (`src/lib/prisma.ts`), and Redis client with graceful fallback (`src/lib/redis.ts`).
- Centralize error handling (`src/middleware/error.middleware.ts`), Zod request validation, and health check endpoint.

## Phase 3: Authentication & RBAC
- Fix Firebase Admin SDK initialization (`src/utils/firebase.util.ts`) to support environment credentials safely without crashing at import time.
- Implement HMAC-signed HTTP-only session cookies (`session`).
- Implement `POST /api/auth/google` (transaction-safe user creation + 150 coin signup bonus issued strictly once), `POST /api/auth/logout`, `GET /api/auth/me`, and `PATCH /api/auth/profile`.
- Implement `requireAuth` and `requireAdmin` middleware.

## Phase 4: Multi-Agent AI Trip Planning System (LangGraph)
- Build typed shared graph state (`src/agents/state.ts`) and workflow (`src/agents/tripPlanner.graph.ts`):
  1. `ResearchAgent` — destination overview, attractions, local experiences, food, tips, seasonal notes.
  2. `ItineraryAgent` — structured day-wise morning/afternoon/evening itinerary with durations, costs, coordinates.
  3. `BudgetAgent` — categorized cost breakdown, per-person cost, daily totals, over-budget detection & savings tips.
  4. `MapAgent` — validated location coordinates (Nominatim/OpenStreetMap fallback) and Google Maps navigation links.
  5. `ImageAgent` — real destination imagery via Unsplash/Pexels API (never fabricates fake URLs).
  6. `ValidateFinalTrip` — final schema validation and partial-result preservation.
- Persist every agent's execution timing, status, and errors in `AgentExecution`.

## Phase 5: Wallet & Razorpay Payments
- Implement `GET /api/wallet` and `GET /api/wallet/transactions` with pagination.
- Implement `GET /api/coin-packages`, `POST /api/payments/create-order`, `POST /api/payments/verify`, and `POST /api/payments/webhook`.
- Enforce HMAC-SHA256 signature verification, webhook idempotency (`PaymentWebhookEvent`), and transaction-safe wallet crediting.

## Phase 6: Frontend Application
- Configure Vite, Tailwind CSS, PostCSS, and TypeScript properly.
- Build modern travel-tech UI with shadcn/ui-style Radix primitives and custom design system.
- Implement all 18 required pages: Landing, Login, User Dashboard, Plan a Trip, Generation Progress, Trip Details (Overview/Itinerary/Budget/Map/Travel Guide/Share), My Trips, Buy Coins, Transaction History, Travel Guides, Package Details, Profile, Admin Dashboard, Admin Packages, Admin Users, Admin Trips, Admin Payments, and 404.
- Add public share view (`/shared/:shareToken`) that never exposes private user info.

## Phase 7: Admin Dashboard
- Real PostgreSQL aggregations for users, trips, revenue, packages, coins purchased/consumed, monthly trends, and recent payments.
- Full Travel Package CRUD with active/inactive toggle and confirmation dialogs.
- Paginated & searchable User, Trip, and Payment management tables.

## Phase 8: Security & Optimization
- Helmet headers, strict CORS with credentials, rate limiting (Redis-backed with in-memory fallback), raw body capture for Razorpay webhook, request size limits, input sanitization, and strict ownership checks.

## Phase 9: Docker & Deployment
- Multi-stage Dockerfiles for `client` and `server`.
- `docker-compose.yml` with PostgreSQL, Redis, backend, and frontend + health checks.
- Vercel deployment configuration (`client/vercel.json`) and GitHub repository setup.

## Phase 10: Testing & Verification
- Backend automated tests with Vitest & Supertest covering validation, auth/RBAC, wallet/idempotency, payments signature verification, and trip schema logic.
- Full TypeScript checks and production builds for both `server` and `client`.
