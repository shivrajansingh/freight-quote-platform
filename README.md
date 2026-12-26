# Freight Quote Platform

A full-stack freight quoting platform that connects **shippers** with **freight forwarders**. Shippers post shipment requests with route, cargo and date details, forwarders respond with priced quotes, and shippers accept or decline offers. Accepting a quote books the shipment and opens a tracking timeline that the assigned forwarder keeps up to date. Administrators manage user accounts and monitor platform activity.

The frontend also ships with a built-in **demo mode** (an in-browser mock of the REST API with example data), so the app can be deployed as a static site and explored without any backend or database.

---

## Features

### Shipper
- Register and sign in with role-based access (JWT).
- Create shipment requests (origin, destination, preferred date, cargo type, weight, volume).
- Dashboard with live counts of active requests, quotes received and booked shipments.
- Compare received quotes (price, currency, transit time, validity) with forwarder details.
- Accept or decline quotes; accepting books the shipment, declines competing quotes and creates tracking.
- Cancel open or quoted requests (open quotes are declined automatically).
- Follow the shipment tracking timeline.

### Freight Forwarder
- Dashboard with new requests, requests under quote review and latest activity.
- Browse requests that are open for quoting.
- Submit one open quote per request (price, currency, transit time, valid-until date).
- View own quotes and their status (open, accepted, declined, expired).
- Post tracking updates for shipments assigned to them; the shipment's current status follows the latest update.

### Administrator
- User management table with role/status filters.
- Activate, approve, suspend or re-activate accounts (cannot deactivate own account).
- Platform stats: total users, active users, pending approvals, booked shipments.
- Read access to all requests, quotes and tracking histories.

### Demo mode
- In-browser mock of every API endpoint used by the UI, backed by `localStorage`.
- Preloaded example users, requests, quotes, a booked shipment and tracking history.
- One-click demo sign-in for each role on the login page.
- No secrets, database or backend required.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, Axios, lucide-react, date-fns |
| Backend | NestJS 11, Prisma 6, PostgreSQL 16, Passport JWT, class-validator / class-transformer, bcryptjs |
| Tooling | ESLint 9 (typescript-eslint), Prettier, Jest, supertest |

---

## Repository structure

```text
freight-quote-platform/
├── backend/                     # NestJS REST API
│   ├── prisma/
│   │   ├── schema.prisma        # User, ShipmentRequest, Quote, Shipment, TrackingUpdate
│   │   ├── migrations/          # SQL migrations
│   │   └── seed.js              # Example data seed
│   ├── src/
│   │   ├── auth/                # Register/login, JWT strategy and guard
│   │   ├── users/               # Profile and admin user management
│   │   ├── shipments/           # Shipment requests
│   │   ├── quotes/              # Quotes and accept/decline workflow
│   │   ├── tracking/            # Tracking updates
│   │   ├── prisma/              # Prisma module/service
│   │   ├── app.module.ts
│   │   └── main.ts              # Validation pipe, CORS, bootstrap
│   ├── test/                    # e2e smoke tests (no database required)
│   ├── .env.example
│   └── package.json
├── frontend/                    # React single-page app
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── components/          # Layout, dashboard, quotes, tracking, UI primitives
│   │   ├── context/             # AuthProvider
│   │   ├── pages/               # Auth, dashboards, shipments
│   │   ├── services/
│   │   │   ├── api.ts           # Axios client and typed service helpers
│   │   │   └── mockBackend.ts   # Demo-mode adapter and example data
│   │   ├── types.ts
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
├── scripts/verify-flow.js       # End-to-end API flow check (Node 18+ fetch)
├── docker-compose.yml           # PostgreSQL 16 for local development
├── .env.example                 # Docker Compose variables
├── vercel.json                  # Vercel build settings for the frontend
├── package.json                 # Convenience scripts for the whole repo
└── LICENSE
```

---

## Prerequisites

- **Node.js 20 or newer** and npm 10 or newer (verified with Node 26 and npm 11).
- **PostgreSQL 16** for the full-stack setup — either Docker (`docker compose up -d`) or a local/remote PostgreSQL server.
- Optional: a **Vercel** account for deploying the frontend.

---

## Quick start

### Option A — Demo mode (frontend only, no backend)

```bash
cd frontend
npm install
VITE_DEMO_MODE=true npm run dev      # Windows PowerShell: $env:VITE_DEMO_MODE="true"; npm run dev
```

Open <http://localhost:5173> and pick a demo account on the login page.

A production build behaves the same way when no API URL is configured:

```bash
cd frontend
npm run build     # demo mode is enabled automatically when VITE_API_URL is not set in a production build
npm run preview
```

Demo accounts (password for all: `demo1234`):

