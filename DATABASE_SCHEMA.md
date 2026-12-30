# Trip AI — Database Schema

Managed with **Prisma ORM** on **PostgreSQL** (Neon cloud or local Docker PostgreSQL).

## Models

| Model | Purpose | Key Constraints / Indexes |
| --- | --- | --- |
| `User` | Authenticated platform users & RBAC role | `firebaseUid` unique, `email` unique, `coinBalance` int default `0` |
| `CoinPackage` | Configurable coin bundles for purchase | `isActive, sortOrder` index |
| `Trip` | User travel requests & structured AI output (`tripData` JSON) | `shareToken` unique, `idempotencyKey` unique, `(userId, createdAt)` index |
| `AgentExecution` | Per-agent execution telemetry for every trip | `tripId` FK cascade, `(agentName, status)` index |
| `Transaction` | Payment & high-level financial transactions | `razorpayOrderId` unique, `razorpayPaymentId` unique, `idempotencyKey` unique |
| `WalletTransaction` | Immutable coin ledger with `balanceAfter` snapshot | `(userId, createdAt)` index |
| `PaymentWebhookEvent` | Deduplication store for Razorpay webhooks | `eventId` unique |
| `TravelPackage` | Curated travel guide packages managed by admins | `destination` index, `isActive` index |

## Enums
- `Role`: `USER`, `ADMIN`
- `TripStatus`: `PENDING`, `GENERATING`, `COMPLETED`, `PARTIAL`, `FAILED`
- `TransactionType`: `CREDIT_PURCHASE`, `TRIP_GENERATION`, `TRIP_REFUND`, `BONUS`
- `TransactionStatus`: `PENDING`, `SUCCESS`, `FAILED`
- `AgentStatus`: `SUCCESS`, `FAILED`, `SKIPPED`

## Consistency Rules
1. Initial `150` coin signup bonus is granted inside a single `prisma.$transaction` only when creating a brand-new `User` row.
2. Every balance modification writes a matching `WalletTransaction` entry with `balanceAfter`.
3. Deleting a `User` cascades to `Trip`, `Transaction`, and `WalletTransaction`.
4. Deleting a `Trip` cascades to `AgentExecution`.
