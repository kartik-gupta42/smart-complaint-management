# Smart Complaint Management System

A full-stack, role-based complaint portal for citizens and administrators. Citizens securely submit and track issues; administrators search, assign and resolve them through a single dashboard.

## Stack

- **Frontend:** React 18, Vite, React Router, Axios, Lucide
- **Backend:** Node.js, Express, Mongoose, JWT, bcrypt
- **Database:** MongoDB

## Quick start

1. Copy `server/.env.example` to `server/.env` and set secure values. Copy `client/.env.example` to `client/.env` only if the API differs from the default.
2. Install dependencies: `npm run install:all`
3. Start MongoDB locally or supply a MongoDB connection URI.
4. Start both applications: `npm run dev`
5. Open `http://localhost:5173`.

The server creates the configured administrator on first successful startup. Do not use the example password outside local development.

## Roles and workflow

| Role | Capabilities |
| --- | --- |
| Citizen | Register, sign in, submit complaints with optional image, search/filter own history, view status and updates |
| Administrator | Secure sign in, dashboard analytics, view/search/filter all cases, view users, assign cases, update status, resolve or reject |

Complaint states: **Pending**, **In Progress**, **Resolved**, **Rejected**. Every status change is saved in the complaint history.

## API

All JSON APIs are under `/api`. Send `Authorization: Bearer <token>` for protected endpoints.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/auth/register` | Create a citizen account |
| POST | `/auth/login` | Sign in (citizens or administrator) |
| GET | `/auth/me` | Current profile |
| GET | `/complaints/stats` | Dashboard metrics |
| POST | `/complaints` | Create complaint (`multipart/form-data`, optional `image`) |
| GET | `/complaints` | List own cases; administrators add `scope=all` |
| GET | `/complaints/:id` | Read an authorized case |
| PATCH | `/complaints/:id` | Administrator status/assignment update |
| GET | `/admin/users` | Administrator user lookup |
| GET | `/health` | Service health check |

List endpoints support `search`, `status`, `category`, `page`, and `limit` where applicable.

## Data design

- `User`: name, unique normalized email, bcrypt password hash, role, timestamps.
- `Complaint`: title, description, category, optional image path, status, submitting user, optional assignee, and immutable-style status-history entries.

## Security

- Secrets stay in `.env` (ignored by Git); `.env.example` is safe to commit.
- Passwords are bcrypt-hashed with 12 salt rounds.
- JWT-backed authentication and server-side role authorization protect APIs and routes.
- Helmet, CORS configuration, rate limiting, payload/file type and size limits, input constraints, and centralized errors are included.

## Demonstration script

1. Start MongoDB and run `npm run dev`.
2. Register a citizen and submit a complaint (try an optional image).
3. Use the citizen dashboard and filters to show tracking/history.
4. Sign in using `ADMIN_EMAIL` / `ADMIN_PASSWORD`.
5. Open **All complaints**, select the new case, set **In Progress** with a note, then mark it **Resolved**.
6. Return to the citizen account to show the updated status timeline.

## Testing checklist

Before release, verify registration, invalid-login rejection, protected route redirect, complaint validation/upload, list filters, admin-only API enforcement, status history, MongoDB connection, and the production frontend build (`npm run build`).

## Viva quick questions

1. **Why JWT?** It lets the API authenticate statelessly; the signed token identifies the account on protected requests.
2. **How is access separated?** Both frontend route guards and backend `authorize('admin')` middleware enforce roles; backend remains the security boundary.
3. **Why hash passwords?** bcrypt stores a one-way salted hash rather than recoverable passwords.
4. **How is status history preserved?** Each status transition appends an entry with timestamp, actor and note to the complaint document.
5. **Why Mongoose?** It supplies schemas, validation, indexes, references and a clear data-model layer over MongoDB.
