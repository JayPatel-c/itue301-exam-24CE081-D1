# SwiftParcel — Courier Booking & Tracking System

A full-stack MERN (MongoDB, Express.js, React + Vite, Node.js) platform for booking and tracking courier parcels, managing delivery hubs, and handling asynchronous background notifications with in-memory caching.

---

## Folder Structure

```text
├── backend/
│   ├── events/           # Custom EventEmitter (parcelEvents.js)
│   ├── listeners/        # Event listeners (notificationListener.js)
│   ├── middleware/       # requestLogger, authGuard, authorize, validateParcel, 404 & error handlers
│   ├── models/           # Mongoose schemas: Customer, Hub, Parcel
│   ├── routes/           # REST endpoints: authRoutes, hubRoutes, parcelRoutes
│   ├── utils/            # Shared node-cache instance
│   ├── .env.example
│   ├── package.json
│   ├── seed.js           # Seeds 4 hubs + default agent & customer accounts
│   └── server.js         # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── components/   # NavBar, ParcelCard, ProtectedRoute
│   │   ├── context/      # AuthContext
│   │   ├── pages/        # LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy-loaded)
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── README.md
```

---

## MongoDB Setup & Seeding

1. Ensure MongoDB Community Server is running locally on `mongodb://127.0.0.1:27017` (or set `MONGO_URI` in `backend/.env` to your MongoDB Atlas URI).
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
   JWT_SECRET=your_super_secret_jwt_key_here
   ```
3. Run the seed script to populate 4 hubs (including 1 non-operational hub) and default test accounts:
   ```bash
   cd backend
   npm install
   node seed.js
   ```
   Seeded accounts:
   - **Customer:** `customer@swiftparcel.in` / `customer123` (`role: "customer"`)
   - **Agent:** `agent@swiftparcel.in` / `agent123` (`role: "agent"`)

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
The API runs on `http://localhost:5000` with base path `/api/v1`.

### Frontend
1. Create `frontend/.env` from `frontend/.env.example`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Start the Vite development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Richardson Maturity Model (Task 3)

SwiftParcel's API reaches **Level 2** of the Richardson Maturity Model. It models domain entities as distinct resource URIs (`/api/v1/hubs`, `/api/v1/parcels`, `/api/v1/auth`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) together with standard HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without implementing HATEOAS hypermedia links (Level 3).

---

## Lazy Loading Bundle Size Evidence (Task 2)

Measured from `npm run build` (`vite build`) in `/frontend`:

| Build Configuration | Main JS Bundle (`index-*.js`) | Gzipped Size | Separate `AgentPanel` Chunk |
| --- | --- | --- | --- |
| Before Lazy Loading (eager import) | `175.96 kB` | `56.77 kB` | None (bundled in main JS) |
| After Lazy Loading (`React.lazy` + `Suspense`) | `176.42 kB` | `57.10 kB` | `0.72 kB` (`0.43 kB` gzip) |

`AgentPanel` is emitted into its own chunk (`dist/assets/AgentPanel-*.js`) and is only downloaded by the browser when a user navigates to `/agent`.

---

## In-Memory Caching Response-Time Evidence (Task 5b)

Measured against `GET /api/v1/hubs` (with `X-Cache: MISS` vs `X-Cache: HIT` after `node-cache` 60s TTL):

| Run | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | `4.81 ms` | `1.31 ms` |
| 2 | `2.17 ms` | `1.02 ms` |
| 3 | `1.97 ms` | `0.94 ms` |
| **Average** | **`2.98 ms`** | **`1.09 ms`** |

Cache hits are roughly 2.7× faster than cache misses because `node-cache` serves the serialized hub list directly from Node.js process memory instead of querying MongoDB over TCP.

---

## Scaling Analysis (Task 5d)

If SwiftParcel runs 3 backend instances behind a load balancer, both `node-cache` and the in-process `EventEmitter` break because their state lives inside individual Node.js processes. An agent's `PATCH /api/v1/hubs/:id` request only invalidates `node-cache` on the instance that handled it, leaving the other two instances serving stale hub data; similarly, `EventEmitter` events are only heard by listeners in the same process and are lost if that instance restarts. To keep the API instances **stateless** and horizontally scalable, replace `node-cache` with a shared external cache like **Redis** and replace the in-process `EventEmitter` with a distributed message broker/queue such as **BullMQ (Redis)**, **RabbitMQ**, or **Kafka** consumed by dedicated background workers.
