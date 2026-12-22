# AI-Assisted Development Documentation
## Smart Study Planner (MERN Stack)

This document records three concrete AI-assisted tasks performed during the development of the Smart Study Planner application, the prompts used, and how every generated artifact was reviewed, tested, and corrected.

---

### Task 1: Backend Code Generation

**Prompt Used:**
> "Create secure Express REST APIs for a study planner using MongoDB, Mongoose and JWT authentication."

**What Was Generated:**
- Mongoose schemas and models for `User` and `StudySession` with strict validation, timestamps, and password-hashing hooks (`server/models/User.js`, `server/models/StudySession.js`).
- JWT authentication middleware (`server/middleware/authMiddleware.js`) and centralized error handler (`server/middleware/errorMiddleware.js`).
- Auth endpoints (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`) and protected Study Session CRUD/status endpoints (`POST /api/sessions`, `GET /api/sessions`, `GET /api/sessions/today`, `GET /api/sessions/:id`, `PUT /api/sessions/:id`, `PATCH /api/sessions/:id/status`, `DELETE /api/sessions/:id`).

**Verification & Corrections Made:**
- Verified that `npm audit --omit=dev` flagged critical vulnerabilities in the older `mongodb` driver transitive dependency shipped with Mongoose 8.12; upgraded Mongoose to the latest patched major version (`mongoose@9.x`) and removed the deprecated callback `next()` parameter from the async `pre('save')` password-hashing hook in `server/models/User.js`.
- Verified `GET /api/sessions/today` is registered **before** `GET /api/sessions/:id` in `server/routes/sessionRoutes.js` so Express does not treat `"today"` as an ObjectId.
- Confirmed `select: false` on `User.password` and explicit `toSafeObject()` transforms ensure bcrypt hashes are never returned in any API response.
- Verified ownership enforcement (`{ _id: id, user: req.user._id }`) on every read, update, status toggle, and delete route via automated API tests and cross-user isolation checks in Postman (`postman/Smart_Study_Planner.postman_collection.json`).

---

### Task 2: Debugging & Date-Time Handling

**Prompt Used:**
> "Identify and fix errors in my MERN application, especially authentication, API integration and date-time handling."

**What Was Identified & Fixed:**
1. **UTC-to-Local Date Drift Bug Prevention:**
   - Using `new Date("YYYY-MM-DD")` parses date strings as UTC midnight, which can shift calendar dates backward or forward depending on the user's time zone and cause `/api/sessions/today` and reminder statuses to misclassify sessions.
   - **Fix:** Built dedicated helpers in `server/utils/dateUtils.js` and `client/src/utils/dateUtils.js`. Calendar dates are validated strictly (rejecting nonexistent dates like `2026-02-30`), stored at `12:00:00 UTC` with an explicit `dateKey` (`YYYY-MM-DD`), queried via the client's local date (`GET /api/sessions/today?date=YYYY-MM-DD`), and compared locally using year/month/day/minute arithmetic (`UPCOMING`, `DUE NOW`, `OVERDUE`, `COMPLETED`).
2. **Expired Token Handling:**
   - **Fix:** Updated `server/middleware/authMiddleware.js` to return `{ code: 'TOKEN_EXPIRED' }` on `TokenExpiredError`. Wired a global `401` handler in `client/src/services/api.js` and `client/src/context/AuthContext.jsx` that clears `localStorage`, redirects to `/login`, and displays a clear warning banner explaining that the session expired.
3. **Zero-Session Division Safety:**
   - **Fix:** Handled `totalSessions === 0` explicitly in both `server/utils/dateUtils.js` and `client/src/utils/dateUtils.js` so completion percentage safely evaluates to `0%` instead of `NaN`.
4. **Windows PowerShell Script Execution & Native Module Check:**
   - Verified `npm.cmd` execution on Windows PowerShell where script signing disables `npm.ps1`, and verified `bcrypt@6.0.0` loads properly on Node.js v24.

**Verification:**
- Unit-tested reminder classification across all edge cases (past date, future date, exact reminder minute, active duration window, expired window, completed override, zero sessions, and 12-hour clock formatting) in `unitTestDateUtils.mjs`.
- Executed end-to-end REST API checks against a live MongoDB instance covering registration, duplicate rejection, login, invalid credentials, CRUD, status toggling, expired JWTs, malformed ObjectIds, and cross-user isolation.

---

### Task 3: Documentation & API Specification

**Prompt Used:**
> "Generate a professional README for my MERN Smart Study Planner project, including installation, API endpoints and deployment instructions."

**What Was Generated:**
- Complete academic submission `README.md` covering project overview, problem statement, objectives, features, MERN stack, folder structure, local setup, environment variable names, API reference table, JWT authentication flow, Mongoose schema details, deployment guide, screenshot links, and AI-assisted development verification notes.
- Importable Postman v2.1 collection (`postman/Smart_Study_Planner.postman_collection.json`) with pre-request local date scripts and automated test assertions for every required scenario.
- Submission deliverables checklist (`submission/SUBMISSION_CHECKLIST.md`) and deployment status tracker (`submission/DEPLOYMENT_LINKS.md`).

**Verification & Corrections Made:**
- Cross-checked every route path, HTTP method, status code, JSON field name, and environment variable name (`PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `VITE_API_URL`) against the actual source files.
- Verified `.env.example` files contain variable names only (no secrets) and confirmed `.gitignore` excludes `.env`, `node_modules/`, and `dist/`.
- Avoided fabricating live deployment URLs or unverified demo credentials in the README; documented exact deployment steps and placeholders to be filled once deployed with real Atlas and hosting accounts.
