# IncidentHub — IT Incident Management Platform

IncidentHub is a MERN-stack demonstration application for tracking internal IT incidents. It models a small operations team's workflow from incident reporting through investigation and resolution.

## Problem

Engineering and IT teams need a shared place to record service disruptions, assign ownership, track severity, document investigation updates and monitor resolution targets. IncidentHub demonstrates that workflow in one lightweight application.

## Features

- Create, list, search and filter incidents.
- Severity levels: Critical, High, Medium and Low.
- Status lifecycle: Open, In Progress and Resolved.
- Assign an incident to a demo engineer.
- Add investigation notes to an activity timeline.
- Dashboard statistics calculated by MongoDB aggregation.
- SLA due-time calculation and overdue indicators.
- Input validation, not-found handling and centralized API errors.
- Responsive dashboard layout.
- Automatic dashboard refresh every 10 seconds.

## Technology

- React 18 + Vite
- Tailwind CSS 4 (via Vite plugin; custom CSS provides the dashboard styling)
- Node.js + Express
- MongoDB + Mongoose
- Axios, Lucide React, express-validator
- Node.js built-in test runner

## Architecture Overview

The system consists of a React frontend, Express REST API, and MongoDB database. All communication flows through a thin axios client.

```mermaid
flowchart TD
    A[User] --> B[React Frontend]
    B --> C[API Client (axios)]
    C --> D[Express REST API (server.js)]
    D --> E[Routes & Middleware]
    E --> F[Controllers]
    F --> G[Mongoose Models]
    G --> H[MongoDB Database]
```

The full architecture is documented in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## System Diagram (Detailed)

```mermaid
graph LR
    subgraph Frontend ["Frontend (React)"]
        U[User / IT Support Engineer]
        App[App.jsx - main UI component]
        Api[api.js - axios client]
    end

    subgraph Backend ["Backend (Express)"]
        Server[server.js - entry point]
        Routes[routes/incidentRoutes.js - route definitions]
        Controllers[controllers/incidentController.js - business logic]
        Validation[express-validator middleware]
        ErrorHandler[middleware/errorHandler.js]
    end

    subgraph Database ["Database (MongoDB)"]
        Model[models/Incident.js - schema]
        DB[(MongoDB)] 
    end

    U -->|form submit| App
    App -->|calls| Api
    Api -->|POST/GET/PATCH| Server
    Server -->|matches routes| Routes
    Routes -->|validation| Validation
    Routes -->|controller| Controllers
    Controllers -->|mongoose| Model
    Model -->|INSERT/SAVE| DB
```

---

## Application Flow Explanation

### 1. System Architecture Overview
See the high-level diagram above. Data travels **User → React Frontend → API Client → Express Server → Routes/Middleware → Controllers → Mongoose Model → MongoDB**. The React frontend never touches MongoDB directly; all writes go through HTTP requests to the Express API.

**Full details**: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---

### 2. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Frontend ["Frontend (React)"]
        U[User / IT Support Engineer]
        App[App.jsx - main UI component]
        Api[api.js - axios client]
    end

    subgraph Backend ["Backend (Express)"]
        Server[server.js - entry point]
        Routes[routes/incidentRoutes.js - route definitions]
        Controllers[controllers/incidentController.js - business logic]
        Validation[express-validator middleware]
        ErrorHandler[middleware/errorHandler.js]
    end

    subgraph Database ["Database (MongoDB)"]
        Model[models/Incident.js - schema]
        DB[(MongoDB)] 
    end

    U --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H

    style Frontend fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    style Backend fill:#fff3e0,stroke:#e65100,stroke-width:2px
    style Database fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
