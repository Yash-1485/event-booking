# Event Ticket Booking System — API Documentation

Base URL (local development): `http://localhost:4000`  
API Prefix: `/api`

---

## 1. Authentication & Response Format

### Authentication
Protected endpoints require a JWT Bearer token in the `Authorization` header:

```http
Authorization: Bearer <jwt_token>
```

Roles supported by the API:
- `USER` (default on registration)
- `ADMIN`

### Global Response Envelope

All `/api/*` endpoints return a consistent JSON envelope defined in [`response.types.ts`](../apps/api/src/types/response.types.ts).

**Success Response (`2xx`)**
```json
{
  "success": true,
  "message": "Optional human-readable message",
  "data": {}
}
```

**Error Response (`4xx` / `5xx`)**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed",
    "details": [
      {
        "path": "email",
        "message": "Valid email is required"
      }
    ]
  }
}
```

> Note: `GET /health` returns `{ "status": "ok" }` directly.

---

## 2. Endpoint Summary

| Module | Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- | :--- |
| System | `GET` | `/health` | Public | Server health check |
| Auth | `POST` | `/api/auth/register` | Public | Register a new user |
| Auth | `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| Auth | `GET` | `/api/auth/me` | Authenticated | Get logged-in user profile |
| Events | `GET` | `/api/events` | Authenticated | List upcoming events (paginated) |
| Events | `GET` | `/api/events/search` | Authenticated | Search events with filters & ranges |
| Events | `GET` | `/api/events/:id` | Authenticated | Get event details by ID |
| Events | `POST` | `/api/events` | Admin | Create a new event |
| Events | `PUT` | `/api/events/:id` | Admin | Update an event |
| Events | `DELETE` | `/api/events/:id` | Admin | Delete an event |
| Events | `POST` | `/api/events/:id/add-seats` | Admin | Add seats to an event |
| Events | `POST` | `/api/events/:id/book` | Authenticated | Book tickets for an event |
| Bookings | `GET` | `/api/bookings/me` | Authenticated | List logged-in user's bookings |
| Bookings | `GET` | `/api/bookings/:id` | Owner or Admin | Get a single booking by ID |
| Bookings | `POST` | `/api/bookings/:id/cancel` | Booking Owner | Cancel a booking & restore seats |

---

## 3. System

### `GET /health`
- **Access**: Public
- **Response (`200 OK`)**:
  ```json
  {
    "status": "ok"
  }
  ```

---

## 4. Auth (`/api/auth`)

### `POST /api/auth/register`
- **Access**: Public
- **Request Body**:
  | Field | Type | Rules |
  | :--- | :--- | :--- |
  | `name` | `string` | Required, trimmed, 1–100 chars |
  | `email` | `string` | Required, valid email (normalized to lowercase) |
  | `password` | `string` | Required, min 8 chars |
- **Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "user": {
        "id": "cm...",
        "name": "Alice Doe",
        "email": "alice@example.com",
        "role": "USER",
        "createdAt": "2026-12-13T08:00:00.000Z"
      },
      "token": "<jwt_token>"
    }
  }
  ```
- **Errors**: `400` (`VALIDATION_ERROR`), `409` (`EMAIL_TAKEN`)

---

### `POST /api/auth/login`
- **Access**: Public
- **Request Body**:
  | Field | Type | Rules |
  | :--- | :--- | :--- |
  | `email` | `string` | Required, valid email |
  | `password` | `string` | Required, min 1 char |
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "user": {
        "id": "cm...",
        "name": "Alice Doe",
        "email": "alice@example.com",
        "role": "USER",
        "createdAt": "2026-12-13T08:00:00.000Z"
      },
      "token": "<jwt_token>"
    }
  }
  ```
- **Errors**: `400` (`VALIDATION_ERROR`), `401` (`INVALID_CREDENTIALS`)

---

