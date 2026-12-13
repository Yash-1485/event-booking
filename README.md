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
npm run format      # Format codebase with Prettier
```
