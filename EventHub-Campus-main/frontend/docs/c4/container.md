# C4 Container Diagram – EventHub Campus

## Containers

EventHub Campus is composed of multiple technical containers that work together.

---

## Frontend

- **Technology**: Angular
- **Description**:
  - Runs in the user’s browser
  - Handles UI, navigation, and user interactions
  - Communicates with the backend via REST API

---

## Backend API

- **Technology**: Node.js with TypeScript
- **Description**:
  - Exposes a REST API
  - Handles authentication, authorization, and business logic
  - Validates data and enforces access rules

---

## Database – PostgreSQL

- **Technology**: PostgreSQL
- **ORM**: Prisma
- **Description**:
  - Stores core domain data (users, events, registrations, venues)
  - Enforces relational integrity

---

## Database – MongoDB

- **Technology**: MongoDB
- **Description**:
  - Stores feed-related data such as comments, replies, or logs
  - Used for flexible, non-relational data

---

## Communication

- Frontend → Backend: HTTP / REST
- Backend → PostgreSQL: Prisma ORM
- Backend → MongoDB: Mongoose
