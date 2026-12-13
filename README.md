# EventBook — Event Ticket Booking System

EventBook is a full-stack Event Ticket Booking System built with **Next.js 15**, **Express.js**, **TypeScript**, **Prisma ORM**, and **PostgreSQL**, following **Test-Driven Development (TDD)** and **SOLID** architectural principles.

---

## 1. Project Overview

The application is organized as an npm workspaces monorepo with two independent applications:

- **`apps/api`**: RESTful Express.js backend with layered architecture (`routes → controllers → services → repositories`), Zod request validation, JWT authentication, role-based authorization (`USER` / `ADMIN`), and transactional PostgreSQL ticket booking & cancellation via Prisma.
- **`apps/web`**: Next.js 15 (App Router) frontend built with Tailwind CSS v4, ShadCN UI, and light/dark theme support, tested with Vitest and React Testing Library.

### Key Features

- **Authentication**: User registration (`POST /api/auth/register`), sign-in (`POST /api/auth/login`), and JWT session hydration (`GET /api/auth/me`).
- **Event Discovery & Filtering**: Paginated upcoming events dashboard (`GET /api/events`) and multi-criteria search (`GET /api/events/search` by name, venue, category, price range, and date range).
- **Ticket Booking & Cancellation**: Transactional seat booking (`POST /api/events/:id/book`) preventing overbooking, "My Bookings" dashboard (`GET /api/bookings/me`), and booking cancellation (`POST /api/bookings/:id/cancel`) that restores seats.
- **Admin Event Management**: Role-guarded `/admin/events` panel to create, update, and delete events (`POST/PUT/DELETE /api/events`), and add seat capacity (`POST /api/events/:id/add-seats`).

---

## 2. Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS v4, ShadCN UI, Lucide React |
| **Backend** | Node.js, Express.js, TypeScript, Zod, JWT (`jsonwebtoken`), `bcryptjs` |
| **Database & ORM** | PostgreSQL, Prisma ORM |
| **Testing** | Jest + Supertest (`apps/api`), Vitest + React Testing Library (`apps/web`) |

---

## 3. Prerequisites

- **Node.js** `>= 20` (tested on `v22.x`) and **npm** `>= 10`
- **PostgreSQL** database (local instance or managed PostgreSQL such as Neon)

---

## 4. Environment Configuration

Create local environment files from the provided examples before running the project:

### Backend (`apps/api/.env`)
Copy `apps/api/.env.example` to `apps/api/.env`:

```env
NODE_ENV=development
PORT=4000
CORS_ORIGIN=http://localhost:3000
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/event_booking_dev?sslmode=require"
JWT_SECRET="replace-with-secure-secret"
JWT_EXPIRES_IN="7d"
```

### Frontend (`apps/web/.env.local`)
Copy `apps/web/.env.example` to `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

---

## 5. Quick Start (From a Fresh Clone)

After cloning the repository and creating `apps/api/.env` and `apps/web/.env.local` (see Section 4):

```bash
npm run setup:app   # Install dependencies, run DB setup (generate, migrate, seed), and build both apps
npm run start       # Start both built API (:4000) and Web (:3000) servers concurrently
```

For local development with hot-reload instead of the production build:

```bash
npm run dev         # Start both API and Web dev servers concurrently
```

---

## 6. Predefined Seed Accounts

Running `npm run setup:db` (or `npm run prisma:seed -w apps/api`) seeds the following accounts and 5 upcoming sample events:

| Role | Email | Password |
| --- | --- | --- |
| `ADMIN` | `admin@eventbook.local` | `admin@123!` |
| `ADMIN` | `admin2@eventbook.local` | `admin@123!` |
| `USER` | `user@eventbook.local` | `user@123!` |

---

## 7. What `setup:app` and `setup:db` Run Internally

### `npm run setup:db`
Runs the database lifecycle commands in `apps/api` in order:
1. `npm run prisma:generate -w apps/api` (`prisma generate`) — Generates the Prisma Client from `apps/api/prisma/schema.prisma`.
2. `npm run prisma:migrate -w apps/api` (`prisma migrate dev`) — Applies pending database migrations to your PostgreSQL database.
3. `npm run prisma:seed -w apps/api` (`tsx prisma/seed.ts`) — Seeds the 2 admin accounts, 1 demo user, and 5 predefined upcoming events.

### `npm run setup:app`
Runs full workspace initialization in order:
1. `npm install` — Installs all root and workspace (`apps/api`, `apps/web`) dependencies.
2. `npm run setup:db` — Executes the 3 Prisma steps listed above.
3. `npm run build` — Compiles `apps/api` (`dist/`) and builds `apps/web` (`.next/`).

---

## 8. Scripts Reference

```bash
# Setup
npm run setup:app   # Install dependencies, run setup:db, and build both apps
npm run setup:db    # Generate Prisma client, apply migrations, and seed data

