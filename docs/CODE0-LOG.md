# Code0 development log — complete before submission

The assessment requires 3–5 development activities using the Code0 VS Code extension. These are **suggested tasks**, not claims that Code0 was already used.

## Setup
1. Open the ApplyDesk project in VS Code.
2. Open Extensions (Ctrl+Shift+X) and search for **Code0** by Frigga Cloud. Install the correct extension and complete any sign-in if required.
3. Run these tasks yourself. Save Code0's actual responses or screenshots when appropriate. Do not send credentials, MongoDB URIs containing passwords or private information.
4. Document what Code0 suggested, what you modified or kept, how you verified it and the final outcome.

## Activity 1 — Understand backend architecture
- Open: server/src/routes/applications.js and server/src/services/applicationRepository.js
- Suggested prompt: "Explain the request flow for creating and updating an application. Identify any missing validation or error handling, without rewriting the code."
- Independent verification: Trace POST /api/applications through validation and the repository; run the relevant tests.
- What Code0 suggested: **[fill after using Code0]**
- What I independently verified: **[fill]**
- Changes / final outcome: **[fill]**

## Activity 2 — Review React form
- Open: client/src/App.jsx and client/src/api.js
- Suggested prompt: "Review the application form for error states, loading behaviour and usability. Suggest one targeted improvement."
- Independent verification: Open Add application, submit valid data, edit a record and intentionally trigger a validation failure. Review any code change before accepting it.
- What Code0 suggested: **[fill]**
- What I independently verified: **[fill]**
- Changes / final outcome: **[fill]**

## Activity 3 — Check MongoDB persistence
- Open: server/src/models/Application.js and server/src/services/applicationRepository.js
- Suggested prompt: "Review how MongoDB records are created, retrieved, updated and deleted. Explain how I can independently verify that changes persist after restarting the application."
- Independent verification: Run the real app with MongoDB, create a record, restart the API, refresh the UI, edit the record and delete it. Run npm run test:integration.
- What Code0 suggested: **[fill]**
- What I independently verified: **[fill]**
- Changes / final outcome: **[fill]**

## Activity 4 — Testing and debugging
- Open: server/test/unit.test.js and server/test/api.test.js
- Suggested prompt: "Review these validation and API tests. Suggest one additional edge case and explain its expected result."
- Independent verification: Write or review the proposed extra test, run npm test, and record the actual output.
- What Code0 suggested: **[fill]**
- What I independently verified: **[fill]**
- Changes / final outcome: **[fill]**

After completing at least three activities, update the README's Code0 section with real results. If no code change was needed, explain why and what you tested. Be prepared to discuss each activity in the interview.