```

---

### 3. Frontend Flow

**How the user interacts with React**

The single-page React app lives in `client/src/App.jsx` and mounts via `client/src/main.jsx`:

```js
ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode><App /></React.StrictMode>
);
```

UI sections:

- Sidebar navigation ("Incident overview", "All incidents", "Severity distribution", "Operational health")
- Stats grid (Total / Active / In progress / Resolved)
- Incident table listing records with title, service, severity badge, status badge, assignee, created time, SLA status
- Search/filter inputs (title, description, service, status, severity)
- Modal form "Report an incident" (`handleCreate`)
- Detail modal showing incident ID, title, badges, description, meta (service, assignee, SLA target), actions (Start investigation, Mark resolved, Delete)
- Activity timeline (reverse chronological messages)

**Component handlers:**

| User Action | Component | Handler Function | API Call |
|---|---|---|---|
| View incidents | Table rows | `refresh()` | `getIncidents()` |
| Create incident | Modal form | `handleCreate(form)` | `createIncident(data)` |
| Change status | Detail button | `handleStatus(item, status)` | `updateStatus(id, {status})` |
| Add note | Comment form | `handleComment(form)` | `addActivity(id, {message, actor})` |
| Delete | Trash button | `handleDelete(item)` | `deleteIncident(id)` |

**Data request flow** (from `client/src/api.js`):

```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 10000
});
export const createIncident = (payload) => api.post("/incidents", payload).then(r => r.data);
```

A shared `errorMessage(error)` helper formats error responses for display.

Dashboard auto-refreshes every 10 seconds via `setInterval(refresh, 10000)`.

---

### 4. Backend Flow

**Express server entry point** (`server/src/server.js`):

```js
import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import incidentRoutes from "./routes/incidentRoutes.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok", service: "IncidentHub API" }));
app.use("/api/incidents", incidentRoutes);
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`)))
  .catch(err => { console.error("Startup failed:", err.message); process.exit(1); });
```

**Route definitions** (`server/src/routes/incidentRoutes.js`):

| Method | Path | Handler |
|---|---|---|
| GET | `/stats` | `getStats` |
| GET | `/` | `listIncidents` |
| POST | `/` | `createIncident` |
| GET | `/:id` | `getIncident` |
| PUT | `/:id` | `updateIncident` |
| PATCH | `/:id/status` | `changeStatus` |
| POST | `/:id/activities` | `addActivity` |
| DELETE | `/:id` | `deleteIncident` |

**Validation** (`express-validator`):
- Title: 5–120 chars
- Description: 10–2000 chars
- Severity: enum [Critical, High, Medium, Low]
- Status param: must be MongoDB ObjectId format
- Activity message: 2–500 chars

**Error handling**:
- `notFound`: returns 404 for unknown routes
- `errorHandler`: centralizes error JSON response (strips stack in production)
- `asyncHandler`: wraps controller functions so unhandled rejections pass to error handler

---

### 5. Database Flow

**Connection** (`server/src/config/db.js`):

```js
export async function connectDB() {
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing...");
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
}
```

Called once at startup in `server.js`. Exits if connection fails.

**Model** (`server/src/models/Incident.js`):

```js
const activitySchema = new mongoose.Schema({
  message: { type: String, required: true, trim: true, maxlength: 500 },
  actor: { type: String, default: "System", trim: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, minlength: 10, maxlength: 2000 },
  severity: { type: String, enum: ["Critical","High","Medium","Low"], required: true },
  status: { type: String, enum: ["Open","In Progress","Resolved"], default: "Open" },
  assignee: { type: String, default: "Unassigned", maxlength: 80 },
  service: { type: String, default: "General", maxlength: 80 },
  reportedBy: { type: String, default: "Demo User", maxlength: 80 },
  slaHours: { type: Number, default: 24, min: 1, max: 168 },
  dueAt: { type: Date, required: true },
  resolvedAt: { type: Date, default: null },
  activities: { type: [activitySchema], default: [] }
}, { timestamps: true });

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ dueAt: 1, status: 1 });
```

Two compound indexes support common queries. `timestamps: true` adds `createdAt`/`updatedAt`.

**Saving**: `incident.save()`. Deleting: `Incident.findByIdAndDelete(id)`.

---

