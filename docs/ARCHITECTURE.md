# IncidentHub Architecture Documentation

IncidentHub is a MERN-stack IT incident management platform. This document explains how data flows through the application — from a user's action in the browser to MongoDB and back — using only components that exist in the actual source code.

---

## 1. System Architecture Overview

IncidentHub is a three-part application:

| Layer | Responsibility | Source Location |
|---|---|---|
| **Frontend** | React UI that lets users create, view, update, search, and delete incidents | `client/src/` |
| **Backend** | Express REST API that validates input, applies business logic, and persists data to MongoDB | `server/src/` |
| **Database** | MongoDB stores incident records, including activity history and SLA due dates | `MONGODB_URI` (configured in `.env`) |

The React frontend never touches MongoDB directly. Every request goes through the Express API.

---

## 2. High-Level Architecture Diagram

```mermaid
flowchart TD
    subgraph Frontend ["Frontend (React)"]
        A[User / IT Support Engineer]
        B[React UI App.jsx]
        C[API Client api.js]
    end

    subgraph Backend ["Backend (Express)"]
        D[Express Server server.js]
        E[Routes & Middleware incidentRoutes.js]
        F[Controllers incidentController.js]
        G[Validation express-validator]
        H[Error Handler errorHandler.js]
    end

    subgraph Database ["Database (MongoDB)"]
        I[Mongoose Model models/Incident.js]
        J[(MongoDB Database)]
    end

    A --> B
    B --> C
    C --> D
    D --> E
    E --> G
    E --> F
    G --> H
    F --> I
    I --> J

    style Frontend fill:#e1f5fe,stroke:#01579b,stroke-width:2px
    style Backend fill:#fff3e0,stroke:#e65100,stroke-width:2px
    style Database fill:#e8f5e9,stroke:#1b5e20,stroke-width:2px
```

---

## 3. Frontend Flow

### How the user interacts with React

The single-page React app is defined in `client/src/App.jsx`. It mounts via `client/src/main.jsx` using `ReactDOM.createRoot`. The UI contains:

- A navigation sidebar with "Incident overview"
- A stats dashboard (total, open, in-progress, resolved incidents)
- A table listing all incidents with columns for title, service, severity, status, assignee, reported time, and SLA status
- A "Report incident" button that opens a modal form
- A detail modal for viewing an incident, changing its status, deleting it, and adding activity notes

### How components handle user actions

| User Action | React Component | Handler Function | API Call |
|---|---|---|---|
| View incidents | Table rows in `App.jsx` | `refresh()` | `getIncidents()` |
| Create incident | Modal form in `App.jsx` | `handleCreate(form)` | `createIncident(data)` |
| Change status | Detail modal buttons | `handleStatus(item, status)` | `updateStatus(id, {status, actor})` |
| Add activity note | Comment form in detail modal | `handleComment(form)` | `addActivity(id, {message, actor})` |
| Delete incident | Delete button in detail modal | `handleDelete(item)` | `deleteIncident(id)` |
| Search / filter | Filter inputs | `setSearch`, `setStatusFilter`, `setSeverityFilter` | Client-side `useMemo` filtering |

### How data is requested from the backend

`client/src/api.js` creates an Axios instance:

```js
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  timeout: 10000
});
```

All six API functions return `r.data` from Axios responses:

```js
export const getIncidents = (params = {}) => api.get("/incidents", { params }).then(r => r.data);
export const getStats = () => api.get("/incidents/stats").then(r => r.data);
export const createIncident = (payload) => api.post("/incidents", payload).then(r => r.data);
export const updateStatus = (id, payload) => api.patch(`/incidents/${id}/status`, payload).then(r => r.data);
export const addActivity = (id, payload) => api.post(`/incidents/${id}/activities`, payload).then(r => r.data);
export const deleteIncident = (id) => api.delete(`/incidents/${id}`).then(r => r.data);
```

A shared `errorMessage()` helper formats error responses for display to the user. The dashboard auto-refreshes every 10 seconds via `setInterval(refresh, 10000)` in `App.jsx`.

---

