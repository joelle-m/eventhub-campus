# EventHub Campus

**EventHub Campus** is a fullstack web application for university event management. It allows students to discover and register for events, while organizers can create and manage them.

## Architecture
The project follows a **Clean Architecture** with a clear separation of concerns:
*   **Frontend**: Angular 19 (Standalone Components, Signals)
*   **Backend**: Node.js + Express + TypeScript
*   **Databases** (Polyglot Persistence):
    *   **PostgreSQL** (via Prisma ORM): Users, Events, Registrations.
    *   **MongoDB** (via Mongoose): Event Feed (Comments, Likes, Replies).
*   **Security**: JWT Authentication, Role-Based Access Control, Password Hashing (Bcrypt).
*   **Documentation**: Swagger UI (`/api/docs`).

---

## How to Run

### Option 1: Quick Start (Recommended - Docker)
We have provided automated scripts to ensure a clean, greenfield start.

**Windows:**
powershell
.\start-demo.bat


**Mac / Linux:**
bash
./start-demo.sh


*This will clean old containers, rebuild everything, migrate the DB, seed data, and start the app.*

### Option 2: Manual Setup (No Docker)
If you prefer running locally without containers:

**1. Backend**
bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev

*Server runs on: http://localhost:3000*

**2. Frontend**
bash
cd frontend
npm install
ng serve

*App runs on: http://localhost:4300*


## Troubleshooting

*   **"Ports already in use"**: Ensure no other instance of Postgres (5432), Mongo (27017), or Node (3000) is running.
*   **"Database connection failed"**:
    *   Docker: Run `docker compose down -v` and try again.
    *   Manual: Check your `.env` file matches your local DB credentials.
*   **"Prisma Client Error"**: Run `npx prisma generate` in the backend folder.

## 👥 Authors
*   Joelle Madomchom
*   Donovan
*   Tresor
