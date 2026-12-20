# ApplyDesk — Internship & Job Application Tracker

ApplyDesk is a full-stack MERN application designed to help students and job seekers organise, manage and track internship and job applications.

This project was developed for the Frigga Cloud Software Developer Intern technical assessment.

## Problem Statement

Students and job seekers often apply to multiple companies and struggle to track application statuses, interview schedules and follow-up dates across emails, notes and spreadsheets.

ApplyDesk solves this problem by providing a centralised application tracking dashboard.

## Features

- Interactive dashboard with application statistics.
- Create, view, update and delete applications.
- Track Applied, Interview, Offer and Rejected statuses.
- Search applications by company, role, location or notes.
- Filter applications by status.
- Sort applications by date, company or follow-up date.
- Manage follow-up schedules and overdue actions.
- Client-side and server-side input validation.
- Error handling and loading states.
- Responsive desktop and mobile interface.
- Persistent MongoDB database storage.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite, CSS, Lucide React |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Testing | Node.js Test Runner, MongoDB Memory Server, Playwright |
| Development | VS Code, Git, npm |
| AI Development Tools | ChatGPT, Code0 |

## Application Architecture

```mermaid
flowchart LR
    A[React Frontend] -->|HTTP Requests| B[Express API]
    B --> C[Validation Service]
    C --> D[Application Repository]
    D --> E[Mongoose Model]
    E --> F[(MongoDB Database)]
```

The frontend communicates with the Express backend through REST APIs. The backend validates incoming requests and uses Mongoose to perform database operations.

The repository pattern separates database logic from API routes, improving maintainability and testability.

## Project Structure

```text
ApplyDesk/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── api.js
│   │   ├── utils.js
│   │   ├── styles.css
│   │   └── main.jsx
│   ├── index.html
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── index.js
│   │   ├── app.js
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   └── seed.js
│   ├── test/
│   └── .env.example
├── docs/
├── .gitignore
├── README.md
├── package.json
└── package-lock.json
```

## Installation and Setup

### Prerequisites

- Node.js 20.19 or higher
- npm
- MongoDB Community Server or MongoDB Atlas
- Git
- Visual Studio Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/nihal998943-lab/-ApplyDesk.git
cd -ApplyDesk
```

### Step 2: Install Dependencies

```bash
npm ci
```

### Step 3: Configure Environment Variables

Create a file named `.env` inside the server folder.

```env
MONGODB_URI=mongodb://127.0.0.1:27017/applydesk
PORT=5000
```

Alternatively, copy the provided environment template.

Windows Command Prompt:

```cmd
copy server\.env.example server\.env
```

Windows PowerShell:

```powershell
Copy-Item server/.env.example server/.env
```

macOS/Linux:

```bash
cp server/.env.example server/.env
```

Ensure MongoDB is running before starting the application.

Do not commit database credentials or the `.env` file.

### Step 4: Insert Sample Data (Optional)

```bash
npm run seed
```

This command inserts six fictional application records if the database is empty.

### Step 5: Run the Application

```bash
npm run dev
```

Frontend:

http://localhost:5173

Backend API:

http://localhost:5000

API health check:

http://localhost:5000/api/health

## API Documentation

Base URL: `/api`

| Method | Endpoint | Status | Description |
|---|---|---|---|
| GET | /health | 200 | Check database connectivity |
| GET | /applications | 200 | Retrieve all applications |
| GET | /applications/:id | 200 | Retrieve a single application |
| POST | /applications | 201 | Create an application |
| PUT | /applications/:id | 200 | Update an application |
| DELETE | /applications/:id | 204 | Delete an application |

### Example Request Body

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

## Validation and Error Handling

The application implements:

- Required field validation.
- Input length restrictions.
- Valid application status and work mode checks.
- Calendar date validation.
- Follow-up date validation.
- HTTP and HTTPS URL validation.
- MongoDB ObjectId validation.
- Unknown field rejection.
- Invalid JSON handling.
- Resource not found handling.
- Centralised Express error handling.

HTTP status codes include 200, 201, 204, 400, 404, 413, 500 and 503.

## Testing

The application was tested on Windows with MongoDB installed and running.

| Test Category | Passed | Failed |
|---|---:|---:|
| Unit validation tests | 8 | 0 |
| Express API tests | 8 | 0 |
| MongoDB integration tests | 9 | 0 |
| Total | 25 | 0 |

**Automated test success rate: 100%**

### Run Unit and API Tests

```bash
npm test
```

### Run MongoDB Integration Tests

```bash
npm run test:integration
```

The integration suite uses an isolated MongoDB instance to verify database persistence without affecting the application's existing records.

### Run Browser Workflow Tests

```bash
npx playwright install chromium
npm run test:ui
```

The browser tests use an isolated test repository and verify core UI workflows.

### Production Build

```bash
npm run build
```

The production build completed successfully.

To start the production application:

```bash
npm start
```

Open http://localhost:5000.

Additional testing details are available in [TESTING.md](docs/TESTING.md).

## Screenshots

The following screenshots show the application preview using fictional demonstration records.

### Dashboard

![Dashboard](docs/dashboard.png)

### Add Application

![Add Application](docs/add-application.png)

### Mobile View

![Mobile View](docs/mobile.png)

## AI Development Experience — Code0

The initial application scaffold was prepared with assistance from ChatGPT.

The Code0 VS Code extension was connected to the project's GitHub repository and used to analyse the Express API architecture, dependency injection, request validation and error-handling mechanisms.

The backend review identified potential validation improvements. Existing validation behaviour was evaluated against the application requirements and successful automated test results.

The project was independently verified by running the unit tests, API tests, MongoDB integration tests and production build.

Detailed Code0 activities, suggestions, independent verification and outcomes are documented in:

[Code0 Development Activity Log](docs/CODE0-LOG.md)

## Known Limitations

- Designed for single-user local application tracking.
- User authentication and multi-user data isolation are not implemented.
- Search and filtering are performed on the frontend.
- Follow-up reminders are displayed in the dashboard rather than sent through email.
- Third-party job portal integration is not implemented.

## Future Enhancements

- User registration and authentication.
- Multi-user support.
- Email notifications for upcoming follow-ups.
- Server-side pagination and filtering.
- Application analytics and reporting.
- Cloud deployment.

## GitHub Repository

https://github.com/nihal998943-lab/-ApplyDesk

## Author

**Mattaparthi Nihal Sri Krishna**

Frigga Cloud — Software Developer Intern Technical Assessment