## 4. Backend Flow

### How Express receives requests

`server/src/server.js` is the entry point:

1. Loads environment variables via `import "dotenv/config"`
2. Creates an Express app with CORS and JSON body parsing (1 MB limit)
3. Mounts routes: `app.use("/api/incidents", incidentRoutes)`
4. Connects to MongoDB via `connectDB()`
5. Starts listening on `PORT` (default 5000)

There is also a health endpoint: `GET /api/health` returns `{ status: "ok", service: "IncidentHub API" }`.

### How routes direct requests

`server/src/routes/incidentRoutes.js` defines all incident endpoints:

| Method | Route | Handler | Validation |
|---|---|---|---|
| GET | `/stats` | `getStats` | None |
| GET | `/` | `listIncidents` | None |
| POST | `/` | `createIncident` | `incidentFields` (title, description, severity) |
| GET | `/:id` | `getIncident` | `idCheck` (MongoDB ObjectId format) |
| PUT | `/:id` | `updateIncident` | `idCheck` + `incidentFields` |
| PATCH | `/:id/status` | `changeStatus` | `idCheck` + status enum |
| POST | `/:id/activities` | `addActivity` | `idCheck` + message length |
| DELETE | `/:id` | `deleteIncident` | `idCheck` |

Validation is done with `express-validator`. For example:

```js
body("title").trim().isLength({ min: 5, max: 120 }).withMessage("Title must be 5–120 characters");
body("description").trim().isLength({ min: 10, max: 2000 }).withMessage("Description must be 10–2000 characters");
body("severity").isIn(["Critical", "High", "Medium", "Low"]).withMessage("Invalid severity");
param("id").isMongoId().withMessage("Invalid incident ID");
```

### How controllers process the request

`server/src/controllers/incidentController.js` contains eight async handler functions. Each is wrapped with `asyncHandler` from `server/src/utils/asyncHandler.js`:

```js
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
```

This passes unhandled errors to Express's error middleware.

Key controller logic:

- **`listIncidents`**: Filters by `status`, `severity`, or `search` (regex on title, description, service). Sorts by `createdAt` descending, limits to 200 results.
- **`getIncident`**: Finds one incident by ID; returns 404 if not found.
- **`createIncident`**: Validates input, computes SLA hours from severity defaults, sets `dueAt`, creates the document with an initial activity entry.
- **`updateIncident`**: Updates allowed fields only (`title`, `description`, `severity`, `assignee`, `service`), pushes an activity entry.
- **`changeStatus`**: Prevents reopening resolved incidents, sets `resolvedAt` when status is "Resolved", pushes activity.
- **`addActivity`**: Pushes a new activity entry to the incident's activity array.
- **`deleteIncident`**: Deletes the document by ID; returns 404 if not found.
- **`getStats`**: Runs MongoDB aggregations for counts by status and severity, computes overdue count.

### How validation and error handling work

- **Request validation**: `express-validator` checks each route's body/params. If invalid, `failValidation()` in the controller returns HTTP 400 with `{ message: "Validation failed", errors: [...] }`.
- **Not found**: `notFound` middleware sets status 404 and passes an error to the error handler for unknown routes.
- **Centralized error handler**: `server/src/middleware/errorHandler.js` formats errors as JSON with `message` and optional `stack` (only in development).
- **Client-side errors**: `api.js` `errorMessage()` extracts validation error messages or falls back to the API message.

---

## 5. Database Flow

### How Mongoose communicates with MongoDB

`server/src/config/db.js`:

```js
export async function connectDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI is missing. Create server/.env first.");
  }
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
}
```

This is called once at startup in `server.js`. If the connection fails, the process exits.

### Mongoose Model

`server/src/models/Incident.js` defines the `Incident` schema:

