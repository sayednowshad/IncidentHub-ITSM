# IncidentHub – IT Incident Management Platform

<div align="center">

# IncidentHub

### A MERN Stack-Based IT Incident Management Platform

*A centralized platform for reporting, tracking, assigning, and managing IT incidents with severity classification, SLA monitoring, and investigation history.*

![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST_API-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-ODM-880000?style=for-the-badge)

**Technical Assessment:** MERN Stack Software Development Assignment  
**Development Tool:** CodeZero

</div>

---

## 1. Project Overview

IncidentHub is an internal IT incident management platform designed to help IT support teams manage technical issues through a centralized application.

In many organizations, IT incidents are reported through emails, messages, or separate communication channels. This can make it difficult to track issue ownership, monitor resolution progress, and identify incidents that are approaching or exceeding their expected resolution time.

IncidentHub provides a centralized interface where incidents can be created, assigned, categorized, monitored, and updated throughout their lifecycle.

The application brings incident information, severity levels, service details, SLA deadlines, and investigation activities together in one place.

### Problem Statement

- Incident information can become scattered across different communication channels.
- Support teams may find it difficult to track incident ownership.
- There may be limited visibility into incident severity and resolution progress.
- SLA deadlines can be difficult to monitor manually.
- Investigation updates and incident history need a centralized record.

### Proposed Solution

IncidentHub addresses these problems through a centralized incident management dashboard with incident tracking, assignment, severity classification, SLA visibility, and activity history.

---

## 2. Key Features and Use Cases

| Feature | Description | Use Case |
|---|---|---|
| Incident Dashboard | Displays incident statistics and an overview of current incidents. | Helps support teams understand the current incident situation. |
| Incident Creation | Allows users to report new IT incidents with relevant details. | Records technical issues in a structured format. |
| Severity Classification | Categorizes incidents as Critical, High, Medium, or Low. | Helps identify incidents according to their impact and urgency. |
| Service Categorization | Associates incidents with the affected service. | Helps identify which technical service is experiencing problems. |
| Engineer Assignment | Assigns incidents to responsible engineers. | Establishes ownership and responsibility. |
| Incident Status Tracking | Tracks incidents through Open, In Progress, and Resolved states. | Helps teams monitor resolution progress. |
| Search and Filtering | Supports finding incidents using available search and filter options. | Makes incident management easier as records increase. |
| SLA Monitoring | Displays SLA targets and deadline-related information. | Helps identify incidents that require timely attention. |
| Activity Timeline | Maintains investigation updates and activity history. | Provides visibility into the actions taken during incident resolution. |
| Incident Analytics | Provides an overview of incident-related information. | Helps support teams understand incident distribution and trends. |

---

## 3. Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| Frontend | React.js | User interface and component-based development |
| Frontend Build Tool | Vite | Development server and production build |
| Programming Language | JavaScript | Frontend and backend application logic |
| Backend Runtime | Node.js | Server-side JavaScript execution |
| Backend Framework | Express.js | REST API development and request handling |
| Database | MongoDB | Persistent incident data storage |
| ODM | Mongoose | MongoDB schema modeling and database operations |
| API Communication | HTTP / REST | Communication between frontend and backend |
| Development Tool | CodeZero | Repository analysis and AI-assisted development activities |
| API Testing | [Add actual tool used] | API request and response verification |
| Version Control | Git | Source code version management |
| Repository Hosting | GitHub | Public project repository and documentation |

---

## 4. System Architecture

IncidentHub follows a client-server architecture using the MERN technology stack.

The React frontend handles user interactions and communicates with the Express backend through HTTP requests. The backend processes incoming requests, executes application logic, interacts with MongoDB through Mongoose, and returns responses to the frontend.

### 4.1 High-Level Architecture

```mermaid
flowchart TD
    USER["IT Support Engineer"]

    subgraph FRONTEND["Frontend - React + Vite"]
        UI["React User Interface"]
        COMPONENTS["Pages and Components"]
        API_CLIENT["API Client / HTTP Requests"]
        UI --> COMPONENTS
        COMPONENTS --> API_CLIENT
    end

    subgraph BACKEND["Backend - Node.js + Express"]
        SERVER["Express Server"]
        ROUTES["API Routes"]
        CONTROLLER["Controllers"]
        LOGIC["Application Logic"]
        SERVER --> ROUTES
        ROUTES --> CONTROLLER
        CONTROLLER --> LOGIC
    end

    subgraph DATABASE["Database Layer"]
        MONGOOSE["Mongoose Models"]
        DB[("MongoDB")]
        MONGOOSE --> DB
    end

    USER --> UI
    API_CLIENT -->|"HTTP Request"| SERVER
    LOGIC --> MONGOOSE
    MONGOOSE -->|"Database Result"| LOGIC
    LOGIC -->|"API Response"| API_CLIENT
    API_CLIENT --> UI
```

