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
- **Task 1 Baseline Production Build (`npm run build`):**
  - `dist/index.html`: `0.43 kB` (gzip `0.29 kB`)
  - `dist/assets/*.css`: `5.32 kB` (gzip `1.53 kB`)
  - `dist/assets/*.js`: `269.03 kB` (gzip `85.11 kB`)

### Task 2
_Reserved for Task 2 implementation details._

### Task 3
_Reserved for Task 3 implementation details._

### Task 4
_Reserved for Task 4 implementation details._

### Task 5
_Reserved for Task 5 implementation details._

---

## Performance Evidence

_Reserved for performance testing results, screenshots, and logs stored in the `evidence/` directory._
