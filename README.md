# SwiftParcel – Courier Booking & Tracking System

**CHARUSAT | ITUE301: Advanced Web Development Frameworks | Set A**

**Student Roll No.: 24AIML063**

A full-stack courier platform for customer parcel booking and tracking, agent parcel-status updates, hub management, caching, and asynchronous notifications.

## Technology Stack

- **Frontend:** React 18, Vite, React Router
- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Authentication:** JWT (`jsonwebtoken`) and `bcrypt`
- **Caching:** `node-cache` (60-second TTL)
- **Background processing:** Node.js `EventEmitter`

## Project Structure

```text
swiftparcel/
├── frontend/
├── backend/
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

- Node.js and npm
- MongoDB local instance or MongoDB Atlas database
- Git

## Environment Configuration

Create `backend/.env` using the values below. Never commit the real `.env` file.

```env
PORT=8080
MONGO_URI=mongodb://127.0.0.1:27017/swiftparcel
JWT_SECRET=replace_with_a_long_random_secret
AGENT_EMAIL=agent@swiftparcel.com
AGENT_PASSWORD=agent123
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8080
```

Keep `.env` files out of Git. Commit safe example files such as `.env.example` only.

## Installation and Run Instructions

### 1. Backend

```bash
cd backend
npm install
npm start
```

The backend must also support the examination-required command:

```bash
node server.js
```

### 2. Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL printed in the terminal (usually `http://localhost:5173`).

### 3. Database

Start MongoDB or configure a MongoDB Atlas connection in `MONGO_URI`. Run the project's hub seed script, if provided, to insert at least three hubs, including one with `isOperational: false`.

## Main Features

- Customer registration and login with hashed passwords and JWT authentication.
- Protected booking and parcel-history pages.
- Agent-only panel and role-restricted hub/status operations.
- Parcel cards with status badges, express label, and conditional cancellation.
- Live booking-charge estimate and server-side charge calculation.
- Customer parcel listing, client-side status filtering, and cancellation.
- Mongoose validation, references, timestamps, and parcel lookup index.
- Hub-list caching with `X-Cache: HIT` / `MISS` and cache invalidation.
- Event-driven simulated SMS notification that does not delay the booking response.

## API Reference