### 4.2 Frontend Architecture and Flow

The frontend is developed using React and Vite. It provides the interface through which users interact with the incident management system.

```mermaid
flowchart TD
    USER["User"]
    APP["React Application"]
    PAGE["Dashboard / Incident Pages"]
    ACTION["User Action"]
    STATE["Component State"]
    API["API Client"]
    DISPLAY["Updated UI"]

    USER --> APP
    APP --> PAGE
    PAGE --> ACTION
    ACTION --> STATE
    STATE --> API
    API -->|"Response Data"| STATE
    STATE --> DISPLAY
```

**Frontend responsibilities:**

- Display the incident dashboard.
- Collect incident information through forms.
- Display incident details and status.
- Support searching and filtering.
- Display SLA-related information.
- Present incident activity history.
- Update the interface using API response data.

### 4.3 Backend Architecture and Flow

The backend is developed using Node.js and Express.js. It receives HTTP requests, directs them through the API routes, processes application logic, and communicates with the database.

```mermaid
flowchart TD
    REQUEST["Incoming HTTP Request"]
    SERVER["Express Server"]
    MIDDLEWARE["Middleware"]
    ROUTE["API Route"]
    CONTROLLER["Controller"]
    VALIDATION["Request Validation"]
    SERVICE["Application Logic"]
    MODEL["Mongoose Model"]
    RESPONSE["HTTP Response"]

    REQUEST --> SERVER
    SERVER --> MIDDLEWARE
    MIDDLEWARE --> ROUTE
    ROUTE --> CONTROLLER
    CONTROLLER --> VALIDATION
    VALIDATION --> SERVICE
    SERVICE --> MODEL
    MODEL --> SERVICE
    SERVICE --> RESPONSE
```

**Backend responsibilities:**

- Receive and process frontend API requests.
- Route requests to the appropriate controllers.
- Handle incident-related operations.
- Validate incoming data where implemented.
- Execute SLA and incident-related business logic.
- Communicate with MongoDB through Mongoose.
- Return appropriate HTTP responses.

### 4.4 Database Architecture and Flow

MongoDB is used for persistent storage. Mongoose provides the application-level data modeling and database interaction layer.

```mermaid
flowchart TD
    CONTROLLER["Backend Controller"]
    MODEL["Mongoose Model"]
    QUERY["Database Operation"]
    DB[("MongoDB Database")]
    RESULT["Database Result"]
    RESPONSE["Controller Response"]

    CONTROLLER --> MODEL
    MODEL --> QUERY
    QUERY --> DB
    DB --> RESULT
    RESULT --> MODEL
    MODEL --> RESPONSE
```

**Database responsibilities:**

- Store incident records.
- Maintain incident details and status information.
- Store assignment and SLA-related data.
- Maintain investigation activity records.
- Retrieve incident information for dashboard and detail views.

### 4.5 Error Handling Flow

The application handles errors across the request-processing path. The exact response depends on the validation, controller, and error-handling implementation.

```mermaid
flowchart TD
    REQUEST["Incoming Request"]
    MIDDLEWARE["Express Middleware"]
    ROUTE["API Route"]
    CONTROLLER["Controller Processing"]
    VALIDATION{"Input Valid?"}
    DATABASE{"Database Operation Successful?"}
    SUCCESS["Success Response"]
    VALIDATION_ERROR["Validation Error Response"]
    SERVER_ERROR["Processing / Server Error"]
    DB_ERROR["Database Error Response"]
    FRONTEND["Frontend Receives Response"]
    UI["Display Result or Error"]

    REQUEST --> MIDDLEWARE
    MIDDLEWARE --> ROUTE
    ROUTE --> CONTROLLER
    CONTROLLER --> VALIDATION

    VALIDATION -->|No| VALIDATION_ERROR
    VALIDATION -->|Yes| DATABASE

    DATABASE -->|Yes| SUCCESS
    DATABASE -->|No| DB_ERROR

    CONTROLLER -->|"Unexpected Exception"| SERVER_ERROR

    SUCCESS --> FRONTEND
    VALIDATION_ERROR --> FRONTEND
    DB_ERROR --> FRONTEND
    SERVER_ERROR --> FRONTEND

    FRONTEND --> UI
```

**Error-handling responsibilities:**

