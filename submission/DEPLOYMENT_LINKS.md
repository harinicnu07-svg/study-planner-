# Deployment & Submission Links

> Update the live URL placeholders below **only after** deploying and testing them. No live URLs, credentials, or deployment results are fabricated here.

| Deliverable | Status | URL |
| :--- | :--- | :--- |
| **GitHub Repository** | Pushed to `main` | https://github.com/harinicnu07-svg/study-planner- |
| **Backend Deployment (Railway — Primary)** | Ready to deploy (`server/railway.json` configured; pending Railway account login & deploy) | `<PENDING: https://YOUR-RAILWAY-BACKEND-URL>` |
| **Backend Health Check** | Verified locally (`GET /api/health`) | `<PENDING: https://YOUR-RAILWAY-BACKEND-URL/api/health>` |
| **Backend Deployment (Render — Fallback)** | Preserved (`render.yaml` kept intact) | `<FALLBACK: not deployed>` |
| **Frontend Deployment (Vercel)** | Ready to deploy (`client/vercel.json` + Vite build verified) | `<PENDING: https://<app-name>.vercel.app>` |
| **Postman Collection** | Included in repo | `postman/Smart_Study_Planner.postman_collection.json` |

---

## Exact Environment Variables Required

### Backend (Railway Variables — Primary / Render — Fallback)

| Variable | Required | Purpose | Value / Guidance |
| :--- | :--- | :--- | :--- |
| `MONGO_URI` | **Yes** | MongoDB Atlas connection string targeting database **`smart_study_planner`** | `mongodb+srv://<new-db-user>:<new-strong-password>@<cluster>.mongodb.net/smart_study_planner?retryWrites=true&w=majority` |
| `JWT_SECRET` | **Yes** | Secret key for signing 7-day JWTs (server refuses to start if unset) | 32+ char cryptographically random string (do not reuse test secrets) |
| `CLIENT_URL` | **Yes** | Exact deployed Vercel frontend origin for CORS (comma-separated if multiple) | `https://<app-name>.vercel.app` |
| `NODE_ENV` | **Yes** | Production mode (suppresses stack traces on HTTP `500` errors) | `production` |
| `PORT` | Auto-injected | HTTP port Express listens on (`server.js` reads `process.env.PORT` with fallback `5000`) | Leave unset — Railway injects `PORT` automatically |

### Frontend (Vercel Environment Variables)

| Variable | Required | Purpose | Value / Guidance |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | **Yes** | Backend base URL baked into the Vite bundle at **build time** (trailing `/` or `/api` auto-stripped) | `https://YOUR-RAILWAY-BACKEND-URL` |

> **Security Reminder:**
> - Rotate your MongoDB Atlas password if it was ever exposed in chat, logs, or screenshots — **do not reuse any previously exposed database password**.
> - Never commit real `.env` files or secrets to Git. Only variable names are stored in `server/.env.example` and `client/.env.example`.

---

## 1. MongoDB Atlas Database Verification

Target database name: **`smart_study_planner`**

