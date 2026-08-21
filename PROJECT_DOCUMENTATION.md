# StudentConnect Project Documentation

## Current architecture

StudentConnect is a React 19 + Vite frontend with an Express REST API and MongoDB persistence.

```text
React/Vite (src/App.jsx)
        |
        v
Express REST API (server/server.js)
        |
        v
MongoDB through Mongoose
```

The current UI remains in `src/App.jsx`. Messaging, meetings, notifications, endorsements, opportunities, and matching are still local UI data. Authentication, WebSockets, and ML are intentionally not included in this phase.

## API

The server runs on port `5000` by default.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Reports API and MongoDB connection status |
| GET | `/api/users` | Lists students; supports `?search=` |
| GET | `/api/users/:id` | Gets one student |
| PATCH | `/api/users/:id` | Updates profile fields |
| GET | `/api/projects` | Lists projects |
| GET | `/api/projects/:id` | Gets one project |
| POST | `/api/projects` | Creates a project |
| POST | `/api/projects/:id/join` | Adds a student to an open project |

There is no authentication yet. The frontend selects the seeded user named `Biru` as the current user and sends that user's ID for project creation, joining, and profile updates.

## Setup

1. Install Node.js 18 or newer.
2. Install and start MongoDB locally, or create a MongoDB Atlas database.
3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI` to the local or Atlas connection string.
5. Run `npm run seed` once to create the sample users and projects.
6. Start the API with `npm run server`.
7. In another terminal, start Vite with `npm run dev`.

The frontend uses `VITE_API_URL` and defaults to `http://localhost:5000/api`.

## Verification

```text
npm run lint
npm run build
npm run seed
npm run server
```

With MongoDB running, `GET http://localhost:5000/api/health` should return HTTP 200 and `{"status":"ok","database":"connected"}`. If MongoDB is unavailable, the server reports a degraded health response and the frontend keeps its original sample data in memory so the UI can still be previewed.

