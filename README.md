<div align="center">

# ⚡ IncidentHub: IT Incident Management Platform ⚡

### A MERN Stack-Based IT Incident Management Platform

"A centralized platform for reporting, tracking, assigning, and managing IT incidents with severity classification, SLA monitoring, and investigation history."

![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Build_Tool-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Runtime-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-REST_API-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-ODM-880000?style=for-the-badge)

</div>

---

<div align="center">
    
## 1. Overview
*"IncidentHub is an internal tool for IT support teams to log, assign and resolve incidents in one place."*

## 2. The Problem
*"Incidents arrive through email and chat, then get buried."*<br>
*"Ownership is unclear, updates are scattered, and SLA breaches are often noticed too late."*

## 3. The Solution
*"One dashboard where every incident has:"*

**1. An owner:** The engineer responsible for it<br>
**2. A priority:** Critical, High, Medium or Low<br>
**3. A status:** Open, In Progress or Resolved<br>
**4. A deadline:** SLA targets you can see<br>
**5. A history:** every investigation update on a timeline

</div>


<div align="center">

## 4. Key Features

| Feature | What it does | Why it matters |
|:---|:---|:---|
| **Dashboard** | Shows current incidents and key counts | See what needs attention |
| **Incident Logging** | Records a new issue with its details | Nothing gets lost in chat |
| **Severity** | Marks it Critical, High, Medium or Low | Urgent issues come first |
| **Affected Service** | Tags the service with the problem | Know what is impacted |
| **Assignment** | Gives the incident to an engineer | One clear owner |
| **Status Tracking** | Open, In Progress, Resolved | Know where each issue stands |
| **Search & Filter** | Finds incidents quickly | Less scrolling |
| **SLA Monitoring** | Shows targets and deadlines | Spot delays early |
| **Activity Timeline** | Logs investigation updates | Easy handover between engineers |
| **Analytics** | Summarizes incident data | Spot patterns and trouble areas |

</div>

---

<div align="center">
<h2 align="center"><b>4.2 Engineering Approach</b></h2>

<h3 align="center"><b>1. SOLID Principles: Practical Application</b></h3>

*The project follows modular design practices inspired by SOLID principles to improve code organization and maintainability.*

| Principle | Practical Application |
|---|---|
| Single Responsibility (SRP) | Separating API routes, controllers, and database models based on their responsibilities. |
| Open/Closed (OCP) | Keeping incident-related functionality modular so new features can be added with minimal changes to existing code. |
| Liskov Substitution (LSP) | Maintaining consistent interfaces and expected behavior when interchangeable implementations are introduced. |
| Interface Segregation (ISP) | Keeping module dependencies focused on the specific functionality they require. |
| Dependency Inversion (DIP) | Keeping business logic from depending unnecessarily on low-level infrastructure details. |

<h3 align="center"><b>2. Scaling Strategy (Planned)</b></h3>

Horizontal scaling is the preferred path: run more API instances as traffic grows.
**1. Why:** incident traffic can spike during outages, and extra instances share the load
**2. Reliability:** if one instance fails, others can keep serving requests
**Next steps:** keep the API stateless, add a load balancer, index common queries and load test

    
</div>

---
<div align="center">

## 5. Tech Stack

| Layer | Technology | Role |
|:---|:---|:---|
| **Frontend** | React + Vite | Builds the UI, with fast dev and production builds |
| **Backend** | Node.js + Express | Runs the server and REST API |
| **Database** | MongoDB + Mongoose | Stores and models incident data |
| **Language** | JavaScript | One language across frontend and backend |
| **Version Control** | Git + GitHub | Tracks changes and hosts the code |
| **AI Assistance** | CodeZero | Code analysis and development support |

</div>

---

<h2 align="center"><b> 6. System Architecture</b></h2>

<h3 align="center"><b> 1. High-Level View</b></h3>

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

<h3 align="center"><b> 2. Frontend Flow</b></h3>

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

<h3 align="center"><b>3. Backend Flow</b></h3>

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

<h3 align="center"><b>4. Database Flow</b></h3>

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

<h3 align="center"><b>5. Error Handling</b></h3>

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

---


<h2 align="center"> <b> 5. Application Features - Screenshots</b> </h2>

