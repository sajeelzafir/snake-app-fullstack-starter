# Backend Structure Document

## 1. Backend Architecture

Our backend is built on the server-side features of Next.js, organized around modern design patterns to ensure it’s easy to grow, maintain, and run quickly:

- **Framework**: Next.js App Router with API Routes.
- **Language**: TypeScript for consistency and fewer runtime errors.
- **Authentication**: Better Auth manages user sessions and protects endpoints.
- **ORM**: Drizzle ORM provides type-safe database queries on top of PostgreSQL.

How this supports our goals:

- **Scalability**: Next.js can scale horizontally on Vercel, spun up on demand. Drizzle ORM’s connection pooling keeps database access efficient as traffic grows.
- **Maintainability**: Clear separation of concerns (API routes, utility libraries, database layer) and TypeScript types throughout make it easy to update or onboard new developers.
- **Performance**: Server Components fetch data close to the edge on Vercel, while Client Components only load what’s needed for real-time game interactions.

## 2. Database Management

We use PostgreSQL, a reliable SQL database, in combination with Drizzle ORM:

- **Type**: Relational (SQL).
- **Database System**: PostgreSQL.
- **Data Access**: Drizzle ORM’s query builder ensures all reads and writes are type-checked at compile time.
- **Connection Pooling**: Managed by Drizzle (or a lightweight pooler like PgBouncer) to handle many simultaneous users.
- **Migrations**: Drizzle Kit generates versioned migration files so schema changes are tracked and can be rolled back if needed.

Data is organized into a set of tables: user accounts, submitted scores, and (optional) game session history. All tables have `createdAt` timestamps for auditing and leaderboard sorting.

## 3. Database Schema

### Human-Readable Format

1. **Users**
   - Unique user ID
   - Email address (unique)
   - Hashed password
   - Display name
   - Creation timestamp

2. **Scores**
   - Unique score ID
   - Reference to user ID
   - Numeric score value
   - Submission timestamp

3. *(Optional)* **GameSessions**
   - Unique session ID
   - Reference to user ID
   - Score achieved
   - Duration of session
   - Start and end timestamps

### SQL Schema (PostgreSQL)

```sql
-- Users table (managed by Better Auth system)
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  hashed_password TEXT NOT NULL,
  display_name VARCHAR(100),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Scores table for leaderboard
CREATE TABLE scores (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  score INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Optional: Game sessions history
CREATE TABLE game_sessions (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  score INTEGER NOT NULL,
  duration_seconds INTEGER,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ NOT NULL
);
```  

## 4. API Design and Endpoints

All backend logic runs under Next.js API Routes, following RESTful principles:

- **Authentication Middleware**: Each route checks the user’s session via Better Auth before proceeding.
- **Validation**: We use a schema library (like Zod) to validate incoming data, preventing invalid or malicious inputs.

Key endpoints:

- **POST /api/scores**
  - Purpose: Submit a new high score.
  - Flow: Validate session → validate payload → insert into `scores` → return success.

- **GET /api/scores/top**
  - Purpose: Fetch the top N scores for the global leaderboard.
  - Flow: Query `scores` ordered by `score DESC`, limit N → return list.

- **GET /api/users/me/scores**
  - Purpose: Retrieve the logged-in user’s score history.
  - Flow: Validate session → query `scores` by `user_id` → return history.

These endpoints allow the frontend GameBoard and leaderboard pages to keep data in sync with the database.

## 5. Hosting Solutions

We deploy our backend on Vercel, which offers:

- **Serverless Functions**: Next.js API Routes run as serverless functions, auto-scaling with demand.
- **Edge Network & CDN**: Static assets and Server Component responses are cached at the edge for fast load times worldwide.
- **One-Click Deploy**: Continuous deployment from GitHub pushes makes it easy to release new features.
- **Cost Efficiency**: Pay-per-use pricing ensures small projects stay low-cost, while scaling is seamless.

Local development is containerized via Docker for consistency across developer machines. Production runs on Vercel’s managed cloud.

## 6. Infrastructure Components

- **Load Balancer**: Vercel’s routing layer automatically distributes traffic across serverless instances.
- **Content Delivery Network (CDN)**: Static files and cached API responses are served from edge locations.
- **Caching**:
  - **Edge Caching**: Server Component responses can be cached with default or custom TTLs.
  - **Database Query Caching**: In-memory cache (e.g., Redis) can be added in front of frequently read endpoints like `/api/scores/top` to reduce DB load.
- **Connection Pooler**: Drizzle ORM’s built-in pooling or an external pooler ensures the database can handle concurrent requests.

All parts work together to minimize latency, balance load, and deliver a smooth user experience.

## 7. Security Measures

- **Authentication**: Better Auth issues secure, HTTP-only cookies or tokens to manage sessions.
- **Authorization**: Protected API routes reject requests from unauthenticated users.
- **Input Validation**: Zod (or a similar schema library) checks all incoming data to prevent SQL injection and malformed payloads.
- **Encryption**:
  - **In Transit**: TLS/HTTPS is enforced on all requests.
  - **At Rest**: PostgreSQL’s built-in disk encryption (when enabled) protects data on the server.
- **Environment Variables**: Secrets (database URLs, Auth keys) are stored outside code in `.env` files and Vercel’s secret management.

These measures ensure user data stays private and the system remains robust against common attacks.

## 8. Monitoring and Maintenance

- **Logging**:
  - Application logs from Next.js API Routes are captured by Vercel’s logging system.
  - Database logs (slow queries, errors) are monitored via the Postgres dashboard or an external tool.
- **Performance Metrics**:
  - Vercel Analytics for request times and error rates.
  - Drizzle query metrics (optional) via a logging adapter.
- **Alerts**: Integrations with services like Slack or email to notify the team of errors or downtime.
- **Maintenance Strategy**:
  - **Automated Migrations**: Drizzle Kit runs pending migrations on deploy.
  - **Dependency Updates**: Regular audits and scheduled dependency updates via GitHub Dependabot.
  - **Backups**: Daily database backups, with retention for disaster recovery.

## 9. Conclusion and Overall Backend Summary

This backend is designed to power a full-featured Snake game with user accounts, score tracking, and leaderboards. By combining Next.js API Routes, Better Auth, Drizzle ORM, and PostgreSQL, we achieve:

- **Reliable Authentication** tied directly to game data.
- **Type-Safe Database Access** for worry-free queries and migrations.
- **Scalable Serverless Hosting** on Vercel with edge caching and automatic scaling.
- **Clear Separation of Concerns**: Game logic sits in client-side components, while the backend handles data persistence and security.

Together, these components create a backend that’s easy to understand, simple to maintain, and ready to scale as more players join your Snake game.