### 6. Complete Request and Response Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as React Frontend (App.jsx)
    participant A as API Client (api.js)
    participant E as Express Server (server.js)
    participant R as Routes (incidentRoutes.js)
    participant C as Controller (incidentController.js)
    participant M as Mongoose Model (Incident.js)
    participant D as MongoDB Database

    U->>F: Fill form, click "Create"
    F->>A: createIncident(data)
    A->>E: POST /api/incidents [JSON body]
    E->>R: Route matched: POST /
    R->>R: express-validator checks (title, desc, severity, id)
    alt Validation fails
        R->>E: Return 400 with validation errors
        E->>A: Format errors via errorMessage()
        A->>F: Show 400 JSON to user
    else Validation passes
        R->>C: createIncident(req, res)
        C->>M: Incident.create({...})
        M->>D: INSERT into incidents collection
        D-->>M: _id returned
        M-->>C: Return created document
        C->>E: 201 JSON response
        E->>A: Send data back
        A->>F: resolve(r.data)
        F->>U: Show success notice, refresh list
    end
```

---

### 7. Incident Creation Flow

```mermaid
flowchart TD
    A[User fills form in React modal] --> B[handleCreate collects FormData]
    B --> C[createIncident(data) POST /api/incidents]
    C --> D[express-validator validates input]
    D -->|Invalid| E[Return 400]
    D -->|Valid| F[Compute SLA hours from severity]
    F --> G[Set dueAt = now + hours*3600000]
    G --> H[Incident.create() with initial activity]
    H --> I[MongoDB stores document]
    I --> J[Return 201 with incident]
    J --> K[React refreshes list + shows notice]
```

**Source files:**
- `client/src/App.jsx` lines 90-94 (`handleCreate`)
- `client/src/api.js` line 10 (`createIncident`)
- `server/src/routes/incidentRoutes.js` line 18 (POST `/`)
- `server/src/controllers/incidentController.js` lines 37-48 (`createIncident`)
- `server/src/models/Incident.js` lines 9-26 (schema)

**SLA defaults:** Critical=1h, High=4h, Medium/Low=24h unless explicit `slaHours`.

Initial activity: `{ message: "Incident created", actor: reportedBy || "Demo User" }`.

---

### 8. Incident Status Update Flow

```mermaid
flowchart TD
    A[User clicks status button in detail modal] --> B[handleStatus(id, status)]
    B --> C[PATCH /api/incidents/:id/status]
    C --> D[express-validator: status enum check]
    D -->|Invalid| E[Return 400]
    D -->|Valid| F[findIncidentById(id)]
    F -->|Not found| G[Return 404]
    F -->|Found| H[Check: can resolved be reopened?]
    H -->|Resolved reopen attempt| I[Return 409 conflict]
    H -->|Allowed| J[Update status + resolvedAt]
    J --> K[Push activity entry]
    K --> L[incident.save()]
    L --> M[Return updated incident]
    M --> N[React refreshes detail view]
```

**Source files:**
- `client/src/App.jsx` lines 96-99 (`handleStatus`)
- `client/src/api.js` line 11 (`updateStatus`)
- `server/src/routes/incidentRoutes.js` lines 21-25 (PATCH `/:id/status`)
- `server/src/controllers/incidentController.js` lines 64-85 (`changeStatus`)

**Business rules enforced:**
- Cannot reopen a `Resolved` incident (HTTP 409).
- Setting to "Resolved" sets `resolvedAt`.
- Push activity: `"Status changed to ${status}"` (+ optional comment).

---

### 9. Incident Activity Timeline Flow

```mermaid
flowchart TD
    A[User adds comment in detail modal] --> B[handleComment(form)]
    B --> C[addActivity(id, {message, actor}) POST /api/incidents/:id/activities]
    C --> D[express-validator: message length 2-500 chars]
    D -->|Invalid| E[Return 400]
    D -->|Valid| F[findIncidentById(id)]
    F -->|Not found| G[Return 404]
    F -->|Found| H[Push {message, actor} to activities array]
    H --> I[incident.save()]
    I --> J[Return updated incident]
    J --> K[React re-renders timeline reverse-chronologically]
