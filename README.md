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

## 5. Local Setup & Running the Application

### One-Command Full Setup
From the repository root, run:

```bash
npm run setup:app
```

This installs all workspace dependencies, runs `setup:db` (Prisma client generation, database migrations, and seed data), and builds both `apps/api` and `apps/web`.

### Step-by-Step Setup (Alternative)

1. **Install dependencies**:
   ```bash
   npm install
   ```
2. **Initialize database (generate Prisma client, apply migrations, and seed)**:
   ```bash
   npm run setup:db
   ```
3. **Run in Development Mode (API + Web concurrently)**:
   ```bash
   npm run dev
   ```
   Or run each server individually:
   ```bash
   npm run dev:api   # http://localhost:4000
   npm run dev:web   # http://localhost:3000
   ```
4. **Build and Start in Production Mode**:
   ```bash
   npm run build     # Builds apps/api (dist/) and apps/web (.next/)
   npm run start     # Starts both production servers concurrently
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

## 7. Running Tests

```bash
npm run test:api   # Run backend Jest + Supertest suite
npm run test:web   # Run frontend Vitest + React Testing Library suite
npm test           # Run both backend and frontend test suites
```

---

## 8. Available Root Scripts

| Script | Description |
| --- | --- |
| `npm run setup:app` | Install dependencies, set up database, and build both apps |
| `npm run setup:db` | Generate Prisma client, run migrations, and seed database |
| `npm run dev` | Start both `api` and `web` dev servers concurrently |
| `npm run build` | Build both `apps/api` and `apps/web` |
| `npm run start` | Start both built `api` and `web` servers concurrently |
| `npm test` | Run backend and frontend test suites |
| `npm run format` | Format codebase with Prettier |