<h3 align="center"> <b> 1.Dashboard </b> </h3>
<table>
  <tr>
    <th width="50%">1.</th>
    <th width="50%">2. </th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/b485fbce-ffbf-4693-a6d6-330415c333c9" alt="Dashboard 1" /></td>
    <td><img src="https://github.com/user-attachments/assets/57167cc6-6c12-4f6a-a136-09dfe139aa0b" alt="Dashboard 2" /></td>
  </tr>
  <tr>
    <th>3. </th>
    <th>4. </th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/f235e48c-fd70-44ff-8dab-8681b586ee27" alt="Dashboard 3" /></td>
    <td><img src="https://github.com/user-attachments/assets/a22385dc-0cb9-451e-9636-0b8e24ae95af" alt="Dashboard 4" /></td>
  </tr>
</table>

<h3 align="center"><b>2. Activity Timeline </b></h3>
<table align="center">
  <tr>
    <th>Activity Timeline View</th>
  </tr>
  <tr>
    <td align="center">
      <img width="600" src="https://github.com/user-attachments/assets/84c1502c-fe2b-4775-8540-5b6bb0fa3a18" alt="Activity Timeline" />
    </td>
  </tr>
</table>

<h3 align="center"><b> 3. MongoDB Data </b> </h3>
<table>
  <tr>
    <th width="50%">1. Mongo Shell</th>
    <th width="50%">2. Database View</th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/d2630ffb-e350-46d4-ab34-b92eed693c97" alt="Mongo Shell" /></td>
    <td><img src="https://github.com/user-attachments/assets/bf9954ea-827a-42b7-9891-a27b3c176c4e" alt="Database view" /></td>
  </tr>
  <tr>
    <th colspan="2">3. Database View</th>
  </tr>
  <tr>
    <td colspan="2" align="center"><img width="70%" src="https://github.com/user-attachments/assets/e490be37-f9aa-442a-9ec1-b760037b5c08" alt="Database view 2" /></td>
  </tr>
</table>

<h3 align="center"><b> 4. Development with CodeZero </b> </h3>
<table>
  <tr>
    <th width="50%">1. </th>
    <th width="50%">2. </th>
  </tr>
  <tr>
    <td><img src="https://github.com/user-attachments/assets/6cbd666c-0185-4614-be9b-c356db9f2e0d" alt="CodeZero 1" /></td>
    <td><img src="https://github.com/user-attachments/assets/53dbbbfa-8865-47f6-956f-5459284ebd40" alt="CodeZero 2" /></td>
  </tr>
  <tr>
    <th colspan="2">3.</th>
  </tr>
  <tr>
    <td colspan="2" align="center"><img width="70%" src="https://github.com/user-attachments/assets/7e482daf-d83a-4244-b692-4a6d401ed478" alt="CodeZero 3" /></td>
  </tr>
</table>


<h2 align="center"><b> 7. Getting Started</b> </h2>

**You need:** Node.js, npm, MongoDB and Git.

**1. Clone**

```bash
git clone https://github.com/YOUR_USERNAME/incidenthub-it-incident-management.git
cd incidenthub-it-incident-management
```

**2. Backend** (create `server/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/incidenthub
CLIENT_URL=http://localhost:5173
```

```bash
cd server
npm install
npm run dev
```

**3. Frontend** (new terminal, create `client/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173`

**Demo data (optional):** run `npm run seed` in `server`. It may replace existing records.

<h2 align="center"><b>8. Testing</b></h2>

```bash
cd server && npm test            # backend tests
cd ../client && npm run build    # production build
```

**Manual checks:** create an incident, search and filter, update status, view the timeline and SLA, then refresh to confirm data is saved.

<h2 align="center"><b> 9. AI-Assisted Development</b></h2>

CodeZero supported these areas. Its suggestions were checked against the source code.

- **Architecture:** tracing the React, Express and MongoDB flow
- **Incident lifecycle:** reviewing creation and status updates
- **SLA logic:** examining deadlines and edge cases
- **Error handling:** reviewing validation and failure paths
- **Testing:** identifying test scenarios

<h2 align="center"><b> 10. Limitations and Roadmap</b></h2>

- Login and role-based access
- Real-time notifications and SLA escalation
- Security hardening, including rate limiting
- Advanced reports and external integrations
- Monitoring and load testing

<h2 align="center"><b> 11. Project Structure</b></h2>

```text
incidenthub/
├── client/      # React + Vite
├── server/      # Node.js + Express
├── .gitignore
└── README.md
```

<p align="center"><b>IncidentHub: IT incident management in one place.</b></p>
