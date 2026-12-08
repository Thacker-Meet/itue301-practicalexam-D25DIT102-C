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
- **My Parcels (`frontend/src/pages/MyParcelsPage.jsx`):** Fetches `GET /parcels/my` inside `useEffect()`, maintains `parcels`, `loading`, and `error` states, handles HTTP `401` with logout and redirect to `/`, displays parcels with sequential card numbering (`Parcel #1`, `Parcel #2`, …), implements render-derived client-side status filtering (`All`, `booked`, `in-transit`, `out-for-delivery`, `delivered`, `cancelled`), and connects `ParcelCard` `onCancel` to `PATCH /parcels/:id/cancel` updating only the matched parcel in state.
- **Book Parcel (`frontend/src/pages/BookParcelPage.jsx`):** Fetches operational hubs from `GET /hubs` inside `useEffect()`, retains render-derived live charge estimation, validates inputs (`0.1`–`30` kg), submits `POST /parcels`, and redirects to `/my-parcels` showing the booking confirmation (`trackingId` and `charge`).
- **Lazy Loading (`frontend/src/App.jsx`):** Replaced static `AgentPanel` import with `React.lazy(() => import('./pages/AgentPanel.jsx'))` and `<Suspense fallback={<p>Loading agent tools...</p>}>` inside `<ProtectedRoute requiredRole="agent">`.

#### Backend API Response Contract (for Tasks 3 & 4)

All frontend requests use `VITE_API_URL=http://localhost:5000/api/v1` with relative paths and expect the following JSON structures:

- **Login (`POST /auth/login`) / Register (`POST /auth/register`):** `{ "success": true, "token": "<jwt>", "customer": { "_id": "...", "name": "...", "email": "...", "phone": "...", "role": "customer" | "agent" } }`
- **Get Hubs (`GET /hubs`):** `{ "success": true, "hubs": [ { "_id": "...", "name": "...", "city": "...", "isOperational": true } ] }`
- **Get My Parcels (`GET /parcels/my`):** `{ "success": true, "parcels": [ { "_id": "...", "trackingId": "...", "destinationCity": "...", "weightKg": 2, "serviceType": "standard" | "express", "status": "booked", "charge": 90 } ] }`
- **Book Parcel (`POST /parcels`):** `{ "success": true, "parcel": { "_id": "...", "trackingId": "...", "destinationCity": "...", "weightKg": 2, "serviceType": "express", "status": "booked", "charge": 135 } }`
- **Cancel Parcel (`PATCH /parcels/:id/cancel`):** `{ "success": true, "parcel": { "_id": "...", "trackingId": "...", "status": "cancelled", ... } }`
- **Error Responses:** `{ "success": false, "message": "Human-readable error message" }`

### Task 3: Express REST API, Middleware Pipeline and JWT Authentication

Implemented the Node.js / Express.js REST API using ES modules, MongoDB with Mongoose (`Customer`, `Hub`, and `Parcel` collections), custom middleware pipeline, bcrypt password hashing, and 1-hour JWT authentication.

#### API Endpoints

| # | Method & Endpoint | Access | Middleware Pipeline | Description |
|---|---|---|---|---|
| 1 | `POST /api/v1/auth/register` | Public | — | Register a new customer (`role` always `"customer"`, 10-round bcrypt hash) |
| 2 | `POST /api/v1/auth/login` | Public | — | Authenticate user and issue 1-hour JWT (`{ id, role }`) |
| 3 | `GET /api/v1/hubs` | Public | — | Retrieve all courier hubs (operational and non-operational) |
| 4 | `PATCH /api/v1/hubs/:id` | Agent only | `authGuard`, `authorize("agent")` | Toggle a hub's `isOperational` flag |
| 5 | `POST /api/v1/parcels` | Customer only | `authGuard`, `authorize("customer")`, `validateParcel` | Book a parcel with server-calculated charge and `SP-...` `trackingId` |
| 6 | `GET /api/v1/parcels/my` | Customer only | `authGuard`, `authorize("customer")` | List logged-in customer's parcels sorted newest first |
| 7 | `PATCH /api/v1/parcels/:id/cancel` | Parcel owner (`customer`) | `authGuard`, `authorize("customer")` | Atomically cancel a `booked` parcel owned by the requester |
| 8 | `PATCH /api/v1/parcels/:id/status` | Agent only | `authGuard`, `authorize("agent")` | Atomically advance status (`booked` → `in-transit` → `out-for-delivery` → `delivered`) |

