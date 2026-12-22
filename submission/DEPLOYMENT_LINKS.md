# Deployment & Submission Links

> Update the placeholders below **only after** connecting your personal MongoDB Atlas, GitHub, Render, and Vercel accounts and testing the live URLs. No URLs, credentials, or deployment outcomes are fabricated here.

| Deliverable | Status | URL |
| :--- | :--- | :--- |
| **GitHub Repository** | Local commit created on `main`; push blocked (`403` — authenticated as `ashish1207kh`) | https://github.com/harinicnu07-svg/study-planner- |
| **Frontend Deployment (Vercel)** | Ready to deploy (`client/vercel.json` + Vite build verified) | `<PENDING: https://<app-name>.vercel.app>` |
| **Backend Deployment (Render)** | Ready to deploy (`render.yaml` + `server/` verified locally) | `<PENDING: https://<service-name>.onrender.com>` |
| **Backend Health Check** | Verified locally (`GET /api/health`) | `<PENDING: https://<service-name>.onrender.com/api/health>` |
| **Postman Collection** | Included in repo | `postman/Smart_Study_Planner.postman_collection.json` |

---

## Exact Environment Variables Required

### Backend (`server/.env` locally / Render Environment Variables in production)

| Variable | Required | Purpose | Example / Value |
| :--- | :--- | :--- | :--- |
| `PORT` | Local / auto on Render | HTTP port Express binds to (`5000` default) | Render injects automatically (usually `10000`) |
| `MONGO_URI` | **Yes** | MongoDB Atlas connection string | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/smart_study_planner?retryWrites=true&w=majority` |
| `JWT_SECRET` | **Yes** | Signing key for 7-day JWTs (server refuses to start if unset) | 32+ char cryptographically random string (`generateValue: true` in `render.yaml`) |
| `CLIENT_URL` | **Yes** | Comma-separated allowed browser origin(s) for CORS (no trailing slash needed) | `https://<app-name>.vercel.app` (or `https://<app-name>.vercel.app,http://localhost:5173`) |
| `NODE_ENV` | Recommended in prod | Suppresses error stack traces in HTTP 500 JSON responses | `production` (pre-set in `render.yaml`) |

### Frontend (`client/.env` locally / Vercel Environment Variables in production)

| Variable | Required | Purpose | Example / Value |
| :--- | :--- | :--- | :--- |
| `VITE_API_URL` | **Yes** | Backend base URL baked into the bundle at **build time** (trailing `/` or `/api` auto-stripped) | `https://<service-name>.onrender.com` |

> **Security note:** `server/.env.example` and `client/.env.example` contain variable names only (`PORT`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, `VITE_API_URL`). Never commit real `.env` files or secrets to Git.

---

## Step-by-Step Deployment Guide

