# Database Seeding Guide

## Overview
This seeding script populates both PostgreSQL (via Prisma) and MongoDB (via Mongoose) with comprehensive test data for the EventHub Campus application.

## Prerequisites
- Docker containers running: `postgres-db` and `mongo-db`
- Run `npm install` in the backend directory
- Prisma client generated: `npm run build`

## Running the Seed Script

### Option 1: Using npm script (Recommended)
```bash
cd backend
npm run seed
```

### Option 2: Using Prisma CLI
```bash
cd backend
npm run db:seed
```

### Option 3: Direct execution
```bash
cd backend
npx ts-node prisma/seed.ts
```

## What Gets Created

### PostgreSQL (Prisma)

#### Users (6 total)
All users have password: `password123`

| Email | Name | Role | Bio |
|-------|------|------|-----|
| admin@campus.com | Admin User | admin | Campus Administrator |
| organizer@campus.com | Sarah Johnson | student | President of Tech Club |
| alice@campus.com | Alice Chen | student | Computer Science major, robotics enthusiast |
| bob@campus.com | Bob Martinez | student | Engineering student who loves networking |
| charlie@campus.com | Charlie Williams | student | Art and technology intersection explorer |
| diana@campus.com | Diana Patel | student | Business major interested in tech startups |

#### Venues (4 total)
- **Main Auditorium** - Building A, Ground Floor (Capacity: 500)
- **Engineering Lab 3** - Engineering Building, 3rd Floor (Capacity: 30)
- **Campus Lawn** - Central Campus, Outdoor Area (Capacity: 1000)
- **Art Gallery** - Arts Building, 2nd Floor (Capacity: 100)

#### Events (4 total)
1. **Tech Summit 2024** (Upcoming, Popular)
   - Next month, Main Auditorium
   - 4 registrations (Alice, Bob, Charlie, Diana)

2. **Welcome Party** (Past Event)
   - Last month, Campus Lawn
   - 2 registrations (Alice, Bob)

3. **Robotics Workshop** (Niche, Upcoming)
   - Next week, Engineering Lab 3
   - 2 registrations (Alice, Charlie)

4. **VIP Networking** (Full Capacity)
   - Next week, Art Gallery
   - 2 registrations (Bob, Diana) - **FULL**

#### Registrations (10 total)
Distributed across all events with VIP Networking at full capacity.

### MongoDB (Mongoose)

#### Event Feeds (4 total)
Each event has a corresponding EventFeed document with:
- **Announcements** from the organizer
- **Comments** from registered students
- Realistic conversation threads
- Timestamps spread over several days

Example interactions:
- Questions about event logistics
- Organizer responses
- Student excitement and feedback
- Important reminders

## Testing Scenarios

### Test User Login
Use any of the created accounts with password `password123`:
```
Email: alice@campus.com
Password: password123
```

### Test Full Event Registration
Try registering for "VIP Networking" - should fail as it's at capacity.

### Test Event Feed
View any event to see the feed with announcements and comments.

### Test My Registrations
Login as Alice to see registrations for:
- Tech Summit 2024
- Welcome Party
- Robotics Workshop

## Environment Variables

The script uses the following environment variables (with defaults):

```env
DATABASE_URL=postgresql://youruser:yourpassword@localhost:5432/eventhub
MONGODB_URI=mongodb://localhost:27017/eventhub
```

If running via Docker, these are automatically set in `docker-compose.yml`.

## Troubleshooting

### "Can't reach database server"
- Ensure PostgreSQL container is running: `docker ps | grep postgres-db`
- Check DATABASE_URL environment variable
- Restart containers: `docker-compose restart postgres-db`

### "MongooseError: Operation buffering timed out"
- Ensure MongoDB container is running: `docker ps | grep mongo-db`
- Check MONGODB_URI environment variable
- Restart containers: `docker-compose restart mongo-db`

### "Prisma Client not found"
- Run: `npm run build` to generate Prisma Client

## Clean Database
The seed script automatically cleans all existing data before seeding. To manually clean:

```bash
# PostgreSQL
npx prisma migrate reset

# MongoDB
docker exec -it mongo-db mongosh eventhub --eval "db.dropDatabase()"
```

## Notes
- The script is idempotent - safe to run multiple times
- All dates are calculated relative to the current date
- User IDs are printed at the end for reference
- Password hashing uses bcrypt with 10 salt rounds