*(Health check preserved at `GET /api/v1/health`.)*

#### Middleware Pipeline Order (`backend/server.js`)

1. `requestLogger` — Global timing logger using `Date.now()` and `res.on("finish")` to log `[METHOD] [PATH] [STATUS] [TIME ms]`.
2. `cors` — Allows `http://localhost:5173` (Vite dev) and `http://localhost:4173` (Vite preview) with `Content-Type` and `Authorization` headers.
3. `express.json()` — Parses incoming JSON request bodies.
4. Route mounts: `/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels` (with route-level `authGuard`, `authorize(...roles)`, and `validateParcel` executed before DB queries).
5. `notFound` — Returns HTTP `404` `{ success: false, message: "Route not found" }` for unmatched paths.
6. `errorHandler` — Global 4-parameter `(err, req, res, next)` handler returning structured JSON for invalid JSON (`400`), Mongoose `ValidationError` (`400`), `CastError` (`400`), duplicate key `11000` (`409`), and unexpected errors (`500`).

#### Authentication & Password Security

- **Password Hashing:** `bcrypt.hash(password, 10)` hashes passwords before saving; `Customer.password` has `select: false` so hashes are never returned in responses. Login explicitly calls `.select("+password")` and verifies with `bcrypt.compare()`.
- **JWT Process:** `POST /api/v1/auth/login` signs `{ id: customer._id.toString(), role: customer.role }` with `process.env.JWT_SECRET` and `{ expiresIn: "1h" }`. Protected routes require `Authorization: Bearer <token>`, verified by `authGuard` before setting `req.user`.

#### Local MongoDB & MongoDB Compass Setup

1. Ensure local **MongoDB Community Server** is running on `127.0.0.1:27017` (`backend/.env` uses `MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel`).
   - On Windows, start the service if needed with `net start MongoDB` (in an Administrator prompt) or via **Services** (`MongoDB Server`).
2. Seed the initial hubs (idempotent — preserves existing documents):
   ```bash
   cd backend
   node scripts/seed.js
   ```
3. Open **MongoDB Compass** and connect to:
   ```
   mongodb://127.0.0.1:27017
   ```
4. Select database **`swiftparcel`**. Collections are created automatically when documents are inserted (`Customer`, `Hub`, `Parcel`).
5. **Create an agent account for testing:**
   1. Register a normal customer via `POST /api/v1/auth/register` (or the frontend registration form).
   2. Open the **`Customer`** collection in MongoDB Compass and locate the customer document.
   3. Edit the `role` field from `"customer"` to `"agent"` and save the document.
   4. Log in again via `POST /api/v1/auth/login` to receive a new JWT with `role: "agent"`.

#### Postman Testing

Import `evidence/SwiftParcel.postman_collection.json` into Postman. The collection uses variables (`baseUrl`, `customerToken`, `otherCustomerToken`, `agentToken`, `hubId`, `parcelId`) and test scripts that automatically store returned tokens, operational `hubId`, and `parcelId`, covering all 8 endpoints plus negative test cases (`400`, `401`, `403`, `404`, `409`).

#### Richardson Maturity Model

The SwiftParcel API reaches Richardson Maturity Model Level 2 because it exposes resource-based URLs and uses appropriate HTTP methods and status codes.
It does not reach Level 3 because it does not provide HATEOAS hypermedia links.