- Handle invalid or incomplete request data.
- Handle errors during incident processing.
- Handle database operation failures.
- Return HTTP responses to the frontend.
- Allow the frontend to display operation results or errors.

---

## 5. Application Features – Screenshots

The following screenshots demonstrate the actual application interface and its main functionality.

> Replace the image paths below with your actual screenshots.

### 5.1 Dashboard

![IncidentHub Dashboard](docs/screenshots/dashboard.png)

### 5.2 Create Incident

![Create Incident](docs/screenshots/create-incident.png)

### 5.3 Incident Details

![Incident Details](docs/screenshots/incident-details.png)

### 5.4 Incident Activity Timeline

![Incident Activity Timeline](docs/screenshots/activity-timeline.png)

### 5.5 Search and Filtering

![Incident Search and Filtering](docs/screenshots/search-filter.png)

### 5.6 SLA Monitoring

![SLA Monitoring](docs/screenshots/sla-monitoring.png)

---

## 6. Installation and Execution

### Prerequisites

Make sure the following tools are installed:

- Node.js and npm
- MongoDB
- Git
- A code editor such as Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/incidenthub-it-incident-management.git
cd incidenthub-it-incident-management
```

### Step 2: Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/incidenthub
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

### Step 3: Frontend Setup

Open a separate terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` directory:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### Step 4: Optional Demo Data

To insert sample incident records, run the seed command from the server directory:

```bash
npm run seed
```

**Note:** The seed script may replace existing incident records. Use it only when you intend to reset the demo data.

---

## 7. Testing and Verification

The application should be verified through backend tests, frontend build validation, and manual functional checks.

### 7.1 Backend Tests

Run from the `server` directory:

```bash
npm test
```

### 7.2 Frontend Production Build

Run from the `client` directory:

```bash
npm run build
```

### 7.3 Manual Verification Checklist

| Test Scenario | Expected Result | Result |
|---|---|---|
| Dashboard loading | Dashboard information is displayed. | [Record result] |
| Create incident | New incident is saved and displayed. | [Record result] |
| Required field validation | Invalid input is handled appropriately. | [Record result] |
| Incident search | Matching incidents are displayed. | [Record result] |
| Severity filtering | Incidents are filtered by severity. | [Record result] |
| Status update | Incident status is updated. | [Record result] |
| Activity timeline | Investigation activity is displayed. | [Record result] |
| SLA information | SLA deadline information is displayed. | [Record result] |
| Data persistence | Saved incident data remains after refreshing. | [Record result] |

Only mark a test as passed after actually performing it.

---

## 8. Known Limitations

The current version is a focused incident management prototype. The following are areas that may require further development:

- **Authentication and Authorization:** User login, role-based access, and permission management are not included in the current scope.
- **Real-Time Notifications:** Automated email, SMS, or push notifications are not implemented.
- **External Integrations:** Integration with enterprise monitoring and ticketing platforms is not included.
- **Advanced Analytics:** More detailed reporting, historical trends, and export functionality could be added.
- **Scalability:** Production deployment would require additional performance testing, monitoring, and infrastructure planning.
- **Security Hardening:** Production usage would require a complete security review, including authentication, authorization, rate limiting, and input-handling controls.

---

## 9. AI-Assisted Development – CodeZero

CodeZero was used as the mandatory AI-assisted development tool during the development and analysis of IncidentHub.

The purpose was to understand the existing codebase, investigate application behavior, review implementation decisions, and support documentation.

AI-generated suggestions were treated as development assistance, not as proof of correctness. Relevant findings were reviewed against the source code and verified independently.

### 9.1 Development Activities

The following activities document the CodeZero workflow. Retain only activities actually performed and update each outcome with the real result.

#### Activity 01 – Repository Architecture Analysis

**Objective:** Understand the overall architecture and the responsibilities of the frontend, backend, and database layers.

**How CodeZero helped:**
- Assisted in identifying the application structure.
- Helped trace the communication between React, Express, and MongoDB.
- Supported the creation of the architecture documentation and Mermaid diagrams.

**Independent verification:**
- Reviewed the actual project directories and source files.
- Checked the frontend API integration and backend request flow.
- Compared the generated architecture with the implementation.

**Outcome:** [Record the actual documentation or findings completed.]

**Evidence:** `docs/code0/activity-01-architecture.png`

#### Activity 02 – Incident Lifecycle Analysis

**Objective:** Understand how an incident moves through the application, from creation to status updates and resolution.

**How CodeZero helped:**
- Assisted in tracing incident-related requests.
- Helped identify the relevant frontend and backend responsibilities.
- Highlighted areas to inspect in the incident lifecycle.