| Role | Email | Name | Company |
|---|---|---|---|
| Shipper | `alex@example.com` | Alex Morgan | Blue Harbor Imports |
| Forwarder | `jordan@example.com` | Jordan Lee | Summit Freight Lines |
| Admin | `admin@example.com` | Casey Rivera | Freight Quote Platform |

Demo data lives in the browser's `localStorage` (key `freight-quote-platform-demo-db-v1`). Use **Reset demo data** on the login page to restore the initial example data.

### Option B — Full stack (NestJS + PostgreSQL + React)

1. **Start PostgreSQL**

   ```bash
   cp .env.example .env        # optional: change the default local credentials
   docker compose up -d
   ```

2. **Set up and start the backend**

   ```bash
   cd backend
   cp .env.example .env
   # edit .env: set a long random JWT_SECRET, e.g. generate one with:
   #   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   npm install                 # postinstall runs `prisma generate`
   npm run db:generate         # only needed if your npm setup blocks install scripts
   npm run db:deploy           # apply migrations
   npm run db:seed             # load example data (resets existing rows)
   npm run start:dev           # API on http://localhost:3000
   ```

3. **Start the frontend** (new terminal)

   ```bash
   cd frontend
   cp .env.example .env.local  # VITE_API_URL=http://localhost:3000, VITE_DEMO_MODE=false
   npm install
   npm run dev                 # app on http://localhost:5173
   ```

4. **Optional: run the API flow check** (new terminal)

   ```bash
   node scripts/verify-flow.js
   ```

   It registers a fresh shipper and forwarder, creates a request, submits a quote, accepts it, posts tracking updates and verifies role restrictions. Override the target with `API_URL=...` if the API is not on `http://localhost:3000`.

> The database seed resets all platform tables and creates the example accounts listed above plus two extra shippers/forwarders (`sam@example.com`, `riley@example.com`) and a pending forwarder (`morgan@example.com`) for the admin approval flow. All seeded passwords are `demo1234` — for local demonstration only.

---

## Environment variables

### Docker Compose (repository root `.env`)

| Variable | Purpose | Example placeholder |
|---|---|---|
| `POSTGRES_USER` | PostgreSQL user created by the container | `postgres` |
| `POSTGRES_PASSWORD` | PostgreSQL password | `postgres` |
| `POSTGRES_DB` | Database name | `freight_quote` |

### Backend (`backend/.env`)

| Variable | Required | Purpose | Example placeholder |
|---|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/freight_quote?schema=public` |
| `JWT_SECRET` | Yes | Secret used to sign JWT access tokens (7-day expiry). The API refuses to start without it. | `replace-with-a-long-random-string` |
| `PORT` | No | API port (default `3000`) | `3000` |
| `CORS_ORIGIN` | No | Comma-separated list of allowed browser origins (default `http://localhost:5173`) | `http://localhost:5173` |

Never commit `backend/.env`. `.env` and `.env.*` files are ignored except `.env.example`.

### Frontend (`frontend/.env.local`, build-time variables)

| Variable | Default | Purpose | Example placeholder |
|---|---|---|---|
| `VITE_API_URL` | `http://localhost:3000` | Base URL of the REST API. When set in a production build, demo mode is off and requests go to this API. | `http://localhost:3000` |
| `VITE_DEMO_MODE` | auto | `true` forces demo mode; `false` forces the real API. When unset, demo mode is enabled only for production builds that have no `VITE_API_URL`. | `false` |

Demo mode precedence: `VITE_DEMO_MODE=true` → demo; `VITE_DEMO_MODE=false` → real API; otherwise demo only when `PROD` and `VITE_API_URL` is empty.

---

## Database schema

Prisma models (PostgreSQL, migrations in `backend/prisma/migrations`):

| Model / table | Key fields |
|---|---|
| `User` / `users` | `id` (uuid), `email` (unique), `passwordHash`, `role` (`SHIPPER`, `FORWARDER`, `ADMIN`), `name`, `companyName`, `status` (`PENDING`, `ACTIVE`, `SUSPENDED`) |
| `ShipmentRequest` / `shipment_requests` | `shipperId`, `origin`, `destination`, `cargoDetails` (JSONB), `preferredDate`, `status` (`OPEN`, `QUOTED`, `BOOKED`, `CANCELLED`) |
| `Quote` / `quotes` | `requestId`, `forwarderId`, `price` (Decimal), `currency`, `transitTime`, `validUntil`, `status` (`OPEN`, `ACCEPTED`, `DECLINED`, `EXPIRED`) |
| `Shipment` / `shipments` | `requestId` (unique), `quoteId` (unique), `shipperId`, `forwarderId`, `currentStatus` |
| `TrackingUpdate` / `tracking_updates` | `shipmentId`, `status`, `location`, `notes`, `timestamp` |

### Example data created by the seed