Base path: `/api/v1`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/auth/register` | Public | Register a customer |
| POST | `/auth/login` | Public | Login and receive JWT |
| GET | `/hubs` | Public | List hubs (cached) |
| PATCH | `/hubs/:id` | Agent | Toggle hub operational status |
| POST | `/parcels` | Customer | Book a parcel |
| GET | `/parcels/my` | Customer | List the logged-in customer's parcels |
| PATCH | `/parcels/:id/cancel` | Owner | Cancel own booked parcel |
| PATCH | `/parcels/:id/status` | Agent | Advance parcel status |

Protected requests use:

```http
Authorization: Bearer <JWT>
```

## Business Rules

### Parcel charge

```text
baseCharge = 50 + (20 × weightKg)
standard charge = baseCharge
express charge = baseCharge × 1.5
final charge = rounded to nearest rupee
```

The backend calculates the final charge; it does not trust a charge supplied by the client.

### Parcel status flow

```text
booked → in-transit → out-for-delivery → delivered
```

Only the immediate next status is allowed. A parcel can be cancelled only while its status is `booked`.

## Examination Evidence and Measurements

Replace the placeholders below with actual measurements and attach the requested screenshots to the examination PDF. Do not invent measurements.

### Task 2 – Lazy-loading bundle comparison

| Build | Main JavaScript bundle size | AgentPanel chunk |
|---|---|---|
| Before lazy loading | 173.01 kB (gzip 56.30 kB) | – |
| After lazy loading | 173.80 kB (gzip 56.75 kB) | 0.47 kB (gzip 0.32 kB) |

The main bundle grew by ~0.8 kB because the dynamic-import runtime was added, but the `AgentPanel` component is now downloaded only when an agent navigates to `/agent`, keeping it off the critical path for customers. The chunk was verified by serving the production build and requesting it directly (HTTP 200, 471 bytes).

**Evidence:** Add a DevTools Network screenshot using Slow 3G showing the AgentPanel chunk is fetched when `/agent` is opened.

### Task 3 – Richardson Maturity Model

**Level achieved:** Level 2 (Resources + HTTP verbs)

**Justification (two lines):** The API exposes individually addressable resources (`/hubs/:id`, `/parcels/:id/cancel`) and uses the full set of HTTP verbs with meaningful status codes — `201` for creation, `401/403` for auth, `409` for state conflicts — so it reaches Level 2. It does not embed hypermedia controls in responses (no `_links` telling the client what it may do next), so it falls short of Level 3 (HATEOAS).

### Task 4 – Database error evidence

Record at least one actual Mongoose validation (`400`) or duplicate-key (`409`) response here, including the tested endpoint and response summary.

**Verified automatically (2026-12-08):**

- `POST /api/v1/auth/register` with an existing email → **409** `{"success":false,"error":{"code":409,"message":"Duplicate value for email: 'priya3@test.com' already exists"}}`
- `POST /api/v1/parcels` with `weightKg: 50` (max 30) → **400** `{"error":{"code":400,"message":"Parcel validation failed"}}`
- `PATCH /api/v1/hubs/not-an-object-id` → **400** `{"error":{"code":400,"message":"Invalid value for _id: 'not-an-object-id'"}}` (CastError)
- `POST /api/v1/parcels` from the non-operational Bengaluru Hub → **400** "Origin hub Bengaluru Hub is currently not operational"
- Skipped transition `in-transit → delivered` → **400** "Invalid transition ... Only 'out-for-delivery' is allowed from 'in-transit'."

**Saved parcel document (from MongoDB):**

```json
{
  "_id": "6b17bf0a38f5d57bd199fc6f",
  "trackingId": "SPEFPP5LI55FYB",
  "customerId": "6b17bf0938f5d57bd199fc66",
  "originHubId": { "_id": "6b17bef638f5d57bd199fc57", "name": "Mumbai Hub", "city": "Mumbai" },
  "destinationCity": "Delhi",
  "weightKg": 2,
  "serviceType": "standard",
  "charge": 90,
  "status": "delivered",
  "createdAt": "2026-12-08T08:25:46.906Z",
  "updatedAt": "2026-12-08T08:25:48.228Z"
}
```

Client-sent `charge: 9999` was ignored; the server stored 90 (50 + 20×2). The compound index `customerId_1_createdAt_-1` exists on the `parcels` collection (verified via `db.parcels.getIndexes()`), alongside the unique `trackingId` index.

**Evidence:** TODO

### Task 5 – Cache response-time measurements

Record three actual Postman measurements for each cache result.

| Request | Sample 1 (ms) | Sample 2 (ms) | Sample 3 (ms) | Average (ms) |
|---|---:|---:|---:|---:|
| MISS | TODO | TODO | TODO | TODO |
| HIT | TODO | TODO | TODO | TODO |

**Interpretation:** TODO – compare the measured averages.

### Task 5 – Asynchronous notification evidence

Paste or describe actual console output proving the booking response finishes before the notification's `[NOTIFY] done` log.

```text
TODO: paste actual timestamped requestLogger and notification logs
```

### Task 5 – Scaling analysis (3–5 lines)

With three backend instances behind a load balancer, each process has its own `node-cache`, so cached values can become inconsistent across instances. An in-process `EventEmitter` also reaches listeners only in the process that emitted the event. Replace the local cache with shared Redis and use a shared message broker such as RabbitMQ for background events. This keeps application instances stateless and allows shared state and work distribution outside individual processes.

## Required Screenshots for the PDF Report

Save actual screenshots for all of the following:

1. MyParcels page showing parcel cards, status badges, and status filter.
2. Postman `POST /api/v1/parcels` response with HTTP `201`.
3. Postman validation or duplicate-key error response with HTTP `400` or `409`.
4. Build output showing the separate `AgentPanel` chunk and DevTools Network tab under Slow 3G.
5. Postman response headers showing `X-Cache: MISS` followed by `X-Cache: HIT`.
6. Console logs showing the booking request completes before `[NOTIFY] done`.
7. MongoDB Compass or Atlas showing a saved Parcel document.

## GitHub Workflow

The examination requires a **public** repository. Your provided repository is:

```text
ITUE301-SETA-24AIML063-C
```

Repository URL: https://github.com/24aiml063-cell/ITUE301-SETA-24AIML063-C

**Submission note:** The question paper specifies the naming pattern `itue301-exam-[roll-number]-[batch]`. Your supplied repository has a different name; confirm that the examiner accepts the existing repository name.

After each of the four development stages:

1. Run the relevant checks/build/tests.
2. Review `git status` and staged changes.
3. Ensure `.env`, credentials, and `node_modules` are excluded.
4. Commit the completed stage with a meaningful message.
5. Push to GitHub and verify the remote update.
6. Record the commit SHA.

Suggested stage commits:

```text
feat: implement frontend architecture and API integration
feat: implement express REST API and authentication
feat: implement mongoose schemas and parcel business logic
feat: implement caching and event-driven processing
```

Useful commands:

```bash
git status
git add <reviewed-files>
git diff --cached
git commit -m "meaningful message"
git push origin main
git log -1 --oneline
```

## Final Submission

Submit both items through the faculty-provided Google Form before the deadline:

- Public GitHub repository URL and final commit SHA.
- PDF report named `24AIML063_SetA_Report.pdf` containing the required evidence screenshots.

---

**Student details**

- Roll number: **24AIML063**
- Batch: **C**
- GitHub repository URL: https://github.com/24aiml063-cell/ITUE301-SETA-24AIML063-C
- Final commit SHA: TODO (fill in after the final push)
