# Trip AI — System Architecture

```mermaid
flowchart LR
  User["User / Admin Browser"] --> Client["React + Vite + TypeScript (client/)"]
  Client -->|"REST API + HTTP-only Cookie"| Server["Express + TypeScript (server/)"]
  Client -->|"Google Sign-In"| FirebaseClient["Firebase Auth (Web SDK)"]
  Client -->|"Checkout Modal"| RazorpayUI["Razorpay Checkout"]

  Server --> AuthMW["Auth & RBAC Middleware"]
  AuthMW --> FirebaseAdmin["Firebase Admin SDK"]
  Server --> Redis["Redis (Cache & Rate Limit)"]
  Server --> Prisma["Prisma ORM"]
  Prisma --> Postgres["PostgreSQL / Neon"]
  Server --> LangGraph["LangGraph 5-Agent Workflow"]
  LangGraph --> Gemini["Google Gemini 2.5 Flash"]
  LangGraph --> Maps["OpenStreetMap Nominatim"]
  LangGraph --> Images["Unsplash / Pexels API"]
  Server --> RazorpayAPI["Razorpay Orders & Webhooks"]
```

## Multi-Agent LangGraph Workflow

```mermaid
flowchart TD
  START["START"] --> Research["Agent 1: Research Agent"]
  Research --> Itinerary["Agent 2: Itinerary Agent"]
  Itinerary --> Budget["Agent 3: Budget Agent"]
  Budget --> Map["Agent 4: Map Agent"]
  Map --> Image["Agent 5: Image Agent"]
  Image --> Validate["Validate Final Trip"]
  Validate --> END["END"]
```

### Resilience & Partial Results
- Each agent node wraps execution in timing + error logging (`AgentExecution`).
- Critical agents (`Research`, `Itinerary`): retry once on transient LLM failure; if they fail completely, the trip is marked `FAILED` and the 50 coins are refunded via a ledger transaction.
- Non-critical agents (`Budget`, `Map`, `Image`): failures are recorded, previous successful state is preserved, and the trip is saved with status `PARTIAL` so users never lose usable results.

## Security Architecture
- **Authentication**: Firebase ID tokens verified server-side; backend issues HMAC-SHA256 signed `HttpOnly`, `SameSite`, `Secure` (in production) cookies.
- **Authorization**: Every private route checks ownership (`trip.userId === req.user.id`); `/api/admin/*` strictly checks `req.user.role === 'ADMIN'` from the database.
- **Billing & Idempotency**: Trip generation uses an `idempotencyKey` and atomic Prisma `$transaction` to prevent double coin deductions. Payments verify Razorpay HMAC signatures and deduplicate webhooks using `PaymentWebhookEvent.eventId`.
- **Secrets**: Only `VITE_*` public variables exist in `client/`. All API keys, DB URLs, Firebase private keys, and Razorpay secrets stay exclusively in `server/`.