- **Users:** 1 admin, 2 active shippers, 2 active forwarders, 1 pending forwarder.
- **Requests:**
  - `Singapore → Rotterdam` (Electronics, 5,000 kg, 20 m³) — `OPEN`, no quotes yet.
  - `Busan → Los Angeles` (Furniture, 8,200 kg, 42 m³) — `QUOTED`, two open quotes (USD 4,200 / 18 days and USD 3,900 / 22 days).
  - `Tokyo → Seattle` (Industrial Machinery, 3,000 kg, 12 m³) — `QUOTED`, two open quotes (USD 2,850 / 12 days and USD 2,600 / 15 days) for the shipper to accept or decline.
  - `Hamburg → New York` (Auto Parts, 12,000 kg, 55 m³) — `BOOKED` with an accepted quote (USD 6,100 / 16 days), a declined competing quote and a shipment with three tracking updates (`Shipment Received`, `Departed Origin Port`, `In Transit`).

The frontend demo mode preloads the same fictional companies, routes, requests and quotes.

---

## API reference

Base URL: `http://localhost:3000`. All request/response bodies are JSON. Protected routes expect `Authorization: Bearer <accessToken>`.

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/` | Public | Service name and version |
| `GET` | `/health` | Public | Health check (`{ status: "ok" }`) |
| `POST` | `/auth/register` | Public | Register a `SHIPPER` or `FORWARDER`. Body: `email`, `password` (8–72 chars), `role`, `name`, optional `companyName`. New accounts start as `PENDING` |
| `POST` | `/auth/login` | Public | Returns `{ accessToken, user }`. Suspended accounts are rejected with 401 |
| `GET` | `/users/me` | Authenticated | Current profile (never includes the password hash) |
| `PATCH` | `/users/me` | Authenticated | Update `name` and/or `companyName` |
| `GET` | `/users/admin?role=&status=` | Admin | List/filter all users |
| `PATCH` | `/users/admin/:id/status` | Admin | Set account status to `PENDING`, `ACTIVE` or `SUSPENDED` |
| `POST` | `/shipments/requests` | Shipper | Create request: `origin`, `destination`, `preferredDate` (ISO date), `cargoDetails` (object) |
| `GET` | `/shipments/requests` | Authenticated | Shippers see their own requests; forwarders see requests with status `OPEN` or `QUOTED`; admins see all |
| `GET` | `/shipments/requests/:id` | Owner, quoting/allowed forwarder, admin | Request details with quotes and booked shipment. Forwarders only receive their own quotes |
| `PATCH` | `/shipments/requests/:id/cancel` | Owner shipper | Cancel an `OPEN` or `QUOTED` request; open quotes become `DECLINED` |
| `POST` | `/quotes` | Forwarder | Submit quote: `requestId`, `price` (> 0, max 2 decimals), `currency` (`USD`, `EUR`, `GBP`), optional `transitTime`, `validUntil` (future date). One open quote per forwarder per request |
| `GET` | `/quotes/request/:requestId` | Owner shipper, quoting forwarder, admin | Quotes for a request, including forwarder name and company |
| `PATCH` | `/quotes/:id/status` | Owner shipper | `{ "status": "ACCEPTED" }` books the shipment, marks the request `BOOKED` and declines other open quotes; `{ "status": "DECLINED" }` declines the quote |
| `POST` | `/shipments/:id/tracking` | Assigned forwarder or admin | Add tracking update: `status`, optional `location`, `notes`. Updates the shipment `currentStatus` |
| `GET` | `/shipments/:id/tracking` | Shipment shipper, assigned forwarder, admin | Tracking history, newest first |

`{id}` in tracking routes is the **shipment** id (returned in request details as `shipment.id` or as `shipmentId` when a quote is accepted), not the shipment request id.

### Status reference

- **Request:** `OPEN → QUOTED → BOOKED`; `OPEN|QUOTED → CANCELLED`.
- **Quote:** `OPEN → ACCEPTED | DECLINED | EXPIRED`; accepting one open quote declines the others.
- **User:** `PENDING`, `ACTIVE`, `SUSPENDED`.

---

## Scripts

### Repository root (`package.json`)

| Script | Description |
|---|---|
| `npm run install:all` | Install backend and frontend dependencies |
| `npm run dev:backend` | Start the NestJS API in watch mode |
| `npm run dev:frontend` | Start the Vite dev server |
| `npm run build` | Build backend and frontend |
| `npm run build:backend` / `npm run build:frontend` | Build one side only |
| `npm run lint` | Lint backend and frontend |
| `npm run typecheck` | Type-check the frontend (`tsc --noEmit`) |
| `npm test` | Run backend unit tests |
| `npm run db:generate` / `db:migrate` / `db:deploy` / `db:seed` | Prisma helpers delegated to the backend |
| `npm run verify:flow` | Run the API flow check against a running backend |

### Backend (`backend/package.json`)

| Script | Description |
|---|---|
| `npm run start:dev` | Development server with watch mode |
| `npm run build` / `npm run start:prod` | Compile to `dist/` and run `node dist/main` |
| `npm run lint` / `npm run lint:fix` / `npm run format` | ESLint (with Prettier) and Prettier formatting |
| `npm test` / `npm run test:cov` | Unit tests (Jest) |
| `npm run test:e2e` | HTTP smoke tests for `/` and `/health` with a stubbed Prisma service (no database needed) |
| `npm run db:generate` | Generate the Prisma client |
| `npm run db:migrate` / `npm run db:deploy` | Create/apply migrations |
| `npm run db:seed` | Load example data (resets tables) |

### Frontend (`frontend/package.json`)

| Script | Description |
|---|---|
| `npm run dev` | Vite dev server on <http://localhost:5173> |
| `npm run build` | Production build to `frontend/dist` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | TypeScript check without emitting |
| `npm run lint` | ESLint over TypeScript sources |

---

## Vercel deployment

The repository root contains a `vercel.json` that builds **only the frontend** as a static Vite site. Out of the box it deploys in **demo mode**: no environment variables, secrets or backend are required, and every role can sign in and walk through the full quote-to-tracking workflow.

### Deploy the frontend (demo mode)

1. Push this repository to GitHub and import it in Vercel (root directory: repository root).
2. Vercel reads `vercel.json`:

   | Setting | Value |
   |---|---|
   | Framework preset | Vite |
   | Root directory | `.` (repository root) |
   | Install command | `npm --prefix frontend install --no-audit --no-fund` |
   | Build command | `npm --prefix frontend run build` |
   | Output directory | `frontend/dist` |
   | Environment variables | none required |
   | Rewrites | all paths → `/index.html` (client-side routing) |

3. Deploy. Because the production build has no `VITE_API_URL`, demo mode is enabled automatically. Demo accounts are listed on the login page.

### Connect the deployed frontend to a real backend (optional)

The NestJS API is a long-running server that needs PostgreSQL, so it is not part of the static Vercel deployment. Host it separately (for example Render, Railway, Fly.io, Azure App Service or a VM) with a managed PostgreSQL instance:

1. Provision PostgreSQL and set `DATABASE_URL` on the API host.
2. Set `JWT_SECRET` (long random value), `PORT` (if required by the host) and `CORS_ORIGIN` (your Vercel URL, comma-separated for preview URLs).
3. Build with `npm run build`, apply migrations with `npm run db:deploy`, optionally seed with `npm run db:seed`, then run `npm run start:prod`.
4. In Vercel → Project → Settings → Environment Variables add `VITE_API_URL` (the public API URL). Setting `VITE_API_URL` turns demo mode off; you can also add `VITE_DEMO_MODE=false` to make that explicit.
5. Redeploy the frontend so Vite inlines the new variable.

If you prefer to manage variables in the dashboard only, `vercel.json` needs no changes; the build command and output directory stay the same.

**Hobby plan:** the static frontend deployment shown above works on the Hobby plan as-is. The backend and PostgreSQL database are not deployed from this repository's Vercel configuration and need a separate host.

---

## Limitations

- **No email or notifications:** the notification and email modules were only planned; nothing sends email. Forgot-password, email verification and document upload are not implemented.
- **Pending accounts can sign in:** new registrations start as `PENDING` and can use the app immediately; admins activate or suspend accounts from the dashboard. Suspended accounts are blocked at login and on every authenticated request.
- **Quote expiry is lazy:** quotes past `validUntil` are marked `EXPIRED` when a shipper tries to accept or decline them; there is no background expiry job.
- **No pagination or search:** list endpoints return all matching rows, ordered newest first.
- **No currency conversion:** quote amounts are stored and displayed in their own currency (`USD`, `EUR`, `GBP`).
- **Uploads, audit logs, settings:** not implemented.
- **Security scope:** suitable as a portfolio/MVP starter. For production, add refresh tokens, rate limiting, helmet/security headers, stricter per-endpoint throttling and automated dependency scanning.
- **Demo mode is not secure storage:** demo accounts, passwords and data are fictional and stored unencrypted in the visitor's browser only.

---

## License & attribution

Released under the [MIT License](LICENSE).

The backend was scaffolded with the [NestJS](https://nestjs.com) CLI starter (MIT) and the frontend with the [Vite React + TypeScript](https://vite.dev) template (MIT); those scaffold patterns remain under their respective MIT licenses. UI icons come from [lucide-react](https://lucide.dev) (ISC) and the interface uses the [Inter](https://fonts.google.com/specimen/Inter) font (SIL Open Font License) loaded from Google Fonts.