```js
const activitySchema = new mongoose.Schema({
  message: { type: String, required: true, trim: true, maxlength: 500 },
  actor: { type: String, default: "System", trim: true },
  createdAt: { type: Date, default: Date.now }
}, { _id: true });

const incidentSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, minlength: 5, maxlength: 120 },
  description: { type: String, required: true, trim: true, minlength: 10, maxlength: 2000 },
  severity: { type: String, enum: ["Critical", "High", "Medium", "Low"], required: true },
  status: { type: String, enum: ["Open", "In Progress", "Resolved"], default: "Open" },
  assignee: { type: String, default: "Unassigned", trim: true, maxlength: 80 },
  service: { type: String, default: "General", trim: true, maxlength: 80 },
  reportedBy: { type: String, default: "Demo User", trim: true, maxlength: 80 },
  slaHours: { type: Number, default: 24, min: 1, max: 168 },
  dueAt: { type: Date, required: true },
  resolvedAt: { type: Date, default: null },
  activities: { type: [activitySchema], default: [] }
}, { timestamps: true });

incidentSchema.index({ status: 1, severity: 1, createdAt: -1 });
incidentSchema.index({ dueAt: 1, status: 1 });
```

- **`timestamps: true`** adds `createdAt` and `updatedAt` automatically.
- **Two compound indexes** support common queries: filtering by status/severity/date, and finding overdue incidents by due date.
- **`activities`** is an embedded array of sub-documents, not a separate collection.

### How incident records are stored and retrieved

- **Create**: `Incident.create({...})` inserts one document.
- **Read**: `Incident.find(filter).sort({ createdAt: -1 }).limit(200)` for listing; `Incident.findById(id)` for single record.
- **Update**: `incident.save()` after mutating fields; `Incident.findByIdAndDelete(id)` for deletion.
- **Aggregation**: `Incident.aggregate([...])` for status and severity counts used by the stats endpoint.

---

## 6. Complete Request and Response Flow

Here is the end-to-end journey for a request, illustrated with the "create incident" example:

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

    U->>F: Fills incident form and clicks "Create incident"
    F->>A: createIncident(data)
    A->>E: POST /api/incidents [JSON body]
    E->>R: Route matched: POST /
    R->>R: express-validator validation
    alt Validation fails
        R->>E: 400 error response
        E->>A: Error JSON
        A->>F: errorMessage(e)
        F->>U: Show validation error
    else Validation passes
        R->>C: createIncident(req, res)
        C->>M: Incident.create({...})
        M->>D: INSERT document
        D-->>M: Acknowledge with _id
        M-->>C: Return created document
        C->>E: 201 JSON response
        E->>A: Response body
        A->>F: resolve(r.data)
        F->>U: Show success notice + refresh list
    end
```

**Step-by-step explanation:**

1. **User submits form** in the React UI modal (`client/src/App.jsx`, `handleCreate`).
2. **Frontend collects form data** using `new FormData(form).entries()` and calls `createIncident(data)` from `api.js`.
3. **Axios sends POST** to `http://localhost:5000/api/incidents` with the JSON payload.
4. **Express receives the request** at `server/src/server.js`; CORS and JSON parsing middleware run first.
5. **Route matches** `POST /` in `server/src/routes/incidentRoutes.js`.
6. **Validation middleware** (`express-validator`) checks title length, description length, and severity enum. If invalid, returns 400 immediately.
7. **Controller** `createIncident` in `server/src/controllers/incidentController.js` runs:
   - Computes SLA hours (default based on severity: Critical=1, High=4, else=24).
   - Sets `dueAt = new Date(Date.now() + hours * 60 * 60 * 1000)`.
   - Creates initial activity: `{ message: "Incident created", actor: ... }`.
   - Calls `Incident.create()` to persist to MongoDB.
8. **Mongoose** inserts the document into the `incidents` collection.
9. **MongoDB** acknowledges the insert and returns the document with `_id`.
10. **Controller responds** with HTTP 201 and the created incident JSON.
11. **Axios** returns the data to the React component.
12. **React** calls `refresh()` to reload incidents and stats, then shows a success notice.

---

## 7. Incident Creation Flow