### `GET /api/auth/me`
- **Access**: Authenticated (`USER` or `ADMIN`)
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "data": {
      "user": {
        "id": "cm...",
        "name": "Alice Doe",
        "email": "alice@example.com",
        "role": "USER",
        "createdAt": "2026-12-13T08:00:00.000Z"
      }
    }
  }
  ```
- **Errors**: `401` (`MISSING_TOKEN`, `INVALID_TOKEN`), `404` (`USER_NOT_FOUND`)

---

## 5. Events (`/api/events`)

All `/api/events/*` endpoints require `authenticate`.

**Event Categories**: `CONCERT`, `CONFERENCE`, `SPORTS`, `THEATER`, `WORKSHOP`, `OTHER`

### `GET /api/events`
Lists **upcoming** events (`dateTime > now`), ordered by `dateTime` ascending.
- **Access**: Authenticated
- **Query Parameters**:
  | Param | Type | Rules |
  | :--- | :--- | :--- |
  | `page` | `number` | Optional, positive integer (default `1`) |
  | `limit` | `number` | Optional, integer 1–50 (default `10`) |
  | `category` | `EventCategory` | Optional |
  | `venue` | `string` | Optional, case-insensitive substring match |
  | `search` | `string` | Optional, matches `name`, `description`, or `venue` |
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "data": {
      "items": [
        {
          "id": "cm...",
          "eventCode": "CONF-2027-01",
          "name": "TypeScript Summit",
          "venue": "Tech Convention Center",
          "category": "CONFERENCE",
          "description": "Deep-dive sessions on TypeScript.",
          "dateTime": "2027-01-10T10:00:00.000Z",
          "price": "129.5",
          "totalSeats": 150,
          "availableSeats": 150,
          "createdAt": "2026-12-13T08:00:00.000Z",
          "updatedAt": "2026-12-13T08:00:00.000Z"
        }
      ],
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
  ```
- **Errors**: `400` (`VALIDATION_ERROR`), `401` (`MISSING_TOKEN`, `INVALID_TOKEN`)

---

### `GET /api/events/search`
Searches events by name, venue, category, date range, and price range.
- **Access**: Authenticated
- **Query Parameters**:
  | Param | Type | Rules |
  | :--- | :--- | :--- |
  | `page` | `number` | Optional, positive integer (default `1`) |
  | `limit` | `number` | Optional, integer 1–50 (default `10`) |
  | `name` | `string` | Optional, case-insensitive substring match |
  | `venue` | `string` | Optional, case-insensitive substring match |
  | `category` | `EventCategory` | Optional |
  | `dateFrom` | `string` | Optional, ISO-8601 datetime (`>= dateTime`) |
  | `dateTo` | `string` | Optional, ISO-8601 datetime (`<= dateTime`) |
  | `minPrice` | `number` | Optional, `>= 0` |
  | `maxPrice` | `number` | Optional, `>= 0` |
- **Response (`200 OK`)**: Same paginated shape as `GET /api/events`.
- **Errors**: `400` (`VALIDATION_ERROR`, `INVALID_DATE_RANGE`, `INVALID_PRICE_RANGE`), `401` (`MISSING_TOKEN`, `INVALID_TOKEN`)

---

### `GET /api/events/:id`
- **Access**: Authenticated
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "data": {
      "event": { "...": "..." }
    }
  }
  ```
- **Errors**: `401`, `404` (`EVENT_NOT_FOUND`)

---

### `POST /api/events`
- **Access**: `ADMIN` only
- **Request Body**:
  | Field | Type | Rules |
  | :--- | :--- | :--- |
  | `eventCode` | `string` | Required, 1–50 chars, normalized uppercase, unique |
  | `name` | `string` | Required, 1–150 chars |
  | `venue` | `string` | Required, 1–150 chars |
  | `category` | `EventCategory` | Required |
  | `description` | `string` | Required, 1–2000 chars |
  | `dateTime` | `string` | Required, ISO-8601 datetime in the future |
  | `price` | `number` | Required, `>= 0` |
  | `totalSeats` | `number` | Required, positive integer |
- **Response (`201 Created`)**: `{ success: true, message: "Event created successfully", data: { event } }`
- **Errors**: `400` (`VALIDATION_ERROR`, `INVALID_EVENT_DATE`), `401`, `403` (`FORBIDDEN`), `409` (`EVENT_CODE_EXISTS`)

---

### `PUT /api/events/:id`
Updates an event. At least one field must be provided. If `totalSeats` is updated, `availableSeats` is recalculated (`newTotalSeats - alreadyBookedSeats`) and rejected if `newTotalSeats < alreadyBookedSeats`.
- **Access**: `ADMIN` only
- **Request Body**: Partial of `eventCode`, `name`, `venue`, `category`, `description`, `dateTime`, `price`, `totalSeats`.
- **Response (`200 OK`)**: `{ success: true, message: "Event updated successfully", data: { event } }`
- **Errors**: `400` (`VALIDATION_ERROR`, `INVALID_EVENT_DATE`, `INVALID_SEAT_CAPACITY`), `401`, `403` (`FORBIDDEN`), `404` (`EVENT_NOT_FOUND`), `409` (`EVENT_CODE_EXISTS`)

---

### `DELETE /api/events/:id`
- **Access**: `ADMIN` only
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Event deleted successfully",
    "data": null
  }
  ```
- **Errors**: `401`, `403` (`FORBIDDEN`), `404` (`EVENT_NOT_FOUND`)

---

### `POST /api/events/:id/add-seats`
Atomically increments both `totalSeats` and `availableSeats`.
- **Access**: `ADMIN` only
- **Request Body**:
  ```json
  {
    "seats": 50
  }
  ```
- **Response (`200 OK`)**: `{ success: true, message: "Seats added successfully", data: { event } }`
- **Errors**: `400` (`VALIDATION_ERROR`, `INVALID_SEAT_COUNT`), `401`, `403` (`FORBIDDEN`), `404` (`EVENT_NOT_FOUND`)

---

### `POST /api/events/:id/book`
Atomically decrements `availableSeats` and creates a `CONFIRMED` booking inside a database transaction.
- **Access**: Authenticated (`USER` or `ADMIN`)
- **Request Body**:
  ```json
  {
    "tickets": 2
  }
  ```
- **Response (`201 Created`)**:
  ```json
  {
    "success": true,
    "message": "Booking confirmed",
    "data": {
      "booking": {
        "id": "cm...",
        "userId": "cm...",
        "eventId": "cm...",
        "tickets": 2,
        "totalPrice": "259",
        "status": "CONFIRMED",
        "bookedAt": "2026-12-13T08:00:00.000Z"
      }
    }
  }
  ```
- **Errors**: `400` (`VALIDATION_ERROR`, `INVALID_TICKET_COUNT`, `EVENT_ALREADY_PASSED`), `401`, `404` (`EVENT_NOT_FOUND`), `409` (`INSUFFICIENT_SEATS`)

---

## 6. Bookings (`/api/bookings`)

All `/api/bookings/*` endpoints require `authenticate`.

### `GET /api/bookings/me`
Lists the logged-in user's bookings (newest first), each including an `event` summary.
- **Access**: Authenticated
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "data": {
      "bookings": [
        {
          "id": "cm...",
          "userId": "cm...",
          "eventId": "cm...",
          "tickets": 2,
          "totalPrice": "259",
          "status": "CONFIRMED",
          "bookedAt": "2026-12-13T08:00:00.000Z",
          "event": {
            "id": "cm...",
            "eventCode": "CONF-2027-01",
            "name": "TypeScript Summit",
            "venue": "Tech Convention Center",
            "category": "CONFERENCE",
            "dateTime": "2027-01-10T10:00:00.000Z",
            "price": "129.5"
          }
        }
      ]
    }
  }
  ```
- **Errors**: `401`

---

### `GET /api/bookings/:id`
- **Access**: Booking Owner (`booking.userId === req.user.userId`) or `ADMIN`
- **Response (`200 OK`)**: `{ success: true, data: { booking } }`
- **Errors**: `401`, `403` (`FORBIDDEN`), `404` (`BOOKING_NOT_FOUND`)

---

### `POST /api/bookings/:id/cancel`
Cancels a booking and atomically restores `tickets` to `event.availableSeats`. Allowed **only for the user who made the booking** and **only before the event starts**.
- **Access**: Booking Owner only (`booking.userId === req.user.userId`)
- **Response (`200 OK`)**:
  ```json
  {
    "success": true,
    "message": "Booking cancelled",
    "data": {
      "booking": {
        "id": "cm...",
        "userId": "cm...",
        "eventId": "cm...",
        "tickets": 2,
        "totalPrice": "259",
        "status": "CANCELLED",
        "bookedAt": "2026-12-13T08:00:00.000Z"
      }
    }
  }
  ```
- **Errors**: `400` (`EVENT_ALREADY_STARTED`), `401`, `403` (`FORBIDDEN`), `404` (`BOOKING_NOT_FOUND`), `409` (`BOOKING_ALREADY_CANCELLED`)

---

## 7. Error Codes Reference

| HTTP Status | Code | Meaning |
| :--- | :--- | :--- |
| `400` | `VALIDATION_ERROR` | Zod request validation failed (`details` array included) |
| `400` | `INVALID_EVENT_DATE` | Event `dateTime` is invalid or not in the future |
| `400` | `INVALID_DATE_RANGE` | `dateFrom` / `dateTo` invalid or `dateFrom > dateTo` |
| `400` | `INVALID_PRICE_RANGE` | `minPrice > maxPrice` |
| `400` | `INVALID_SEAT_CAPACITY` | Updated `totalSeats` is less than already booked seats |
| `400` | `INVALID_SEAT_COUNT` | `seats` to add is not a positive integer |
| `400` | `INVALID_TICKET_COUNT` | `tickets` is not a positive integer |
| `400` | `EVENT_ALREADY_PASSED` | Cannot book tickets for a past event |
| `400` | `EVENT_ALREADY_STARTED` | Cannot cancel booking after event start time |
| `401` | `MISSING_TOKEN` | `Authorization: Bearer <token>` header missing |
| `401` | `INVALID_TOKEN` | JWT is expired, malformed, or invalid |
| `401` | `INVALID_CREDENTIALS` | Email or password is incorrect |
| `403` | `FORBIDDEN` | Insufficient role or not the resource owner |
| `404` | `USER_NOT_FOUND` | User record not found |
| `404` | `EVENT_NOT_FOUND` | Event record not found |
| `404` | `BOOKING_NOT_FOUND` | Booking record not found |
| `404` | `RECORD_NOT_FOUND` | Prisma `P2025` record not found |
| `409` | `EMAIL_TAKEN` | Email already registered |
| `409` | `EVENT_CODE_EXISTS` | Event with this `eventCode` already exists |
| `409` | `INSUFFICIENT_SEATS` | Not enough `availableSeats` for requested tickets |
| `409` | `BOOKING_ALREADY_CANCELLED` | Booking is already cancelled |
| `409` | `UNIQUE_CONSTRAINT_VIOLATION` | Prisma `P2002` unique constraint violation |
| `500` | `INTERNAL_SERVER_ERROR` | Unhandled server error |