### Task 4: MongoDB + Mongoose Schema Design, Validation and Business Rules

Verified and completed the MongoDB schema architecture, database indexes, seed script, and server-side business rules using local MongoDB Community Server (`mongodb://127.0.0.1:27017/swiftparcel`):

#### Mongoose Schemas & Exact Collection Names

All three schemas enable `timestamps: true` (`createdAt`, `updatedAt`) and disable Mongoose pluralization using explicit collection names:

1. **`Customer` (`backend/models/Customer.js` → collection `Customer`):**
   - `name` (`String`, required), `email` (`String`, required, unique index `email_1`, lowercase, trimmed), `password` (`String`, required, `select: false`), `phone` (`String`), `role` (`enum: ["customer", "agent", "admin"]`, default `"customer"`).
2. **`Hub` (`backend/models/Hub.js` → collection `Hub`):**
   - `name` (`String`, required), `city` (`String`, required), `pincode` (`String`, required, `/^\d{6}$/`), `isOperational` (`Boolean`, default `true`).
3. **`Parcel` (`backend/models/Parcel.js` → collection `Parcel`):**
   - `trackingId` (`String`, required, unique index `trackingId_1`), `customerId` (`ObjectId` ref `Customer`, required), `originHubId` (`ObjectId` ref `Hub`, required), `destinationCity` (`String`, required), `weightKg` (`Number`, required, `min: 0.1`, `max: 30`), `serviceType` (`enum: ["standard", "express"]`, default `"standard"`), `charge` (`Number`, `min: 0`), `status` (`enum: ["booked", "in-transit", "out-for-delivery", "delivered", "cancelled"]`, default `"booked"`).
   - **Compound Index (`customerId_1_createdAt_-1`):** `parcelSchema.index({ customerId: 1, createdAt: -1 })` optimizes `GET /api/v1/parcels/my` queries sorting a customer's parcels newest-first with populated `originHubId` (`name`, `city`).

#### Business Rules, Validation & Error Handling

- **Server-Side Charge Rule (`POST /api/v1/parcels`):** Computes `charge = Math.round((50 + 20 * weightKg) * (serviceType === "express" ? 1.5 : 1))` (e.g., `2 kg` express = `₹135`), generates `SP-...` `trackingId`, forces `status: "booked"` and `customerId: req.user.id`, and rejects missing/non-operational hubs (`400`) or invalid weights (`400`, via `validateParcel` before DB queries).
- **Atomic Cancellation (`PATCH /api/v1/parcels/:id/cancel`):** Restricted to the parcel owner (`403` otherwise) and only when `status === "booked"` (`400` otherwise), using `Parcel.findOneAndUpdate({ _id, customerId, status: "booked" }, { $set: { status: "cancelled" } }, { returnDocument: "after" })`.
- **Atomic Status Progression (`PATCH /api/v1/parcels/:id/status`):** Agent-only progression along `["booked", "in-transit", "out-for-delivery", "delivered"]`, requiring `nextIndex === currentIndex + 1` (`400` for backward, skipped, repeated, or terminal `delivered`/`cancelled` statuses; `409` on concurrent modification).
- **Global Error Handler (`backend/middleware/errorHandler.js`):** Maps Mongoose `ValidationError` → `400` (with `errors[]`), MongoDB duplicate key `11000` → `409`, Mongoose `CastError` → `400`, malformed JSON → `400`, and unexpected errors → `500` without exposing raw stack traces.

#### Database Seeding & MongoDB Compass Verification

1. Run the idempotent seed script (inserts the 3 hubs if missing without deleting existing records):
   ```bash
   cd backend
   node scripts/seed.js
   ```
   Seeded hubs: `Vadodara Central Hub` (`390001`, `isOperational: true`), `Ahmedabad Main Hub` (`380001`, `isOperational: true`), and `Surat Distribution Hub` (`395003`, `isOperational: false`).
