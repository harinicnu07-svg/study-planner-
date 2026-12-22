# Smart Study Planner

A full-stack **MERN** academic productivity web application that enables students to plan study sessions, track daily completion progress, and monitor local-time in-app reminders with secure JWT-based authentication.

---

## 1. Project Overview

**Smart Study Planner** provides every registered student with a private, responsive study workspace powered by React, Node.js, Express, and MongoDB. Users can schedule study blocks by subject, topic, date, duration, and reminder time; monitor real-time reminder classifications without UTC timezone drift; toggle sessions between `Pending` and `Completed`; and measure daily completion rates through CSS-only progress indicators.

---

## 2. Problem Statement

Students frequently rely on scattered notebooks, generic to-do lists, or static spreadsheets that do not distinguish between subjects, study durations, daily schedules, and time-sensitive reminders. Furthermore, simple web planners often break across time zones because UTC date conversions misclassify sessions as yesterday or overdue. A dedicated, secure, full-stack academic study planner solves these problems by combining persistent user-isolated storage, local-time reminder classification, and automatic daily progress calculation.

---

## 3. Objectives

- Build a modular, maintainable MERN stack application following REST API best practices.
- Secure user accounts with `bcrypt` password hashing and stateless JSON Web Token (`JWT`) authentication.
- Enforce strict database-level ownership so users can never access or modify another user's study sessions.
- Implement accurate in-app reminder classifications (`UPCOMING`, `DUE NOW`, `OVERDUE`, `COMPLETED`) using consistent local date and time comparisons.
- Calculate daily completion metrics safely (including zero-session states) using CSS-only visual progress indicators.
- Document and verify all backend endpoints via Postman and prepare the application for free-tier cloud deployment.

---

## 4. Features

- **Authentication & Authorization**: Registration, login, duplicate email prevention, password visibility toggles, protected routes, automatic token expiry handling, and clean logout.
- **Dashboard Overview**: Personalized greeting, today's local date, summary KPI cards (total sessions, completed, pending, completed minutes), daily progress tracker, live reminder summary, and today's study schedule.
- **Full Study Session CRUD**: Create, read, update, and delete study sessions with client-side and server-side validation.
- **Status Toggling**: One-click toggle between `Pending` and `Completed` (`PATCH /api/sessions/:id/status`).
- **Search & Filter**: Filter sessions by text search (subject or topic), completion status, or live reminder classification.
- **In-App Reminder System** (no email/SMS/push notifications):
  - **DUE NOW**: Pending session scheduled today whose reminder time has arrived and whose study window is still active.
  - **OVERDUE**: Pending session from a past date, or scheduled today after its reminder window (`reminderTime + duration`) has passed.
  - **COMPLETED**: Session marked as `Completed`.
  - **UPCOMING**: Pending session scheduled in the future (later today or a future date).
- **Daily Progress Tracker**: Formula `(Completed Sessions ÷ Total Sessions) × 100` with safe zero-session handling (`0%`), rendered with semantic native `<progress>` rings and bars styled purely with CSS.
- **Responsive Hogwarts Edition UI/UX**: Deep obsidian-plum sidebar contrasting with a warm aged-parchment workspace, crimson wax-seal actions, burnished gold accents, house-coded status badges (Slytherin Emerald, Hufflepuff Amber, Gryffindor Scarlet, Ravenclaw Sapphire), native `<dialog>` delete confirmation, accessible mobile slide-out navigation drawer, loading/error states, and toast notifications.

---

## 5. Technology Stack

