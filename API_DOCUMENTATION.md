# Trip AI — API Documentation

Base URL: `/api` (Health check: `GET /health`)

All private endpoints require a valid HTTP-only `session` cookie (issued by `POST /api/auth/google`). Admin endpoints additionally require `role === "ADMIN"`.

## Authentication
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/google` | Public | Verify Firebase ID token, create user (+150 coins once), set session cookie |
| `POST` | `/api/auth/logout` | Public | Clear session cookie |
| `GET` | `/api/auth/me` | User | Get current authenticated user profile |
| `PATCH` | `/api/auth/profile` | User | Update user display name |

## Trips
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/trips/generate` | User | Deduct 50 coins atomically, run 5-agent LangGraph workflow, save trip |
| `GET` | `/api/trips` | User | Paginated trip history (`page`, `limit`, `search`, `status`, `sort`) |
| `GET` | `/api/trips/:id` | Owner | Get trip details & agent execution logs |
| `DELETE` | `/api/trips/:id` | Owner | Delete a trip |
| `POST` | `/api/trips/:id/share` | Owner | Generate/toggle public share token & WhatsApp summary link |
| `GET` | `/api/trips/shared/:token` | Public | Read-only shared trip view (no private user data) |

## Wallet
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/wallet` | User | Current coin balance & summary totals |
| `GET` | `/api/wallet/transactions` | User | Paginated coin ledger (`page`, `limit`, `type`) |

## Payments & Coin Packages
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/coin-packages` | Public | List active coin packages |
| `POST` | `/api/payments/create-order` | User | Create Razorpay order & pending transaction |
| `POST` | `/api/payments/verify` | User | Verify HMAC signature, confirm payment, credit wallet atomically |
| `POST` | `/api/payments/webhook` | Razorpay | Webhook endpoint with raw-body signature verification & idempotency |

## Travel Guide Packages
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/packages` | Public | List active packages (`search`, `destination`) |
| `GET` | `/api/packages/:id` | Public | Get package details |

## Admin
| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/dashboard` | Admin | Real DB aggregations & monthly analytics |
| `GET` | `/api/admin/users` | Admin | Paginated user directory with search |
| `GET` | `/api/admin/trips` | Admin | Paginated trip log with status filter |
| `GET` | `/api/admin/payments` | Admin | Paginated payment & transaction log |
| `GET` | `/api/admin/packages` | Admin | List all packages (including inactive) |
| `POST` | `/api/admin/packages` | Admin | Create travel package |
| `PUT` | `/api/admin/packages/:id` | Admin | Update travel package |
| `DELETE` | `/api/admin/packages/:id` | Admin | Delete travel package |
| `PATCH` | `/api/admin/packages/:id/status` | Admin | Toggle package active status |
