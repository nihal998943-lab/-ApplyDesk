# Testing

## Initial verification (19 December 2026)

| Check | Actual result |
|---|---|
| Dependency installation | Successful |
| React/Vite production build | Passed |
| Validation tests | 8 passed |
| Express API tests with isolated in-memory repository | 8 passed |
| Browser UI workflow using isolated test repository | Passed: dashboard, create, search, edit, status filter, cancel deletion, confirm deletion, follow-up navigation, mobile width; no uncaught browser errors |
| Real MongoDB integration tests | Blocked: MongoDB startup terminated with an OS-level “Operation not permitted” error before the test cases executed |

During browser testing the mobile layout initially expanded to the table width. The grid sizing and table scroll container were corrected; a repeat check at 390px confirmed that the document width remained 390px. The form labels and dialog accessible names were also strengthened during testing.

Run `npx playwright install chromium` and `npm run test:ui` to repeat the browser workflow with the temporary repository. The initial screenshots in docs/ show the preview, not real database persistence.

The API tests exercise the actual Express middleware, router, validation and HTTP responses, with storage replaced by a small test double. They do not demonstrate real persistence. The scaffold includes a separate suite that exercises the real Mongoose model and MongoDB.

## Manual checks to perform using the real MERN app

Record the actual result (Pass/Fail) and a screenshot or response as appropriate.

| ID | Workflow | Expected result | Candidate result |
|---|---|---|---|
| M01 | Open dashboard | Applications and counts load without errors | Pending |
| M02 | Add application with company/role/date | New record appears; total and status counts change | Pending |
| M03 | Restart API then refresh | New record persists in MongoDB | Pending |
| M04 | Edit record status to Interview | Status badge and dashboard change | Pending |
| M05 | Search by company | Matching rows only | Pending |
| M06 | Filter status and sort | Correct records/order | Pending |
| M07 | Leave required company blank | Submission prevented / error shown | Pending |
| M08 | Send invalid status through direct API call | HTTP 400 with field error | Pending |
| M09 | Set follow-up earlier than applied date | Validation prevents save | Pending |
| M10 | Schedule follow-up | Appears in active follow-ups page | Pending |
| M11 | Cancel deletion | Existing record remains | Pending |
| M12 | Confirm deletion | Record disappears and stays deleted after refresh | Pending |
| M13 | Stop backend and reload | Error displayed; retry available | Pending |
| M14 | Open at mobile width | Cards reflow, table horizontally scrolls within panel | Pending |
| M15 | Run real MongoDB integration suite | Database integration tests pass | Pending |

## Troubleshooting

- API cannot start: check the local MongoDB service or the Atlas connection URI and network access settings.
- MongoDB integration test cannot download/start: verify network access and whether your operating system can run mongod. A local MongoDB installation is needed for the normal app if not using Atlas.
- Vite cannot reach API: ensure port 5000 is free and the backend is running. Keep the Vite proxy target in sync with the configured API port.
- Port 5000 occupied: stop the other process or change the PORT and update the Vite proxy.
- Never commit .env files, credentials, node_modules or build output.