| Layer | Technology |
| :--- | :--- |
| Frontend | React.js (Vite), React Router, Fetch API (`async/await`), CSS Custom Properties |
| Backend | Node.js, Express.js |
| Database | MongoDB / MongoDB Atlas |
| ODM | Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`) |
| Password Security | `bcrypt` |
| API Testing | Postman (v2.1 collection included) |
| Version Control | Git & GitHub |
| Hosting | Railway (backend primary), Render (`render.yaml` fallback), Vercel (frontend) |

---

## 6. Project Folder Structure

```text
smart-study-planner/
├── client/
│   ├── public/
│   │   ├── _redirects
│   │   └── favicon.svg
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── AppLayout.jsx
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── Icons.jsx
│   │   │   ├── LoadingSpinner.jsx
│   │   │   ├── ProgressBar.jsx
│   │   │   ├── ProgressRing.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── SessionCard.jsx
│   │   │   ├── SessionForm.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── Toast.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── hooks/
│   │   │   ├── useCurrentTime.js
│   │   │   └── useDocumentTitle.js
│   │   ├── pages/
│   │   │   ├── AddSessionPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── EditSessionPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── NotFoundPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── SessionsPage.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── styles/
│   │   │   ├── app.css
│   │   │   ├── auth.css
│   │   │   ├── global.css
│   │   │   └── tokens.css
│   │   ├── utils/
│   │   │   └── dateUtils.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── sessionController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   │   ├── StudySession.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   └── sessionRoutes.js
│   ├── scripts/
│   │   └── verifyApi.js
│   ├── utils/
│   │   ├── dateUtils.js
│   │   └── generateToken.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── postman/
│   └── Smart_Study_Planner.postman_collection.json
├── submission/
│   ├── screenshots/
│   ├── AI_USAGE_DOCUMENTATION.md
│   ├── DEPLOYMENT_LINKS.md
│   ├── Smart_Study_Planner.postman_collection.json
│   └── SUBMISSION_CHECKLIST.md
├── .gitignore
├── package.json
└── README.md
```

---

## 7. Installation Instructions

### Prerequisites
- Node.js v18+ and npm
- A MongoDB Atlas cluster (or local MongoDB instance)

### Steps
1. **Clone the repository**
   ```bash
   git clone <your-github-repository-url>
   cd smart-study-planner
   ```
2. **Install dependencies**
   ```bash
   npm run install:all
   ```
   *(On Windows PowerShell where script signing disables `npm.ps1`, use `npm.cmd`.)*
3. **Configure environment variables**
   - Copy `server/.env.example` to `server/.env` and fill in your values.
   - Copy `client/.env.example` to `client/.env` and set `VITE_API_URL`.
4. **Run the backend server** (default: `http://localhost:5000`)
   ```bash
   npm run dev:server
   ```
5. **Run the frontend app** (default: `http://localhost:5173`)
   ```bash
   npm run dev:client
   ```
6. **Build frontend for production**
   ```bash
   npm run build
   ```
7. **Run automated API verification** (with server running)
   ```bash
   JWT_SECRET=<your-secret> npm run test:api
   ```

---

## 8. Environment Variable Names

### Server (`server/.env`)
- `PORT`
- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL` *(comma-separated allowed origins, e.g. `http://localhost:5173`)*

### Client (`client/.env`)
- `VITE_API_URL` *(backend base URL, e.g. `http://localhost:5000`)*

> `.env` files are excluded via `.gitignore`. Only variable names are committed in `.env.example`.

---

## 9. API Endpoints

### Health
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Server health check |

