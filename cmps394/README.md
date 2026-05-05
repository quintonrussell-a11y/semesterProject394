# CMPS-394 Term Project — Full-Stack Student Portal

A full-stack application featuring React (Vite) frontend, Express backend, PostgreSQL database, JWT authentication, Docker, and public hosting.

---

## Stack

| Layer     | Tech                     |
|-----------|--------------------------|
| Frontend  | React 18 + Vite          |
| Backend   | Node.js + Express        |
| Database  | PostgreSQL 16            |
| Auth      | JWT (jsonwebtoken)       |
| Passwords | bcryptjs                 |
| Container | Docker + Docker Compose  |
| Hosting   | Render (free tier)       |

---

## Features

- Login page with a single predefined account
- JWT-based authentication (tokens stored in `localStorage`)
- `GET /api/dashboard` — **protected endpoint**, returns 401 without a valid Bearer token
- Dashboard displays data fetched from the backend after login
- All sensitive config managed via environment variables (never hardcoded)
- Dockerized for local development

---

## Local Development (Docker)

### Prerequisites
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)

### Steps

1. **Clone the repo** and navigate to the project root.

2. **Create the backend `.env`** file:
   ```bash
   cp backend/.env.example backend/.env
   ```
   The defaults work for local Docker (`db` is the Docker service name):
   ```
   DATABASE_URL=postgresql://postgres:postgres@db:5432/cmps394
   DATABASE_SSL=false
   JWT_SECRET=replace_with_a_long_random_secret
   APP_USERNAME=student
   APP_PASSWORD=cmps394rocks
   FRONTEND_URL=http://localhost
   PORT=4000
   ```
   > ⚠️ **Change `JWT_SECRET`** to a long random string before deploying.

3. **Build and start everything:**
   ```bash
   docker compose up --build
   ```

4. **Visit** [http://localhost](http://localhost)

5. **Log in** with:
   - Username: `student`
   - Password: `cmps394rocks`

The frontend auto-calls `GET /api/dashboard` after login and displays the result.

---

## Local Development (Without Docker)

You'll need Node.js 20+ and a running PostgreSQL instance.

```bash
# Terminal 1 — Backend
cd backend
cp .env.example .env          # edit DATABASE_URL to your local postgres
npm install
node src/index.js

# Terminal 2 — Frontend
cd frontend
cp .env.example .env          # VITE_API_URL=http://localhost:4000
npm install
npm run dev
```

Visit [http://localhost:5173](http://localhost:5173)

---

## Deployment (Free — Render.com)

Render offers free PostgreSQL databases, free backend web services, and free static site hosting.

### Step 1 — Database (Render Postgres)

1. Go to [render.com](https://render.com) → **New > PostgreSQL**
2. Name it `cmps394-db`, choose the free plan
3. After creation, copy the **External Database URL** (starts with `postgresql://`)

### Step 2 — Backend (Render Web Service)

1. **New > Web Service** → connect your GitHub repo
2. Set **Root Directory** to `backend`
3. **Build Command:** `npm install`
4. **Start Command:** `node src/index.js`
5. **Environment Variables** (add all of these):

   | Key             | Value                                      |
   |-----------------|--------------------------------------------|
   | `DATABASE_URL`  | (paste your Render Postgres External URL)  |
   | `DATABASE_SSL`  | `true`                                     |
   | `JWT_SECRET`    | (generate a long random string)            |
   | `APP_USERNAME`  | `student`                                  |
   | `APP_PASSWORD`  | `cmps394rocks`                             |
   | `FRONTEND_URL`  | (your frontend URL — fill in after step 3) |
   | `PORT`          | `4000`                                     |

6. Deploy — note the backend URL (e.g., `https://cmps394-api.onrender.com`)

### Step 3 — Frontend (Render Static Site)

1. **New > Static Site** → connect same GitHub repo
2. **Root Directory:** `frontend`
3. **Build Command:** `npm install && npm run build`
4. **Publish Directory:** `dist`
5. **Environment Variables:**

   | Key             | Value                                          |
   |-----------------|------------------------------------------------|
   | `VITE_API_URL`  | (your backend URL from step 2, no trailing /)  |

6. Deploy — note the frontend URL (e.g., `https://cmps394.onrender.com`)
7. Go back to the backend service and update `FRONTEND_URL` with this frontend URL, then redeploy backend.

### That's it!
Visit your frontend URL, log in, and you should see the authenticated dashboard with a 200 OK from `GET /api/dashboard`.

---

## API Reference

### `POST /api/login`
**Public** — authenticate and receive a JWT.

Request:
```json
{ "username": "student", "password": "cmps394rocks" }
```
Response `200`:
```json
{ "token": "<jwt>", "username": "student" }
```
Response `401`:
```json
{ "error": "Invalid credentials" }
```

---

### `GET /api/dashboard`
**Protected** — requires `Authorization: Bearer <token>` header.

Response `200`:
```json
{
  "message": "✅ GET /api/dashboard — authenticated as \"student\"",
  "user": "student",
  "data": [ { "id": 1, "title": "...", "value": "...", "icon": "...", "color": "..." }, ... ]
}
```
Response `401` (no/invalid token):
```json
{ "error": "Unauthorized: No token provided" }
```

---

## Project Structure

```
cmps394/
├── docker-compose.yml          # Local dev orchestration
├── backend/
│   ├── Dockerfile
│   ├── .env.example
│   ├── package.json
│   └── src/
│       └── index.js            # Express server, auth, DB
└── frontend/
    ├── Dockerfile
    ├── nginx.conf
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── package.json
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx             # Auth state management
        ├── Login.jsx           # Login form
        └── Dashboard.jsx       # Protected dashboard + GET /api/dashboard
```
