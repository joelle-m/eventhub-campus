# EventHub Campus - AI Coding Agent Instructions

**EventHub Campus** is a fullstack university event management platform combining Angular 19 frontend with Node.js/Express backend, PostgreSQL (Prisma) + MongoDB polyglot persistence, and JWT-based role-based access control.

---

## Architecture Overview

### Core Components
- **Frontend**: Angular 19 (standalone components, Angular Material, RxJS)
- **Backend**: Express.js + TypeScript with Prisma ORM
- **Databases**: PostgreSQL (users, events, registrations) + MongoDB (event feed)
- **Auth**: JWT tokens in `Authorization: Bearer <token>` header, roles: STUDENT/ADMIN

### Key Data Flows
1. **Event Discovery**: Frontend queries `/api/events` → Backend includes creator name, venue name, registration count
2. **Event Creation**: Admin-only (roleGuard validates ADMIN role) → Creates in PostgreSQL via Prisma
3. **Registration**: User registers → Creates unique(userId, eventId) entry in Registration table
4. **Event Feed**: Comments/likes stored in MongoDB EventFeed model (polyglot pattern)

### Service Boundaries
- **Controllers**: Handle HTTP requests, delegate to Prisma/Mongoose for data access
- **Routes**: `/api/users` (auth), `/api/events` (CRUD), `/api/venues` (listing), no explicit service layer
- **Frontend Services**: ApiService (HTTP wrapper), AuthService (token/role management), domain services (registration, venue, user)

---

## Critical Workflows

### Running the Application
```bash
# Quick start (Docker - recommended, Windows)
.\start-demo.bat

# Manual backend (no Docker)
cd backend && npm install && npx prisma migrate dev && npx prisma db seed && npm run dev
# Backend: http://localhost:3000

# Manual frontend
cd frontend && npm install && ng serve
# Frontend: http://localhost:4200 (or 4300 in Docker)
```

### Database Migrations & Seeding
```bash
# Generate Prisma client after schema changes
npx prisma generate

# Create migration from schema changes
npx prisma migrate dev --name <migration_name>

# Seed database
npx prisma db seed  # or ts-node prisma/seed.ts

# Reset database (wipes data)
npx prisma migrate reset
```

### Testing
```bash
# Backend tests (uses .env.test, separate DB)
npm run test          # Single run
npm run test:watch    # Watch mode

# Frontend tests
ng test
```

---

## Code Patterns & Conventions

### Backend - Controllers (Express + Prisma)
Controllers define routes directly using `prisma` client. Extend `AuthRequest` interface when routes require authentication:

```typescript
// pattern: src/controllers/eventController.ts
interface AuthRequest extends Request {
  user?: { id: string; name: string; role: string };
}

export const createEvent = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id;  // Extracted by authMiddleware
  // Use prisma.event.create(), prisma.event.findMany(), etc.
  res.status(201).json(result);
};
```

**Key pattern**: Always check `req.user?.id` before protected operations; attach creator/venue details via Prisma `.include()`.

### Middleware - Authentication
`authMiddleware` verifies JWT and attaches decoded payload (`{id, name, role}`) to `req.user`. Guards placed on frontend routes (authGuard, roleGuard), not backend routes (yet).

```typescript
// Routes requiring auth should check req.user?.id in controller
if (!req.user?.id) return res.status(401).json({message: 'Unauthorized'});
```

### Frontend - Standalone Components & Signals (Angular 19)
- **Routes**: Defined in `app.routes.ts`, guards: `authGuard`, `roleGuard` with role data
- **Services**: Use `inject()` pattern, provided in root via `providedIn: 'root'`
- **HTTP**: All requests go through `AuthInterceptor` (adds Bearer token), `ErrorInterceptor`
- **Data flow**: Components subscribe to service Observables (no state management library)

```typescript
// pattern: src/app/core/services/auth.service.ts
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  
  login(credentials): Observable<{accessToken: string}> {
    return this.http.post(...).pipe(tap(res => {
      this.setAccessToken(res.accessToken);
    }));
  }
  
  isAdmin(): boolean {
    return this.getRole() === 'ADMIN';
  }
}
```

