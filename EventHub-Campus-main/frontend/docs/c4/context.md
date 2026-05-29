# C4 Context Diagram – EventHub Campus

## System Overview

EventHub Campus is a web application designed to manage and discover campus events.

The system is used by different types of users and interacts with external systems.

---

## Users

- **Student**
  - Explores events
  - Registers and unregisters for events

- **Organizer**
  - Creates and manages events
  - Publishes announcements related to events

- **Administrator**
  - Manages users, venues, and system configuration

---

## External Systems

- **Authentication Provider**
  - OAuth providers such as Google or Facebook

- **Database Systems**
  - PostgreSQL (main relational database)
  - MongoDB (used for feed, comments, or additional data)

---

## System Context

Users interact with EventHub Campus through a web browser.
The application provides a frontend interface and communicates with backend services to store and retrieve data.

The backend is responsible for:
- Authentication and authorization
- Business logic
- Communication with databases
