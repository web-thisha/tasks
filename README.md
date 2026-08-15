# TeamFlow • Simple Team Task Tracker

A full-stack web application designed for agile teams to track daily tasks, visualize pending vs. completed work, and eliminate forgotten tasks.

---

## 🚀 1. Installation & Startup Instructions

### Prerequisites
- **Node.js**: v18+ or v22+ / v24+
- **npm**: v9+

### Step 1: Start Backend API Server
```bash
cd backend
npm install
npm run dev
```
> The backend server will start on **`http://localhost:5000`**.

### Step 2: Start Frontend Application
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
> The frontend client will open on **`http://localhost:5173`**.

---

## 🌐 2. Application URLs & Endpoints

| Resource | URL |
|---|---|
| **Frontend Application** | `http://localhost:5173` |
| **Backend Base URL** | `http://localhost:5000/api` |
| **API Health Check** | `http://localhost:5000/api/health` |

### REST API Endpoint List

| Method | Endpoint | Purpose | Status Codes |
|---|---|---|---|
| `POST` | `/api/tasks` | Create a new task (requires `title` & `priority`) | `201`, `400` |
| `GET` | `/api/tasks` | List tasks; supports `?status=pending` or `?status=completed` | `200` |
| `GET` | `/api/tasks/:id` | Retrieve a single task by ID (e.g. `TSK-1001`) | `200`, `404` |
| `PATCH` | `/api/tasks/:id/status` | Update task status (`pending` ↔ `completed`) | `200`, `400`, `404` |
| `PUT` | `/api/tasks/:id` | Full update of task details | `200`, `400`, `404` |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID | `200`, `404` |
| `GET` | `/api/stats` | Aggregate dashboard summary metrics | `200` |
| `POST` | `/api/seed` | Reset database to clean demo sample data | `200` |

---

## 📄 3. API Examples

### ✅ Valid API Request & Response
**Request**:
```http
POST /api/tasks
Content-Type: application/json

{
  "title": "Prepare weekly report",
  "priority": "high"
}
```

**Response (`HTTP 201 Created`)**:
```json
{
  "data": {
    "id": "TSK-1001",
    "title": "Prepare weekly report",
    "priority": "high",
    "status": "pending",
    "createdAt": "2026-08-15T06:30:00.000Z"
  }
}
```

### ❌ Error Response Example
**Request (Missing Title or Invalid Priority)**:
```http
POST /api/tasks
Content-Type: application/json

{
  "title": "",
  "priority": "urgent"
}
```

**Response (`HTTP 400 Bad Request`)**:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title is required and cannot be empty"
  }
}
```

---

## 🔄 4. Request Flow Architecture

```mermaid
sequenceDiagram
    autonumber
    actor User as User Action
    participant React as React Component (TaskForm / TaskItem)
    participant Service as Frontend taskApi.js
    participant Express as Express Route & Controller
    participant DB as SQLite Storage (tasks.db)
    
    User->>React: Enters title, selects priority & clicks Submit
    React->>React: Performs client-side validation
    React->>Service: Calls taskApi.createTask({ title, priority })
    Service->>Express: Dispatches HTTP POST /api/tasks (JSON body)
    Express->>Express: Validates input & generates ID (TSK-xxxx) and timestamp
    Express->>DB: Executes SQL INSERT query into tasks table
    DB-->>Express: Returns newly stored row
    Express-->>Service: Sends HTTP 201 Created with { data: newTask }
    Service-->>React: Resolves Promise with parsed JSON data
    React->>React: Updates React state & displays success toast
    React-->>User: Renders new task card in "Pending" list
```

**Flow Steps**:
1. **User Action**: The user types a title, selects priority, and clicks *"Create Task"* (or toggles a status checkmark).
2. **React Component**: `TaskForm.jsx` (or `TaskItem.jsx`) captures the event and verifies input locally.
3. **API Request**: `taskApi.js` sends an asynchronous `fetch()` request with a JSON payload to `/api/tasks`.
4. **Express Route**: The backend router (`task.routes.js`) forwards the request to `task.controller.js` and `task.service.js`.
5. **Stored Data**: The service validates constraints, creates a unique `TSK-xxxx` identifier, and commits the row to SQLite.
6. **API Response**: Express returns a standard `{ data: ... }` response with the appropriate HTTP status code (`201` / `200`).
7. **UI Update**: React receives the response, updates local state, and immediately renders the new task card and KPI counters.

---

## 🛠️ 5. Production Readiness & Future Improvements

For a large-scale enterprise production deployment, the following enhancements are recommended:

1. **Database Storage**:
   - Migrate from local SQLite to a managed cloud database such as **PostgreSQL** or **MySQL** (using Prisma or Knex ORM) with connection pooling and automated backups.
2. **Authentication & Authorization**:
   - Implement **JWT / OAuth2 (e.g. Auth0, NextAuth)** to secure endpoints, isolate workspace data per team, and enforce role-based access controls (RBAC).
3. **Automated Testing & CI/CD**:
   - Add end-to-end (E2E) tests with **Playwright/Cypress**, integration tests with **Supertest + Jest**, and frontend unit tests with **Vitest + React Testing Library** integrated into a GitHub Actions CI/CD workflow.
4. **Structured Logging & Observability**:
   - Replace standard console output with structured JSON loggers like **Winston** or **Pino**, and integrate APM/tracing tools like **OpenTelemetry**, **Datadog**, or **Sentry**.
5. **Rate Limiting & Security**:
   - Add **`express-rate-limit`** to mitigate brute-force and DDoS attacks, apply **`helmet`** for HTTP security headers, and sanitize user HTML inputs to prevent XSS.
6. **Containerization & Deployment**:
   - Package backend and frontend into multi-stage **Docker** containers, deploy on Kubernetes, AWS ECS, or serverless platforms (Vercel + Railway/Render), and put assets behind a CDN (Cloudflare).