```

**Source files:**
- `client/src/App.jsx` lines 101-109 (`handleComment`)
- `client/src/api.js` line 12 (`addActivity`)
- `server/src/routes/incidentRoutes.js` lines 26-29 (POST `/:id/activities`)
- `server/src/controllers/incidentController.js` lines 87-94 (`addActivity`)

---

### 10. SLA and Overdue Incident Flow

**SLA calculation** (backend, `incidentController.js` line 40):

```js
const hours = Number(slaHours || (severity === "Critical" ? 1 : severity === "High" ? 4 : 24));
const incident = await Incident.create({
  ...,
  slaHours: hours,
  dueAt: new Date(Date.now() + hours * 60 * 60 * 1000),
  ...
});
```

| Severity | Default Hours |
|---|---|
| Critical | 1 hour |
| High | 4 hours |
| Medium | 24 hours |
| Low | 24 hours |

**Overdue detection** (backend, line 113):

```js
const overdue = await Incident.countDocuments({
  status: { $ne: "Resolved" },
  dueAt: { $lt: new Date() }
});
```

**Overdue display** (frontend, `App.jsx` line 19-21):

```js
function isOverdue(item) {
  return item.status !== "Resolved" && new Date(item.dueAt) < new Date();
}
```

Table SLA column:
- Resolved → "Met / Closed"
- Overdue → "Overdue" (red)
- Otherwise → "On track" (green)

**Stats aggregation** (backend, `getStats`, lines 102-120): counts by status/severity, open/resolved totals, overdue count.

---

### 11. Technology Stack and Responsibilities

| Layer | Technology | Role |
|---|---|---|
| Frontend | React 18 + Vite | UI rendering, state management, API calls |
| Styling | Tailwind CSS 4 | Responsive dashboard layout |
| Icons | Lucide React | UI iconography |
| HTTP Client | Axios | REST API communication |
| Backend | Node.js + Express | REST API server |
| Validation | express-validator | Input validation on mutating routes |
| Database | MongoDB + Mongoose | Document storage and ODM |
| Environment | dotenv | Load `.env` configuration |
| Dev tooling | nodemon | Auto-restart during development |

No authentication, notification, email, or real-time features are implemented.

---

## Known Limitations

- Demo environment has no authentication or authorization; do not expose with real customer data.
- Engineer names are predefined demonstration values.
- Polling refreshes data every 10 seconds; not WebSocket-based real-time delivery.
- SLA is a simple elapsed-time target without business hours, pauses, or maintenance windows.
- Status workflow is intentionally simplified (no escalation, role assignment beyond static list).
- No external alerting, email, or monitoring integrations.
- Seed script deletes existing data before inserting demos — run only on fresh environments.

## Security Notes

Never commit `.env` files or real database credentials. Configure secrets through deployment environment variables. This prototype is for assessment/demo use and should receive authentication, authorization, rate limiting, and stronger operational controls before production use.

---

## Code0 Development Log

Complete this section with actual prompts and evidence from your Code0 sessions. Do not claim activities you did not perform.

| Activity | Code0 assistance (fill with actual prompt/output) | Independent verification | Outcome |
|---|---|---|---|
| Express architecture | [Record actual use] | Inspected route/controller/middleware separation | [Record result] |
| Mongoose model | [Record actual use] | Checked enums, required fields and indexes | [Record result] |
| Incident lifecycle | [Record actual use] | Tested allowed and rejected status transitions | [Record result] |
| Dashboard aggregation | [Record actual use] | Compared API counts with MongoDB records | [Record result] |
| React integration | [Record actual use] | Tested loading, empty, error and mutation states | [Record result] |

## Screenshots / demo

Add real screenshots after running the app:

```text
docs/
├── dashboard.png
├── create-incident.png
└── incident-details.png
```

Do not include screenshots of mockups as evidence of a working application.

## Mermaid Syntax Note

All diagrams use standard mermaid syntax compatible with GitHub Markdown. Each node name corresponds to a real file/class in the repository. No invented components or endpoints were used.