1. Sign in at [MongoDB Atlas](https://www.mongodb.com/atlas) and open your cluster.
2. Under **Database Access**, ensure you have a database user with a fresh, strong password (URL-encode special characters like `@`, `:`, `/`, `#`, `%` if present).
3. Under **Network Access**, allow Railway's outbound connections (`0.0.0.0/0` is standard for dynamic cloud hosting IPs; keep credentials strong).
4. Under **Connect → Drivers**, copy your `mongodb+srv://` URI and verify the database name **`smart_study_planner`** appears right before `?`:
   ```text
   mongodb+srv://<username>:<new-password>@<cluster>.mongodb.net/smart_study_planner?retryWrites=true&w=majority
   ```
5. After Railway starts, check the Railway **Deploy Logs** for:
   ```text
   MongoDB connected: <cluster-host>/smart_study_planner
   Smart Study Planner API running on port <port>
   ```
   If the log shows `/test` instead of `/smart_study_planner`, update `MONGO_URI` to include `/smart_study_planner` before `?` and redeploy.

---

## 2. Deploy Backend on Railway (Primary)

Railway config-as-code is included at [server/railway.json](../server/railway.json) (`builder: NIXPACKS`, `buildCommand: npm install`, `startCommand: npm start`, `healthcheckPath: /api/health`, `restartPolicyType: ON_FAILURE`).

### Step A: Railway Account & GitHub Connection
1. Sign in (or create an account) at [Railway](https://railway.com) using **Continue with GitHub**.
2. Authorize Railway to access `harinicnu07-svg/study-planner-` (if it does not appear, click **Configure GitHub App** in Railway and grant access to that repository).

### Step B: Create Service & Configure Root Directory
1. Click **New Project → Deploy from GitHub repo**.
2. Select **`harinicnu07-svg/study-planner-`** (branch: `main`).
3. Before or right after creation, open the service's **Settings** tab and set:
   - **Root Directory:** `server`
   - **Build Command:** `npm install` *(also declared in `server/railway.json`)*
   - **Start Command:** `npm start` *(also declared in `server/railway.json`)*
   - **Healthcheck Path:** `/api/health` *(also declared in `server/railway.json`)*

### Step C: Set Environment Variables
Open the service's **Variables** tab and add:
- `MONGO_URI` = `<your Atlas connection string with /smart_study_planner>`
- `JWT_SECRET` = `<generate a 32+ char random secret>`
  *(PowerShell helper to generate one locally without sharing it:)*
  ```powershell
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```
- `CLIENT_URL` = `<your exact Vercel frontend URL, e.g. https://<app-name>.vercel.app>` *(use `http://localhost:5173` temporarily if Vercel is not deployed yet, then update once Vercel gives you the live URL)*
- `NODE_ENV` = `production`

Do **not** manually override `PORT` — Railway injects it automatically and `server/server.js` reads `process.env.PORT`.

### Step D: Generate Public Domain & Verify
1. Open the service's **Settings → Networking → Public Networking** and click **Generate Domain**.
2. Copy the generated HTTPS URL (`https://<service-name>.up.railway.app`).
3. Open `https://<service-name>.up.railway.app/api/health` in your browser and confirm HTTP **`200`** with:
   ```json
   {
     "status": "ok",
     "service": "Smart Study Planner API",
     "timestamp": "..."
   }
   ```

---

## 3. Connect & Deploy Frontend on Vercel

Existing Vercel configuration at [client/vercel.json](../client/vercel.json) is preserved intact for SPA routing (`/(.*)` → `/index.html`).

1. Open [Vercel](https://vercel.com) → **Add New → Project** and import **`harinicnu07-svg/study-planner-`**.
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable **before** deploying:
   - `VITE_API_URL` = `https://YOUR-RAILWAY-BACKEND-URL` *(no trailing slash needed; `client/src/services/api.js` strips trailing `/` and `/api` automatically)*
4. Click **Deploy**.
5. Copy your exact Vercel production URL (`https://<app-name>.vercel.app`).
6. Return to **Railway → Service → Variables** and update `CLIENT_URL` to that exact Vercel URL (exact scheme + host, no trailing slash mismatch). Railway redeploys automatically.
7. If you ever change `VITE_API_URL` in Vercel later, trigger a **Redeploy** because Vite inlines `VITE_*` variables at build time.

---

## 4. Fallback: Deploy Backend on Render (Preserved)

The existing [render.yaml](../render.yaml) Blueprint is preserved intact as a fallback if you ever want to deploy on Render instead:
1. In [Render](https://render.com), choose **New → Blueprint** and connect `harinicnu07-svg/study-planner-`.
2. Render uses `rootDir: server`, `buildCommand: npm install`, `startCommand: npm start`, `healthCheckPath: /api/health`, `NODE_ENV=production`, and auto-generates `JWT_SECRET`.
3. Provide `MONGO_URI` and `CLIENT_URL`. *(Note: Render free tier spins down after ~15 minutes idle, causing a 30–60s cold start on the first request.)*

---

## 5. Post-Deployment Verification Checklist

Run these tests against your live Railway backend and live Vercel frontend (fresh incognito window + Postman with `baseUrl` set to `https://YOUR-RAILWAY-BACKEND-URL`):

### Backend, Health & Security
- [ ] `GET /api/health` returns HTTP `200` with `{"status":"ok",...}`
- [ ] Railway deploy logs show `MongoDB connected: <host>/smart_study_planner`
- [ ] Request from an unauthorized origin returns HTTP `403` (`not allowed by CORS policy`), not `500`
- [ ] Protected request (`GET /api/sessions` with no token) returns HTTP `401`
- [ ] Invalid login returns HTTP `401` with no stack trace exposed

### Auth, SPA Routing & Session Restore
- [ ] Opening `/dashboard` while logged out redirects to `/login`
- [ ] Direct browser refresh on `/login` and `/register` returns HTTP `200` (no Vercel `404`)
- [ ] **Register** User A → succeeds (`201`), password omitted from JSON, navigates to `/dashboard`
- [ ] Duplicate registration with User A's email returns HTTP `409`
- [ ] **Logout** clears `ssp_auth_token` from `localStorage` and redirects to `/login`
- [ ] **Login** as User A succeeds (`200`), returns JWT, loads `/dashboard`
- [ ] Direct refresh on `/dashboard`, `/sessions`, `/sessions/new`, and `/profile` returns HTTP `200` and restores User A via `GET /api/auth/me`

### Study Session CRUD, Status & Data Isolation
- [ ] **Create** study session for today → appears on `/dashboard` and `/sessions` with accurate local date & reminder badge
- [ ] Reload page → session persists from MongoDB Atlas (`smart_study_planner`)
- [ ] **Update** study session on `/sessions/:id/edit` → changes save and persist
- [ ] **Mark Completed** → status updates to `Completed`, reminder shows `Completed`, progress ring & completed minutes update
- [ ] **Mark Pending** → status reverts to `Pending`, progress percentage recalculates safely (`0%` when zero sessions exist)
- [ ] **Delete** study session via confirmation dialog → removed from UI and MongoDB Atlas
- [ ] Register **User B** and verify User B sees **0** of User A's sessions and receives HTTP `404` on `GET`, `PUT`, `PATCH /status`, and `DELETE` against User A's session ID
- [ ] Run `postman/Smart_Study_Planner.postman_collection.json` against `https://YOUR-RAILWAY-BACKEND-URL` and confirm all assertions pass
