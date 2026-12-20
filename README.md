# ApplyDesk — Internship & Job Application Tracker

ApplyDesk is a small, single-user MERN application that helps students and job seekers manage internship and job applications in one place instead of tracking them across email, spreadsheets and notes. It was prepared for the Frigga Cloud Software Developer Intern technical assessment.

## Features

- Dashboard showing total applications, active applications, interviews and offers.
- Application pipeline with stage distribution (Applied, Interview, Offer, Rejected).
- Create, view, edit and delete applications with a deletion confirmation.
- Search by company, role, location or notes; filter by status and sort by date, company or follow-up.
- Schedule follow-up dates, view active follow-ups and identify overdue actions.
- Client-side form checks, server-side validation, consistent API errors and loading/empty states.
- Responsive layout, local development configuration and optional fictional demo data.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, CSS, Lucide React |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Tests | Node.js built-in test runner; isolated repository double; real MongoDB integration suite |
| Development | VS Code, npm workspaces, Git |

## Architecture

```mermaid
flowchart LR
  A[React UI] -->|JSON HTTP requests| B[Express API routes]
  B --> C[Validation service]
  C --> D[Application repository]
  D --> E[Mongoose model]
  E --> F[(MongoDB)]
```

Vite proxies /api to the Express server during local development. For a production build, Express serves the compiled React assets and the API from the same origin. The repository interface separates storage operations from HTTP handling and makes isolated API tests possible.

### Project structure

```
ApplyDesk/
├── client/
│   ├── src/
│   │   ├── App.jsx          # Dashboard, table, form, delete dialog
│   │   ├── api.js           # API requests
│   │   ├── utils.js         # Status/date/form helpers
│   │   ├── styles.css       # Responsive styling
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── index.js         # Database connection and server startup
│   │   ├── app.js           # Express setup and error handling
│   │   ├── models/Application.js
│   │   ├── routes/applications.js
│   │   ├── services/        # Storage, validation, sample records
│   │   └── seed.js
│   ├── test/                # Validation, API and MongoDB tests
│   └── .env.example
├── docs/
├── package.json
└── package-lock.json
```

## Setup and run

### Requirements

- Node.js 20.19+ (Node 22 or 24 LTS recommended) and npm.
- A running local MongoDB Community Server or a MongoDB Atlas database.
- VS Code and Git.

Open the extracted **ApplyDesk** folder in VS Code, and open a terminal in that folder.

1. Install dependencies:

   ```bash
   npm ci
   ```

2. Copy the environment template.

   **Windows PowerShell**

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

   **macOS/Linux**

   ```bash
   cp server/.env.example server/.env
   ```

3. Set the MongoDB connection string in `server/.env`. For local MongoDB, the supplied example works if MongoDB is running on port 27017. For Atlas, use its connection URI with your own database user/password and IP access configuration. Never commit the password or .env file.

   ```ini
   MONGODB_URI=mongodb://127.0.0.1:27017/applydesk
   PORT=5000
   ```

4. Optional: seed six **fictional** applications. The seed script skips a nonempty database.

   ```bash
   npm run seed
   ```

5. Start both the API and frontend:

   ```bash
   npm run dev
   ```

6. Open **http://localhost:5173** in your browser. API health: **http://localhost:5000/api/health**.

The frontend proxy expects port 5000. If you change the PORT value, also update the target in client/vite.config.js.

### Production build

```bash
npm run build
npm start
```

Open http://localhost:5000. MongoDB is still required.

### Temporary UI preview (NOT the MERN submission)

```bash
npm run demo
```

Open http://localhost:5000. This uses the same React UI and Express routes with a test repository and sample data. Changes are temporary, there is no database connection and the health endpoint correctly reports disconnected. Use this only to explore the UI without MongoDB. Stop the demo before running the real application.

## API endpoints

Base path: /api

| Method | Path | Success | Description |
|---|---|---|---|
| GET | /health | 200 | Database connection status (503 when disconnected) |
| GET | /applications | 200 | List applications |
| GET | /applications/:id | 200 | Retrieve one record |
| POST | /applications | 201 | Create application |
| PUT | /applications/:id | 200 | Update editable fields |
| DELETE | /applications/:id | 204 | Delete application |

The POST and PUT body has these editable fields:

```json
{
  "company": "Example Labs",
  "role": "Software Developer Intern",
  "location": "Hyderabad",
  "mode": "Hybrid",
  "status": "Applied",
  "appliedDate": "2026-12-17",
  "followUpDate": "2026-12-22",
  "url": "https://example.com",
  "notes": "Submitted application through the careers portal."
}
```

Company, role, status, mode and applied date are required. A follow-up date is optional, but cannot precede the applied date. The server rejects unknown fields, invalid enum values, malformed dates, non-HTTP links and overlong strings. Error responses contain a message and, for validation failures, field-level errors.

## Testing and debugging

```bash
npm test
npm run test:integration
npm run build
```

- `npm test` runs eight validation tests and eight API tests against an isolated repository test double. It validates routes and HTTP responses without claiming MongoDB persistence.
- `npm run test:integration` starts a disposable real MongoDB process using mongodb-memory-server and verifies database operations. First run may require downloading a MongoDB binary. It does not use your personal database.
- `npm run build` verifies the React production build.
- Optional browser testing: run `npx playwright install chromium` once, then `npm run test:ui` to exercise dashboard, CRUD, filtering, follow-ups, and mobile width with the isolated test repository.
- [Test results and manual verification plan](docs/TESTING.md) includes observed results and checks to complete on the candidate's computer.

## Screenshots / demonstration

The following are actual screenshots of the temporary preview with fictional data (not proof of MongoDB persistence).

![Dashboard](docs/dashboard.png)

![Add application form](docs/add-application.png)

[Mobile screenshot](docs/mobile.png)

See the [demo checklist](docs/DEMONSTRATION.md) to capture the real MongoDB-backed workflow.

## AI development experience (Code0)

The initial scaffold was prepared with ChatGPT. The assessment explicitly requires using the Code0 VS Code extension and documenting 3–5 genuine activities, including what was independently verified and the outcome. No Code0 session is claimed here.

Install [Code0](https://marketplace.visualstudio.com/items?itemName=frigga.code0), complete the activities in [docs/CODE0-LOG.md](docs/CODE0-LOG.md), and replace this paragraph with a concise factual account or link to your completed log before submission. Do not claim any activity or test that you did not personally perform.

## Known limitations

- Intended for a single user's local assessment/demo, without login, roles or multi-user data isolation. Do not deploy publicly with private application data without adding authentication, authorization and production security controls.
- Records are fetched together and filtered in the browser. Pagination/server-side search would be appropriate for a large collection.
- Follow-up dates are visual reminders; the application does not send emails or push notifications.
- No job-board integration or automatic job scraping.
- Real MongoDB startup was blocked in the initial build environment. The provided real-database integration tests need to be run on a machine where MongoDB can start.