### Authentication
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register user (`name`, `email`, `password`, optional `confirmPassword`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/auth/me` | Bearer JWT | Return current authenticated user profile (without password) |

### Study Sessions (All Protected)
| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/sessions` | Bearer JWT | Create a study session owned by the logged-in user |
| `GET` | `/api/sessions` | Bearer JWT | Retrieve logged-in user's sessions (supports `?status=`, `?date=`, `?search=`) |
| `GET` | `/api/sessions/today` | Bearer JWT | Retrieve today's sessions and computed progress summary (supports `?date=YYYY-MM-DD`) |
| `GET` | `/api/sessions/:id` | Bearer JWT | Retrieve a single session owned by the logged-in user |
| `PUT` | `/api/sessions/:id` | Bearer JWT | Update all editable fields of a user-owned session |
| `PATCH` | `/api/sessions/:id/status` | Bearer JWT | Toggle completion status (`Pending` or `Completed`) |
| `DELETE` | `/api/sessions/:id` | Bearer JWT | Delete a user-owned session |

Import `postman/Smart_Study_Planner.postman_collection.json` into Postman to run all 13+ test scenarios including duplicate email checks, invalid credentials, unauthorized requests, and cross-user isolation tests.

---

## 10. Authentication Explanation

1. **Registration**: Input is validated on both client and server. Emails are normalized to lowercase and checked for uniqueness. The `User` model hashes passwords with `bcrypt` (`10` salt rounds) in a Mongoose `pre('save')` hook before persistence.
2. **Login**: The API explicitly selects the hidden `password` field, compares the submitted password with `bcrypt.compare()`, and signs a 7-day JWT containing `{ id: user._id }`.
3. **Protected Requests**: The React `api.js` client attaches `Authorization: Bearer <token>` to every protected request. `authMiddleware.js` verifies the signature, rejects expired tokens with `401` (`code: 'TOKEN_EXPIRED'`), loads the user without the password hash, and attaches `req.user`.
4. **Ownership Enforcement**: Every session query scopes by `{ user: req.user._id }`, preventing cross-user read, edit, toggle, or delete attempts (returns `404` when missing or owned by another user).
5. **Logout & Expiry**: Logging out or receiving an expired-token `401` clears `localStorage`, resets React auth state, and redirects to `/login`.

---

## 11. Database Schema Explanation

### `User` Collection (`server/models/User.js`)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `name` | `String` | Required, trimmed, 2–100 chars |
| `email` | `String` | Required, unique, lowercase, valid email regex |
| `password` | `String` | Required, min 6 chars, hashed via `bcrypt`, `select: false` |
| `createdAt` / `updatedAt` | `Date` | Automatic Mongoose timestamps |

### `StudySession` Collection (`server/models/StudySession.js`)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `subject` | `String` | Required, trimmed, 1–100 chars |
| `topic` | `String` | Required, trimmed, 1–160 chars |
| `studyDate` | `Date` | Required, stored at `12:00:00 UTC` from validated `YYYY-MM-DD` to avoid UTC day-drift |
| `duration` | `Number` | Required, finite number `> 0` and `<= 1440` minutes |
| `reminderTime` | `String` | Required, 24-hour `HH:mm` format |
| `status` | `String` | Required, enum `Pending` \| `Completed`, default `Pending` |
| `user` | `ObjectId` | Ref `'User'`, required, indexed |
| `createdAt` / `updatedAt` | `Date` | Automatic Mongoose timestamps |

Compound index: `{ user: 1, studyDate: 1, reminderTime: 1 }`.

---

## 12. Deployment Links

See [submission/DEPLOYMENT_LINKS.md](submission/DEPLOYMENT_LINKS.md) for the live deployment checklist and step-by-step MongoDB Atlas, Railway (primary), Render (fallback), and Vercel instructions.

- **GitHub Repository**: https://github.com/harinicnu07-svg/study-planner-
- **Frontend Live URL**: *Pending deployment*
- **Backend Live URL**: *Pending deployment*

> Note: A public demo login is intentionally omitted until a dedicated demo account is created on the deployed Atlas database.

---

## 13. Screenshots

Captured from the live running application inside `submission/screenshots/`:

| Screen | File |
| :--- | :--- |
| Login Page | `submission/screenshots/01-login.png` |
| Registration Page | `submission/screenshots/02-register.png` |
| Dashboard & Daily Progress Summary | `submission/screenshots/03-dashboard.png` |
| Add Study Session | `submission/screenshots/04-add-session.png` |
| Session Management | `submission/screenshots/05-sessions.png` |
| Profile / Daily Progress Detail | `submission/screenshots/06-profile.png` |
| Mobile Responsive Dashboard (`390px`) | `submission/screenshots/07-dashboard-mobile.png` |

---

## 14. AI-Assisted Development Details

Full prompt logs and verification notes are documented in [submission/AI_USAGE_DOCUMENTATION.md](submission/AI_USAGE_DOCUMENTATION.md):

1. **Backend Code Generation**: Prompted for secure Express REST APIs with MongoDB, Mongoose, and JWT authentication.
2. **Debugging**: Prompted to identify and fix authentication, API integration, and local date-time handling issues.
3. **Documentation**: Prompted to generate a comprehensive README, API reference, and deployment instructions.

---

## 15. How AI-Generated Code Was Verified and Corrected

- **Dependency Security Audit**: Ran `npm audit --omit=dev`, caught critical advisories in the older MongoDB driver bundled with Mongoose 8.12, upgraded Mongoose to `9.x`, and updated `pre('save')` in `User.js` to pure async/await (zero production vulnerabilities).
- **Route Ordering & Ownership**: Confirmed `/api/sessions/today` precedes `/:id` and verified cross-user isolation tests reject foreign session IDs.
- **Timezone Safety**: Unit-tested `dateUtils.js` across past, future, exact-minute, active-window, overdue, completed, and zero-session cases.
- **Live End-to-End Verification**: Tested all backend REST endpoints against a real MongoDB process and verified frontend build, UI workflows, responsive layout, and captured screenshots.