# Development
npm run dev         # Run API and Web dev servers concurrently
npm run dev:api     # Run Express API dev server (:4000)
npm run dev:web     # Run Next.js Web dev server (:3000)

# Build & Production Start
npm run build       # Build both API (dist/) and Web (.next/)
npm run build:api   # Build Express API only
npm run build:web   # Build Next.js Web only
npm run start       # Start both built API and Web servers concurrently
npm run start:api   # Start built Express API only
npm run start:web   # Start built Next.js Web only

# Testing & Formatting
npm test            # Run both API and Web test suites
npm run test:api    # Run backend Jest + Supertest suite
npm run test:web    # Run frontend Vitest + React Testing Library suite
npm run test:report # Generate combined Markdown test report in reports/test-report.md
npm run format      # Format codebase with Prettier
```

---

## 9. Test Report

Run `npm run test:report` from the repository root to execute both backend and frontend suites and generate [reports/test-report.md](./reports/test-report.md).

---

## 10. Screenshots

### User Registration
![User Registration View](./public/user-register-view.png)

### Events Dashboard & Filters
![User Events View](./public/user-events-view.png)

### My Bookings
![User Bookings View](./public/user-bookings-view.png)

### Admin Events Management
![Admin Events View](./public/admin-events-view.png)

### Admin Create / Edit / Delete Actions
![Admin Event Actions View](./public/admin-event-add-edit-delete-view.png)

### Admin Edit Event Modal
![Admin Edit Modal View](./public/admin-events-edit-modal-view.png)

---

## 11. My AI Usage

### AI Tools Used
- **Antigravity (powered by Gemini)**: Primary coding, testing, and refactoring assistant inside the IDE.
- **ChatGPT / Gemini**: Initial architecture brainstorming and assessment requirement breakdown.

### How I Used AI
- **Architecture & Planning**: Used AI to structure the monorepo (`apps/api` + `apps/web`), align frontend domain types and services with the Express + Prisma backend contracts, and partition frontend implementation into reviewable parts.
- **Test-Driven Development (TDD)**: Prompted AI to write Vitest + React Testing Library tests (`tests/unit/` and `tests/components/`) before implementing each frontend component, validator, and service, following Red → Green → Refactor.
- **UI & Component Scaffolding**: Used AI to scaffold the Next.js 15 App Router pages, ShadCN UI components, light/dark theme toggle, and clean neutral styling.
- **Debugging & Build Tooling**: Used AI to diagnose and fix real integration issues—such as preserving nested `event` details when cancelling a booking, fixing CSS font-variable fallback in Tailwind v4, configuring `apps/api/tsconfig.build.json`, and setting up `npm run setup:app`, `concurrently` scripts, GitHub Actions CI/CD, and the automated `reports/test-report.md` generator.

### Reflection on Workflow Impact
Using AI significantly accelerated boilerplate setup, test authoring, and documentation while keeping focus on clean SOLID boundaries and end-to-end correctness. Reviewing AI-generated code against actual backend API contracts and running live manual checks remained essential—for example, catching how `POST /api/bookings/:id/cancel` returns a booking without the nested `event` object and adjusting both the component and its unit test accordingly.
