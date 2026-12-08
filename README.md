# SwiftParcel Courier Booking & Tracking System

University AWDF (ITUE301) Practical Examination Project.

SwiftParcel is a full-stack courier booking and parcel tracking application built with React, Node.js, Express.js, and MongoDB.

## Technology Stack

- **Frontend:** React (JavaScript), Vite, React Router DOM, Axios, Plain CSS
- **Backend:** Node.js, Express.js (ES Modules), Mongoose, CORS, dotenv, bcrypt, jsonwebtoken, node-cache
- **Database:** MongoDB

## Installation

### 1. Frontend Setup

```bash
cd frontend
npm install
```

### 2. Backend Setup

```bash
cd backend
npm install
```

## Running the Application

### Frontend Startup (Port 5173)

```bash
cd frontend
npm run dev
```

Additional frontend scripts:

```bash
cd frontend
npm run lint
npm run build
```

### Backend Startup (Port 5000)

Using npm:

```bash
cd backend
npm start
```

Or directly with Node.js:

```bash
cd backend
node server.js
```

## Environment Variable Configuration

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env` and configure:

```env
VITE_API_URL=http://localhost:5000/api/v1
```

### Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and configure:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_your_secret
```

> Replace `MONGO_URI` with your MongoDB Atlas connection string if using a cloud database, and generate a strong random value for `JWT_SECRET`.

---

## Examination Tasks

### Task 1: React Component Architecture, Routing and State

Implemented the client-side React architecture using functional components, `useState`, `useContext`, props, React Router DOM, and separate plain CSS stylesheets (no inline CSS in JSX):

