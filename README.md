# Ledgr API

A domain-driven REST API for financial tracking and analytics. Built with Node.js, Express 5, Prisma 7, and PostgreSQL. Implements JWT-based authentication, granular role-based access control, audit trail logging, and aggregated analytics endpoints.

## Architecture

```
src/
├── config/
│   ├── prisma.js          — Prisma client with pg adapter
│   └── openapi.js         — Swagger / OpenAPI spec
├── middleware/
│   ├── verifySession.js   — JWT session validation
│   ├── permit.js          — Role-based access gate
│   ├── trackMutation.js   — Audit trail recorder
│   └── handleErrors.js    — Centralised error boundary
├── domains/
│   ├── identity/          — Signup, signin, profile
│   ├── accounts/          — User account management
│   ├── transactions/      — Ledger entry CRUD
│   └── analytics/         — Financial insights and stats
├── helpers/
│   └── envelope.js        — Unified response formatter
├── app.js                 — Express app configuration
└── server.js              — Entry point
```

Each domain follows a consistent four-file pattern:

| File | Purpose |
|---|---|
| `*.routes.js` | HTTP routing and Swagger annotations |
| `*.handler.js` | Request/response handling |
| `*.provider.js` | Business logic and data access |
| `*.rules.js` | Input validation (Zod schemas) |

## Stack

| Concern | Choice |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express 5 |
| Database | PostgreSQL 16 (via Docker) |
| ORM | Prisma 7 with `@prisma/adapter-pg` |
| Authentication | JWT (`jsonwebtoken` + `bcryptjs`) |
| Validation | Zod |
| Throttling | `express-rate-limit` |
| Documentation | Swagger UI / OpenAPI 3.0 |
| Module System | ES Modules (`"type": "module"`) |

## Quick Start

**Prerequisites:** Node.js 18+, Docker Desktop

```bash
# 1. Clone and install
git clone <repo-url>
cd finance-backend
npm install

# 2. Configure environment
cp .env.example .env
# → fill in DATABASE_URL, JWT_SECRET, etc.

# 3. Start PostgreSQL
docker-compose up -d

# 4. Run migrations and generate client
npx prisma migrate dev --name init
npx prisma generate

# 5. Launch
npm run dev
```

API docs available at `http://localhost:4000/v1/docs`

## Environment Variables

| Key | Example | Purpose |
|---|---|---|
| `DATABASE_URL` | `postgresql://postgres:postgres@localhost:5432/ledgr_db` | Database connection |
| `JWT_SECRET` | `change_this_to_a_long_random_string` | Token signing key |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `PORT` | `4000` | Server port |
| `ALLOWED_ORIGIN` | `http://localhost:3000` | CORS origin |

## Endpoints

### Identity

| Method | Path | Auth | Purpose |
|---|---|---|---|
| `POST` | `/v1/identity/signup` | — | Register |
| `POST` | `/v1/identity/signin` | — | Authenticate |
| `GET` | `/v1/identity/whoami` | Any | Current profile |

### Accounts (Admin)

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/v1/accounts` | List with pagination |
| `GET` | `/v1/accounts/:id` | Single account |
| `PATCH` | `/v1/accounts/:id` | Update fields |
| `PATCH` | `/v1/accounts/:id/flip-status` | Activate / suspend |
| `DELETE` | `/v1/accounts/:id` | Remove |

### Transactions

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/v1/transactions` | Admin | Create entry |
| `GET` | `/v1/transactions` | All | Query with filters |
| `GET` | `/v1/transactions/:id` | All | Single entry |
| `PATCH` | `/v1/transactions/:id` | Admin | Modify entry |
| `DELETE` | `/v1/transactions/:id` | Admin | Soft-archive |

**Query parameters:** `type`, `category`, `startDate`, `endDate`, `search`, `page`, `limit`

### Analytics

| Method | Path | Access | Purpose |
|---|---|---|---|
| `GET` | `/v1/analytics/snapshot` | All | Income, expenses, net, recent |
| `GET` | `/v1/analytics/categories` | Admin, Analyst | Category breakdown |
| `GET` | `/v1/analytics/trends` | Admin, Analyst | Monthly trend lines |
| `GET` | `/v1/analytics/platform` | Admin | User stats + audit trail |

## Access Control Matrix

| Capability | Viewer | Analyst | Admin |
|---|---|---|---|
| View own ledger entries | ✅ | ✅ | ✅ |
| View all ledger entries | — | ✅ | ✅ |
| Search and filter entries | ✅ | ✅ | ✅ |
| Category + trend insights | — | ✅ | ✅ |
| Create entries | — | — | ✅ |
| Modify entries | — | — | ✅ |
| Archive entries | — | — | ✅ |
| Manage user accounts | — | — | ✅ |
| View audit trail | — | — | ✅ |

## Response Envelope

Every response follows a consistent shape:

```json
// Success
{ "ok": true, "msg": "...", "payload": { ... } }

// Error
{ "ok": false, "err": "...", "issues": [] }
```

## Rate Limiting

| Scope | Window | Max |
|---|---|---|
| Global (all routes) | 15 min | 100 |
| Identity (signin/signup) | 15 min | 10 |

## Design Rationale

**Soft archival** — Ledger entries are never physically deleted. A `deletedAt` timestamp is set to preserve compliance traceability.

**Mutation trail** — Every create, update, and delete operation is recorded with the actor, target entity, and a JSON diff of what changed.

**Domain-driven structure** — Each domain encapsulates its routes, handlers, providers, and validation rules. Cross-cutting concerns (auth, permissions, error handling) live in middleware.

**Role-scoped data** — Analytics and transaction queries automatically scope data based on the caller's role. Viewers see only their own data; analysts and admins see everything.

**Centralised error boundary** — All errors (Zod, Prisma, app-level) are caught and normalised into the same envelope, making client-side handling predictable.

**Keyword search** — Runs across `category` and `notes` fields using case-insensitive contains. Combinable with type, date range, and pagination filters.

## Assumptions

- Docker is used for PostgreSQL to keep the setup reproducible
- Prisma 7 with `prisma.config.ts` and the `@prisma/adapter-pg` driver adapter
- JWT tokens expire in 7 days; refresh token rotation was omitted for scope
- Ledger entries use soft archival; user accounts use hard deletion
- Monthly trend aggregation is computed in application code for readability and portability
- Keyword search targets descriptive text fields only (category, notes)

## Scripts

```bash
npm run dev          # Development with hot reload
npm run start        # Production
npm run db:migrate   # Prisma migrations
npm run db:generate  # Regenerate Prisma client
npm run db:studio    # Prisma GUI
```