**Independent verification:**
- Followed the actual incident creation and update flow.
- Reviewed the relevant controller and model logic.
- Checked the behavior through the running application.

**Outcome:** [Record the actual findings and verified behavior.]

**Evidence:** `docs/code0/activity-02-incident-lifecycle.png`

#### Activity 03 – SLA Logic Review

**Objective:** Examine how SLA targets, deadlines, and overdue information are handled.

**How CodeZero helped:**
- Assisted in understanding the SLA-related implementation.
- Helped identify relevant calculation logic and possible edge cases.
- Suggested areas that required closer review.

**Independent verification:**
- Reviewed the actual SLA calculation implementation.
- Checked deadline-related behavior against the source code.
- Verified the relevant scenarios in the application or tests.

**Outcome:** [Record the actual findings or changes.]

**Evidence:** `docs/code0/activity-03-sla-analysis.png`

#### Activity 04 – Validation and Error-Handling Review

**Objective:** Review how invalid requests and processing failures are handled.

**How CodeZero helped:**
- Assisted in identifying validation and error-handling paths.
- Helped review potential failure scenarios.
- Provided suggestions for improving request reliability.

**Independent verification:**
- Inspected the actual middleware, routes, and controllers.
- Checked the application's response to invalid input.
- Reviewed any suggested changes before accepting them.

**Outcome:** [Record the actual findings or implemented improvements.]

**Evidence:** `docs/code0/activity-04-error-handling.png`

#### Activity 05 – Testing and Reliability Review

**Objective:** Identify important test scenarios and areas that need additional verification.

**How CodeZero helped:**
- Assisted in reviewing the existing test coverage.
- Suggested additional scenarios for incident operations.
- Helped identify possible edge cases.

**Independent verification:**
- Ran the available backend tests.
- Ran the frontend production build.
- Checked the relevant application behavior manually.

**Outcome:** [Record actual test results and remaining gaps.]

**Evidence:** `docs/code0/activity-05-testing-review.png`

### 9.2 CodeZero Evidence Gallery

The following images provide evidence of the AI-assisted development activities.

| Activity | Evidence |
|---|---|
| Architecture Analysis | `docs/code0/activity-01-architecture.png` |
| Incident Lifecycle | `docs/code0/activity-02-incident-lifecycle.png` |
| SLA Analysis | `docs/code0/activity-03-sla-analysis.png` |
| Error-Handling Review | `docs/code0/activity-04-error-handling.png` |
| Testing and Reliability | `docs/code0/activity-05-testing-review.png` |

> Evidence should show the actual CodeZero prompts, responses, analysis, or relevant code changes. Do not use recreated or fabricated screenshots.

---

## 10. Project Demonstration

A short demonstration video is provided to show the main IncidentHub workflow.

**Demo Video:** [Add your demonstration video link here]

The demonstration should cover:

1. Opening the IncidentHub dashboard.
2. Creating a new incident.
3. Viewing the incident in the dashboard or incident list.
4. Opening incident details.
5. Updating its status.
6. Adding or viewing an activity update.
7. Reviewing SLA-related information.

---

## 11. Future Improvements

Potential improvements for future versions include:

- Authentication and role-based access control.
- Real-time incident notifications.
- Engineer workload and assignment management.
- Advanced SLA escalation workflows.
- Incident analytics and downloadable reports.
- Integration with external monitoring systems.
- Deployment with production monitoring and logging.

---

## 12. Repository Structure

```text
incidenthub/
│
├── client/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── server/
│   ├── src/
│   ├── package.json
│   └── ...
│
├── docs/
│   ├── ARCHITECTURE.md
│   ├── screenshots/
│   │   ├── dashboard.png
│   │   ├── create-incident.png
│   │   ├── incident-details.png
│   │   ├── activity-timeline.png
│   │   ├── search-filter.png
│   │   └── sla-monitoring.png
│   │
│   └── code0/
│       ├── activity-01-architecture.png
│       ├── activity-02-incident-lifecycle.png
│       ├── activity-03-sla-analysis.png
│       ├── activity-04-error-handling.png
│       └── activity-05-testing-review.png
│
├── .gitignore
└── README.md
```

*The structure above is a documentation guide. Keep only files and directories that actually exist in your repository.*

---

## 13. Author and Repository

**Project:** IncidentHub – IT Incident Management Platform  
**Assignment:** MERN Stack Software Development Assessment  
**Repository:** [GitHub Repository](https://github.com/YOUR_USERNAME/incidenthub-it-incident-management)

---

<div align="center">

### Built with React, Node.js, Express, and MongoDB

**IncidentHub – Bringing IT incident management into one place.**

</div>