### Frontend - Route Guards
```typescript
// Guards check auth state and role, stored in localStorage
{
  path: 'create',
  component: EventCreateComponent,
  canActivate: [authGuard, roleGuard],
  data: { roles: ['ADMIN'] }  // roleGuard reads this
}
```

---

## Project-Specific Patterns

### Polyglot Persistence
- **PostgreSQL (Prisma)**: User, Event, Venue, Registration - relational queries, migrations tracked
- **MongoDB (Mongoose)**: EventFeed model for comments/likes - separate from event metadata
- When modifying event data: update Prisma Event model; event comments use MongoDB EventFeed

### Environment Configuration
- `.env` (dev): connects to localhost databases
- `.env.test`: separate test database (used by jest with `cross-env NODE_ENV=test`)
- `.env.docker`: used by docker-compose (credentials: user=youruser, pass=yourpassword)
- Always load via `dotenv.config()` at app startup

### API Response Format
Controllers return: `res.status(code).json({data...})` or error: `res.status(code).json({message: 'error text'})`
Swagger docs auto-generated at `/api/docs` from JSDoc comments in routes.

### Testing Pattern
- Backend: Supertest for HTTP assertions, jest with `.spec.ts` naming
- Tests use `.env.test` to isolate from dev database
- Health check test (`/api/health`) confirms Express app structure

---

## Extension Points & Common Tasks

### Adding a New Entity
1. Add model to `prisma/schema.prisma`
2. Run `npx prisma migrate dev --name add_<entity>`
3. Create controller in `src/controllers/`
4. Define routes in `src/routes/` and import in `src/app.ts`
5. Frontend: Create service in `core/services/`, components in `features/`

### Adding Authentication to Routes
- Backend: Controllers check `req.user?.id` directly (guards should be added to middleware layer)
- Frontend: Use `canActivate: [authGuard, roleGuard]` on routes, optionally pass role requirements in `data: {roles: ['ADMIN']}`

### Debugging
- Backend logs go to console and `debug.log` (authMiddleware appends token decode info)
- Frontend: Auth service stores role in localStorage; check via DevTools
- Database issues: Check `.env` credentials, ensure Postgres/MongoDB running on correct ports

---

## Common Pitfalls

- **Token expiry**: Frontend stores static token in localStorage; no refresh token mechanism (design limitation)
- **Role mismatch**: Backend roles are strings (`ADMIN`/`STUDENT`), frontend guards use same strings—keep in sync
- **Prisma changes**: Always run `npx prisma generate` after schema updates; `.env` DATABASE_URL must point to correct instance
- **CORS**: Hardcoded to `http://localhost:4200` in backend—update if frontend port changes
- **MongoDB connection**: If tests fail, ensure `.env.test` has valid MONGODB_URI or tests skip Mongoose models

---

## Key Files Reference

| File | Purpose |
|------|---------|
| [backend/prisma/schema.prisma](../backend/prisma/schema.prisma) | Data models, migrations tracked here |
| [backend/src/app.ts](../backend/src/app.ts) | Express setup, route mounting, CORS config |
| [backend/src/controllers/](../backend/src/controllers/) | HTTP request handlers (no explicit services) |
| [backend/src/middleware/authMiddleware.ts](../backend/src/middleware/authMiddleware.ts) | JWT verification, attaches user to request |
| [frontend/src/app/app.routes.ts](../frontend/src/app/app.routes.ts) | Route definitions with guards |
| [frontend/src/app/core/services/](../frontend/src/app/core/services/) | Centralized HTTP, auth, and domain logic |
| [frontend/src/app/core/guards/](../frontend/src/app/core/guards/) | authGuard (login check), roleGuard (role validation) |
| [docker-compose.yml](../docker-compose.yml) | Postgres, MongoDB, backend, frontend container setup |