### 1. MongoDB Atlas Setup (Free M0 Cluster)
1. Sign in at [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with a strong password (avoid unescaped special characters like `@` or `:` in the password, or URL-encode them).
3. Under **Network Access**, add `0.0.0.0/0` so Render's dynamic outbound IPs can connect (protected by your strong database credentials).
4. Click **Connect → Drivers** and copy the `mongodb+srv://...` connection string, adding `/smart_study_planner` before `?retryWrites=true&w=majority`.

### 2. Commit and Push to GitHub
First create an empty repository on GitHub (do **not** initialize it with a README or `.gitignore`), then run inside `O:\smart-study-planner`:

```powershell
Set-Location O:\smart-study-planner

# Set your Git display name (currently unset in local git config)
git config user.name "Your Full Name"

# Stage files and confirm NO .env, node_modules, or dist/ files appear
git add .
git status --short

# Create initial commit on main
git commit -m "Initial commit: Smart Study Planner MERN application"

# Connect to your GitHub repository and push
git remote add origin https://github.com/<your-username>/smart-study-planner.git
git branch -M main
git push -u origin main
```

### 3. Deploy Backend on Render (Free Web Service)

**Option A — Render Blueprint (`render.yaml` included at repo root):**
1. In [Render](https://render.com), select **New → Blueprint** and connect your GitHub repository.
2. Render automatically reads [render.yaml](../render.yaml) (`rootDir: server`, `buildCommand: npm install`, `startCommand: npm start`, `healthCheckPath: /api/health`, `NODE_ENV=production`, auto-generated `JWT_SECRET`).
3. Fill in the two prompted variables:
   - `MONGO_URI` = your MongoDB Atlas connection string
   - `CLIENT_URL` = temporary `http://localhost:5173` (update to your exact Vercel URL after Step 4)
4. Click **Apply** and wait for the deploy to finish.

**Option B — Manual Render Web Service:**
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Health Check Path:** `/api/health`
- **Environment Variables:** `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`

**Verify backend:** Open `https://<service-name>.onrender.com/api/health` and confirm HTTP `200` with `{"status":"ok","service":"Smart Study Planner API",...}`.

> **Cold-start note:** Render's free tier spins down after ~15 minutes of inactivity. The first request after sleep may take 30–60 seconds to wake up.

### 4. Deploy Frontend on Vercel
1. In [Vercel](https://vercel.com), click **Add New → Project** and import your GitHub repository.
2. Configure:
   - **Root Directory:** `client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add Environment Variable (before deploying):
   - `VITE_API_URL` = `https://<service-name>.onrender.com` *(exact Render URL, no trailing slash)*
4. Click **Deploy**. SPA fallback routing for direct navigation and browser refreshes is already configured in [client/vercel.json](../client/vercel.json) (and [client/public/_redirects](../client/public/_redirects) if using Netlify).
5. **Important — Sync CORS:** Copy your exact Vercel production URL (`https://<app-name>.vercel.app`) and set `CLIENT_URL` on Render to that exact origin (no trailing slash mismatch). Render will redeploy automatically.
6. If you ever change `VITE_API_URL` in Vercel later, trigger a **Redeploy** because Vite bakes `VITE_*` variables into the static bundle at build time.

---

## Live Deployment Verification Checklist

Run these checks on the live deployed URLs in a fresh incognito browser window (and with Postman against `https://<service-name>.onrender.com`):

### Backend & Security
- [ ] `GET /api/health` returns `200` `{ status: "ok" }`
- [ ] Request from an unauthorized origin returns `403` CORS policy error (not `500`)
- [ ] Protected endpoint `GET /api/sessions` without token returns `401`
- [ ] Invalid login returns `401` with clear message; no stack trace exposed in production responses

### Authentication & Routing (SPA + Protected Routes)
- [ ] Opening `/dashboard` directly while logged out redirects to `/login`
- [ ] Refreshing `/login` and `/register` directly returns HTTP `200` (not Vercel `404`)
- [ ] **Register** User A → creates account in Atlas, omits password from response, navigates to `/dashboard`
- [ ] Attempting to register the same email again shows duplicate email error (`409`)
- [ ] **Logout** clears `ssp_auth_token` from `localStorage` and redirects to `/login`
- [ ] **Login** as User A succeeds and loads `/dashboard`
- [ ] Direct browser refresh on `/dashboard`, `/sessions`, `/sessions/new`, and `/profile` returns HTTP `200` and restores the authenticated user via `GET /api/auth/me`
- [ ] Unknown route (e.g. `/does-not-exist`) displays the in-app 404 page

### Study Session CRUD, Reminders & Progress
- [ ] **Create** a session for today → appears on `/dashboard` and `/sessions` with accurate local date & reminder badge (`Upcoming` / `Due Now` / `Overdue`)
- [ ] Reload page → newly created session persists from MongoDB Atlas
- [ ] **Update** session via `/sessions/:id/edit` → edited fields save and persist
- [ ] **Mark Complete** → status becomes `Completed`, reminder badge shows `Completed`, progress ring and completed minutes update accurately
- [ ] **Mark Pending** → reverts status to `Pending`, progress percentage recalculates safely (and returns `0%` with zero sessions)
- [ ] **Delete** session via confirmation modal → removed from UI and MongoDB Atlas

### Cross-User Data Isolation
- [ ] Register **User B** in a second incognito window (or Postman)
- [ ] Verify User B sees **0** of User A's sessions on `/dashboard` and `/sessions`
- [ ] Attempt `GET`, `PUT`, `PATCH /status`, and `DELETE` on User A's session ID using User B's JWT in Postman → all return `404`
- [ ] Confirm User A's session remains intact in User A's account
- [ ] Import `postman/Smart_Study_Planner.postman_collection.json`, set `baseUrl` to `https://<service-name>.onrender.com`, and verify all collection assertions pass

*(Note: After finishing live verification, delete any temporary test accounts/sessions or keep a dedicated safe demo account if required for faculty evaluation.)*
