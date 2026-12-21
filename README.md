# IncidentHub
 
**An IT incident management platform that gives every incident an owner, a severity, a deadline and a history.**
 
Built with React, Vite, Node.js, Express, MongoDB and Mongoose.
 
**Demo video:** TODO add link
 
![IncidentHub Dashboard](docs/screenshots/dashboard.png)
 
## The problem
 
When incidents are reported over email and chat, three questions get hard to answer: *Who owns this? How urgent is it? Is it about to miss its deadline?* IncidentHub answers all three from one dashboard.
 
## What it does
 
| Capability | Why it matters |
|---|---|
| Create incidents against an affected service | Reports arrive in one consistent format |
| Classify as Critical, High, Medium or Low | The most urgent work stands out |
| Assign an engineer | Ownership is explicit |
| Track Open, In Progress and Resolved | Progress is visible |
| Show SLA targets and deadlines | Time pressure is visible |
| Record an activity timeline | The investigation can be followed later |
| Search, filter and view analytics | Records stay usable as they grow |
 
## Architecture
 
```mermaid
flowchart TD
    USER["IT Support Engineer"]
 
    subgraph FRONTEND["Frontend: React + Vite"]
        UI["Dashboard and Incident Pages"]
        CLIENT["API Client"]
        UI <--> CLIENT
    end
 
    subgraph BACKEND["Backend: Node.js + Express"]
        ROUTES["Routes"]
        CTRL["Controllers and Validation"]
        LOGIC["Incident and SLA Logic"]
        ROUTES --> CTRL --> LOGIC
    end
 
    subgraph DATA["Data Layer"]
        MODELS["Mongoose Models"]
        DB[("MongoDB")]
        MODELS <--> DB
    end
 
    USER <--> UI
    CLIENT <-->|"REST / JSON"| ROUTES
    LOGIC <--> MODELS
```
 
### Incident lifecycle
 
```mermaid
flowchart LR
    A["Open"] --> B["In Progress"] --> C["Resolved"]
```
 
## Screenshots
 
### Create an incident
![Create Incident](docs/screenshots/create-incident.png)
 
### Incident details and activity timeline
![Incident Details](docs/screenshots/incident-details.png)
 
### SLA monitoring
![SLA Monitoring](docs/screenshots/sla-monitoring.png)
 
## Run it locally
 
You need Node.js, npm, MongoDB and Git.
 
```bash
git clone https://github.com/YOUR_USERNAME/incidenthub-it-incident-management.git
cd incidenthub-it-incident-management
```
 
**Backend.** Create `server/.env`:
 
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
 
**Frontend.** In a second terminal, create `client/.env`:
 
```env
VITE_API_URL=http://localhost:5000/api
```
 
```bash
cd client
npm install
npm run dev
```
 
Open `http://localhost:5173`.
 
**Demo data (optional).** Run `npm run seed` inside `server`. This may replace existing incident records.
 
## Testing
 
```bash
cd server && npm test            # backend tests
cd ../client && npm run build    # production build check
```
 
| Manual check | Result |
|---|---|
| Create an incident, refresh, confirm it persists | TODO |
| Submit the form with required fields missing | TODO |
| Search and filter by severity | TODO |
| Update status and view the timeline | TODO |
| Confirm SLA deadline information | TODO |
 
## AI-assisted development with CodeZero
 
I used CodeZero to analyze the codebase and support development. I treated its suggestions as leads and checked them against the source.
 
| Area | What I found or changed | How I verified it | Evidence |
|---|---|---|---|
| Architecture | TODO | TODO | [Screenshot](docs/code0/activity-01-architecture.png) |
| Incident lifecycle | TODO | TODO | [Screenshot](docs/code0/activity-02-incident-lifecycle.png) |
| SLA logic | TODO | TODO | [Screenshot](docs/code0/activity-03-sla-analysis.png) |
| Error handling | TODO | TODO | [Screenshot](docs/code0/activity-04-error-handling.png) |
| Testing | TODO | TODO | [Screenshot](docs/code0/activity-05-testing-review.png) |
 
## Current scope and next steps
 
This is a focused prototype. In priority order, I would add:
 
1. **Authentication and role-based access**, so only permitted users can view or change incidents.
2. **SLA escalation and notifications**, so a deadline at risk reaches someone without them watching the dashboard.
3. **Security hardening**, including rate limiting and a review of input handling.
4. **Deployment, monitoring and load testing** before production use.
5. **Reporting and integrations** with monitoring tools.
 