```mermaid
flowchart TD
    A[User fills form in React modal] --> B[handleCreate collects FormData]
    B --> C[createIncident(data) POST /api/incidents]
    C --> D[express-validator: title, description, severity]
    D -->|Invalid| E[Return 400 validation errors]
    D -->|Valid| F[Controller: compute SLA hours]
    F --> G[Set dueAt = now + hours]
    G --> H[Incident.create() with activities array]
    H --> I[MongoDB stores document]
    I --> J[Return 201 with incident JSON]
    J --> K[React refreshes list + shows notice]
```

**Key implementation details:**

- Source: `client/src/App.jsx` lines 90-94 (`handleCreate`)
- Source: `client/src/api.js` line 10 (`createIncident`)
- Source: `server/src/routes/incidentRoutes.js` line 18 (POST route)
- Source: `server/src/controllers/incidentController.js` lines 37-48 (`createIncident` function)
- Source: `server/src/models/Incident.js` lines 9-26 (schema definition)

**SLA default logic** (controller line 40):
- If `slaHours` is provided: use that value.
- Otherwise: Critical → 1 hour, High → 4 hours, Medium/Low → 24 hours.

**Initial activity** (controller line 45): The document is created with one activity entry: `{ message: "Incident created", actor: reportedBy || "Demo User" }`.

---

## 8. Incident Status Update Flow

```mermaid
flowchart TD
    A[User clicks status button in detail modal] --> B[handleStatus(id, status)]
    B --> C[updateStatus(id, {status, actor}) PATCH /api/incidents/:id/status]
    C --> D[express-validator: status enum check]
    D -->|Invalid| E[Return 400 validation errors]
    D -->|Valid| F[Controller: findIncidentById(id)]
    F -->|Not found| G[Return 404]
    F -->|Found| H[Check if resolved incident can be reopened]
    H -->|Resolved reopen attempt| I[Return 409 conflict]
    H -->|Allowed| J[Update status + resolvedAt]
    J --> K[Push activity entry]
    K --> L[incident.save()]
    L --> M[Return updated incident JSON]
    M --> N[React refreshes detail view]
```

**Key implementation details:**

- Source: `client/src/App.jsx` lines 96-99 (`handleStatus`)
- Source: `client/src/api.js` line 11 (`updateStatus`)
- Source: `server/src/routes/incidentRoutes.js` lines 21-25 (PATCH `/:id/status`)
- Source: `server/src/controllers/incidentController.js` lines 64-85 (`changeStatus`)

**Business rules enforced:**

- A resolved incident cannot be reopened (returns HTTP 409).
- Setting status to "Resolved" sets `resolvedAt = new Date()`; otherwise `resolvedAt = null`.
- An activity entry is pushed with message `"Status changed to ${status}"` (plus optional comment).

---

## 9. Incident Activity Timeline Flow

```mermaid
flowchart TD
    A[User adds comment in detail modal] --> B[handleComment(form)]
    B --> C[addActivity(id, {message, actor}) POST /api/incidents/:id/activities]
    C --> D[express-validator: message length 2-500 chars]
    D -->|Invalid| E[Return 400]
    D -->|Valid| F[Controller: findIncidentById(id)]
    F -->|Not found| G[Return 404]
    F -->|Found| H[Push {message, actor} to activities array]
    H --> I[incident.save()]
    I --> J[Return updated incident]
    J --> K[React re-renders timeline in reverse order]
```

**Key implementation details:**

- Source: `client/src/App.jsx` lines 101-109 (`handleComment`)
- Source: `client/src/api.js` line 12 (`addActivity`)
- Source: `server/src/routes/incidentRoutes.js` lines 26-29 (POST `/:id/activities`)
- Source: `server/src/controllers/incidentController.js` lines 87-94 (`addActivity`)
- Source: `server/src/models/Incident.js` lines 3-7 (`activitySchema`)

**Activity structure:**

```json
{
  "message": "string (required, max 500 chars)",
  "actor": "string (default: 'System')",
  "createdAt": "Date (auto)"
}
```

Activities are embedded within the Incident document, not stored separately. The timeline in `App.jsx` renders them in reverse chronological order (line 206).

---

## 10. SLA and Overdue Incident Flow

### SLA calculation (backend)

Source: `server/src/controllers/incidentController.js` line 40:

```js
const hours = Number(slaHours || (severity === "Critical" ? 1 : severity === "High" ? 4 : 24));
const incident = await Incident.create({
  ...,
  slaHours: hours,
  dueAt: new Date(Date.now() + hours * 60 * 60 * 1000),
  ...
});
```

| Severity | Default SLA Hours |
|---|---|
| Critical | 1 hour |
| High | 4 hours |
| Medium | 24 hours |
| Low | 24 hours |

### Overdue detection (backend)

Source: `server/src/controllers/incidentController.js` line 113:

```js
const overdue = await Incident.countDocuments({
  status: { $ne: "Resolved" },
  dueAt: { $lt: new Date() }
});
```

### Overdue display (frontend)

Source: `client/src/App.jsx` lines 19-21:

```js
function isOverdue(item) {
  return item.status !== "Resolved" && new Date(item.dueAt) < new Date();
}
```

The table SLA column (line 161) shows:
- **Resolved**: "Met / Closed"
- **Overdue**: "Overdue" (red text)
- **Otherwise**: "On track" (green text)

### Stats aggregation

Source: `server/src/controllers/incidentController.js` lines 102-120 (`getStats`). Returns `total`, `open`, `inProgress`, `resolved`, `overdue`, `byStatus`, `bySeverity`, and `recent` incidents.

---

## 11. Technology Stack and Responsibilities

| Layer | Technology | Purpose |
|---|---|---|
| Frontend | React 18 + Vite | UI rendering, state management, API calls |
| Styling | Tailwind CSS + custom CSS | Responsive dashboard layout |
| Icons | Lucide React | UI iconography |
| HTTP Client | Axios | REST API communication |
| Backend | Node.js + Express | REST API server |
| Validation | express-validator | Input validation on all mutating routes |
| Database | MongoDB + Mongoose | Document storage and ODM |
| Environment | dotenv | Load `.env` configuration |
| Dev tooling | nodemon | Auto-restart during development |

No authentication, notification, email, or real-time (WebSocket) features are implemented.

---

## 12. Architecture Limitations

1. **No authentication or authorization**: All API endpoints are publicly accessible. Any client can create, update, or delete incidents.
2. **No client-side form validation beyond HTML5 attributes**: The React form relies entirely on server-side express-validator validation.
3. **In-memory polling every 10 seconds**: The dashboard refreshes via `setInterval`, which is not scalable for production.
4. **SLA hours validation gap**: `slaHours` can be `0`, which creates an immediately overdue incident (`dueAt` in the past).
5. **Seed script offset**: `server/src/seed.js` computes `dueAt` with `(slaHours - 2)` hours, which differs from the main controller logic.
6. **No error logging or monitoring**: Only basic error messages are returned; no structured logging or alerting.
7. **Single-instance deployment**: No clustering, load balancing, or horizontal scaling configuration.
8. **Environment dependency**: The app crashes at startup if `MONGODB_URI` is missing.
9. **Status workflow is simplified**: Incidents move Open → In Progress → Resolved only; no reopening, escalation, or assignment workflows beyond a static engineer list.

---

## File Reference Summary

| File | Role |
|---|---|
| `client/src/main.jsx` | React entry point |
| `client/src/App.jsx` | Main UI component with all state and handlers |
| `client/src/api.js` | Axios API client with all endpoint functions |
| `client/src/style.css` | Tailwind and custom styles |
| `server/src/server.js` | Express app setup, route mounting, DB connection, server start |
| `server/src/config/db.js` | `connectDB()` — MongoDB connection via Mongoose |
| `server/src/routes/incidentRoutes.js` | All 8 REST routes with express-validator middleware |
| `server/src/controllers/incidentController.js` | All controller business logic (8 handler functions) |
| `server/src/middleware/errorHandler.js` | `notFound` and `errorHandler` Express middleware |
| `server/src/utils/asyncHandler.js` | Async error wrapper for route handlers |
| `server/src/models/Incident.js` | Mongoose schema, indexes, and model export |
| `server/src/seed.js` | Seed script for demo data |