- **Authentication Context (`frontend/src/context/AuthContext.jsx`):** Exposes `{ customer, token, role, login, logout }` with `localStorage` persistence (`swiftparcel_auth`) and password stripping.
- **Route Protection (`frontend/src/components/ProtectedRoute.jsx`):** Redirects unauthenticated users to `/` and non-agent users accessing `/agent` to `/my-parcels`.
- **Navigation (`frontend/src/components/NavBar.jsx` & `NavBar.css`):** Responsive dark-navy navbar with active route highlighting, protected `<Link>` navigation, `Agent Panel` link for agents only, logged-in user name, and logout redirect.
- **Presentational Card (`frontend/src/components/ParcelCard.jsx` & `ParcelCard.css`):** Displays tracking ID, destination city, weight, service type, charge, coloured status pill badges (`booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), conditional `EXPRESS` tag, and conditional `Cancel` action.
- **Pages:**
  - `LoginPage` (`/`): Controlled login form with validation and temporary Task 1 dev-only controls for testing `customer` and `agent` roles.
  - `BookParcelPage` (`/book`): Controlled booking form with temporary sample hubs, validation (`0.1`–`30` kg), and live render-derived charge estimation (`Math.round((50 + 20 * weightKg) * (express ? 1.5 : 1))`).
  - `MyParcelsPage` (`/my-parcels`): Temporary sample parcels covering all 5 statuses and both service types, with parent `handleCancel` state updates.
  - `AgentPanel` (`/agent`): Standalone agent workspace page ready for lazy loading in Task 2.
- **Task 1 Baseline Production Build (`npm run build`, recorded in `evidence/task1-build-before-lazy.txt`):**
  - `dist/index.html`: `0.43 kB` (gzip `0.29 kB`)
  - `dist/assets/index-DXgQ39vy.css`: `5.32 kB` (gzip `1.53 kB`)
  - `dist/assets/index-BbqNyh4y.js`: `269.03 kB` (gzip `85.11 kB`)

### Task 2: API Consumption, Lazy Loading and Measured Performance

Implemented centralized Axios API integration, real authentication flows, client-side filtering, parcel booking/cancellation, and route-level code splitting for `AgentPanel`:

- **Axios API Service (`frontend/src/services/api.js`):** Configured with `import.meta.env.VITE_API_URL` and a request interceptor attaching `Authorization: Bearer <token>` from `localStorage` (`swiftparcel_auth`).
- **Authentication (`frontend/src/pages/LoginPage.jsx`):** Connected `POST /auth/login` and `POST /auth/register` (`name`, `email`, `password`, `phone`, no client role selection), removed all Task 1 mock auth, added loading/error states, and routed agents to `/agent` and customers to `/my-parcels`.
- **My Parcels (`frontend/src/pages/MyParcelsPage.jsx`):** Fetches `GET /parcels/my` inside `useEffect()`, maintains `parcels`, `loading`, and `error` states, handles HTTP `401` with logout and redirect to `/`, implements render-derived client-side status filtering (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), and connects `ParcelCard` `onCancel` to `PATCH /parcels/:id/cancel` updating only the matched parcel in state.
- **Book Parcel (`frontend/src/pages/BookParcelPage.jsx`):** Fetches operational hubs from `GET /hubs` inside `useEffect()`, retains render-derived live charge estimation, validates inputs (`0.1`–`30` kg), and submits `POST /parcels` returning server-generated `trackingId` and `charge`.
- **Lazy Loading (`frontend/src/App.jsx`):** Replaced static `AgentPanel` import with `React.lazy(() => import('./pages/AgentPanel.jsx'))` and `<Suspense fallback={<p>Loading agent tools...</p>}>` inside `<ProtectedRoute requiredRole="agent">`.

#### Backend API Response Contract (for Tasks 3 & 4)

All frontend requests use `VITE_API_URL=http://localhost:5000/api/v1` with relative paths and expect the following JSON structures:

- **Login (`POST /auth/login`) / Register (`POST /auth/register`):** `{ "success": true, "token": "<jwt>", "customer": { "_id": "...", "name": "...", "email": "...", "phone": "...", "role": "customer" | "agent" } }`
- **Get Hubs (`GET /hubs`):** `{ "success": true, "hubs": [ { "_id": "...", "name": "...", "city": "...", "isOperational": true } ] }`
- **Get My Parcels (`GET /parcels/my`):** `{ "success": true, "parcels": [ { "_id": "...", "trackingId": "...", "destinationCity": "...", "weightKg": 2, "serviceType": "standard" | "express", "status": "booked", "charge": 90 } ] }`
- **Book Parcel (`POST /parcels`):** `{ "success": true, "parcel": { "_id": "...", "trackingId": "...", "destinationCity": "...", "weightKg": 2, "serviceType": "express", "status": "booked", "charge": 135 } }`
- **Cancel Parcel (`PATCH /parcels/:id/cancel`):** `{ "success": true, "parcel": { "_id": "...", "trackingId": "...", "status": "cancelled", ... } }`
- **Error Responses:** `{ "success": false, "message": "Human-readable error message" }`

### Task 3
_Reserved for Task 3 implementation details._

### Task 4
_Reserved for Task 4 implementation details._

### Task 5
_Reserved for Task 5 implementation details._

---

## Performance Evidence

### (a) Main JS Bundle Size Before and After Lazy Loading (`npm run build`)

#### Controlled Task 2 Comparison (Static `AgentPanel` vs Lazy-Loaded `AgentPanel`)

Both builds contain the exact same Task 2 code (`axios`, API integration, registration, filtering); only `AgentPanel` in `frontend/src/App.jsx` changed from a static import to `React.lazy` + `Suspense`:

| Build configuration | Main JS bundle size | Gzip size |
|---|---|---|
| Before lazy loading (`dist/assets/index-B3U_72ib.js`, static import) | `331.64 kB` | `107.40 kB` |
| After lazy loading (`dist/assets/index-fySZ_de5.js`, `React.lazy`) | `333.14 kB` | `108.12 kB` |

- **Separate `AgentPanel` JS chunk:** `dist/assets/AgentPanel-CcaJLzhy.js` (`0.68 kB`, gzip `0.40 kB`)
- **Separate `AgentPanel` CSS chunk:** `dist/assets/AgentPanel-ox3JdiXK.css` (`0.47 kB`, gzip `0.25 kB`)
- **Main JS bundle difference (static vs lazy):** `+1.50 kB` raw (`+0.45%`), `+0.72 kB` gzip (`+0.67%`), because Vite adds its ~`2.18 kB` dynamic-import preload helper when splitting out the minimal `0.68 kB` `AgentPanel` placeholder.
- **Main CSS bundle difference (static vs lazy):** `6.27 kB` → `5.80 kB` (`-0.47 kB` / `-7.50%`, gzip `1.68 kB` → `1.63 kB`).

#### Cross-Task Baseline Comparison (Task 1 vs Task 2)

| Build configuration | Main JS bundle size | Gzip size |
|---|---|---|
| Before lazy loading (Task 1 baseline: `dist/assets/index-BbqNyh4y.js`) | `269.03 kB` | `85.11 kB` |
| After lazy loading (Task 2 `React.lazy`: `dist/assets/index-fySZ_de5.js`) | `333.14 kB` | `108.12 kB` |

- **Main JS bundle difference (Task 1 vs Task 2):** `+64.11 kB` raw (`+23.83%`), `+23.01 kB` gzip (`+27.04%`), driven by adding `axios` and Task 2 API/form integration.
- **Why lazy loading matters:** Lazy loading prevents `AgentPanel` code (`AgentPanel-CcaJLzhy.js` and `AgentPanel-ox3JdiXK.css`) from being downloaded or parsed as part of the initial main JavaScript bundle when customers visit `/`, `/book`, or `/my-parcels`.

### (b) Build Output Evidence Showing Separate `AgentPanel` Chunk

Actual `npm run build` output saved in `evidence/task2-build-after-lazy.txt`:

```text
dist/index.html                        0.43 kB │ gzip:   0.29 kB
dist/assets/AgentPanel-ox3JdiXK.css    0.47 kB │ gzip:   0.25 kB
dist/assets/index-CRb7xdjZ.css         5.80 kB │ gzip:   1.63 kB
dist/assets/AgentPanel-CcaJLzhy.js     0.68 kB │ gzip:   0.40 kB
dist/assets/index-fySZ_de5.js        333.14 kB │ gzip: 108.12 kB
```

- Baseline static build logs: `evidence/task1-build-before-lazy.txt`, `evidence/task2-build-static-comparison.txt`
- Post-lazy build log: `evidence/task2-build-after-lazy.txt`
- Build output screenshot slot: `evidence/task2-build-output.png` *(capture terminal screenshot of `npm run build` showing `AgentPanel-CcaJLzhy.js`)*

### (c) DevTools Network Tab (Slow 3G) Chunk-Loading Procedure

Run the production preview:

```bash
cd frontend
npm run build
npm run preview
```

The default preview URL is:

```
http://localhost:5173
```

After the real backend and an agent account are available (Tasks 3 & 4):

1. Open the production preview website (`http://localhost:5173`).
2. Log in using an agent account.
3. Navigate to `/my-parcels` or another non-agent-panel route before testing. (A customer-only API may reject an agent on My Parcels; this does not affect the chunk-loading test.)
4. Open Chrome DevTools.
5. Open the **Network** tab.
6. Select the **JS** filter.
7. Enable **Disable cache**.
8. Select **Slow 3G** throttling (or the equivalent available throttling profile).
9. Reload the current non-agent-panel page.
10. Verify that the `AgentPanel` chunk (`AgentPanel-*.js`) is **not** downloaded.
11. Navigate to `/agent` using the `NavBar` **Link** without refreshing the page.
12. Verify that the separate `AgentPanel` chunk downloads at this point.
13. Capture a screenshot of the Network tab showing the `AgentPanel` chunk and save it as `evidence/task2-network-slow3g.png`.

> Always perform a fresh page reload on a non-agent route before this test because a previously loaded lazy component remains cached in memory during the session.