2. Connect **MongoDB Compass** to `mongodb://127.0.0.1:27017` and inspect database **`swiftparcel`** (`Customer`, `Hub`, `Parcel` collections and their indexes).
3. Verified Task 4 API & database test results are saved locally in `evidence/task4-tests.txt` (`evidence/` is excluded from Git via `.gitignore`).

### Task 5: Caching, Event-Driven Asynchronous Processing and Scaling Analysis

Implemented in-memory hub caching using `node-cache` (60-second TTL) and non-blocking event-driven parcel booking notifications using Node.js `EventEmitter`:

- **In-Memory Caching (`backend/config/cache.js`, `backend/controllers/hubController.js`):**
  - Shared `NodeCache({ stdTTL: 60 })` instance using cache key `"hubs:all"`.
  - `GET /api/v1/hubs` sets `X-Cache: HIT` when serving from memory without querying MongoDB, and `X-Cache: MISS` when querying MongoDB and storing the result for 60 seconds.
  - `PATCH /api/v1/hubs/:id` calls `cache.del("hubs:all")` only after the MongoDB update succeeds so subsequent `GET /api/v1/hubs` requests return `X-Cache: MISS` with updated data, followed by `X-Cache: HIT`.
- **Event-Driven Notifications (`backend/events/parcelEvents.js`, `backend/listeners/notificationListener.js`, `backend/server.js`, `backend/controllers/parcelController.js`):**
  - `ParcelEvents` extends Node's `EventEmitter` and exports a single shared `parcelEvents` instance.
  - `notificationListener.js` is imported once in `server.js` at startup and handles `"parcel-booked"` with `{ trackingId, destinationCity, customerEmail }`, logging `[NOTIFY] start`, waiting asynchronously for 2 seconds, logging `[NOTIFY] done`, and catching errors safely without crashing Express.
  - `POST /api/v1/parcels` emits `"parcel-booked"` after saving to MongoDB and returns HTTP `201` immediately without awaiting the 2-second notification delay (verified live at `21 ms` server response time before `[NOTIFY] done` ~`2.015` seconds later; console evidence saved locally in `evidence/task5-notification-logs.txt`).

#### Cache Performance Table (Postman Measurements)

Follow the 9-step measurement sequence in Postman (`5. Task 5 - Cache & Notification Sequence` in `evidence/SwiftParcel.postman_collection.json`) after restarting the backend to clear the cache, recording only the 3 `MISS` and 3 `HIT` `GET /api/v1/hubs` response times within the 60-second TTL window:

| Request | MISS response time (ms) | HIT response time (ms) |
|---|---|---|
| Request 1 | Pending manual Postman measurement | Pending manual Postman measurement |
| Request 2 | Pending manual Postman measurement | Pending manual Postman measurement |
| Request 3 | Pending manual Postman measurement | Pending manual Postman measurement |
| Average | Pending (`(R1 + R2 + R3) / 3`) | Pending (`(R1 + R2 + R3) / 3`) |

> **Formula:** `Average = (Request 1 + Request 2 + Request 3) / 3`
>
> **Interpretation:** Replace the pending cells above with the actual Postman response times once measured; a cache `HIT` avoids querying MongoDB by serving `"hubs:all"` directly from in-memory `node-cache`.

#### Scaling Analysis

- When SwiftParcel runs three backend instances behind a load balancer, each node-cache instance maintains a separate cache, which can cause inconsistent or stale hub data.
- Replace node-cache with a shared Redis cache so all backend instances use the same cached data and invalidation mechanism.
- The in-process EventEmitter cannot reliably share events across instances, and pending notifications may be lost if an instance crashes; replace it with a durable message queue such as RabbitMQ or Redis with BullMQ and separate workers.
- Externalizing cache and background processing supports stateless API instances, allowing horizontal scaling without depending on individual server memory.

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
