# Project Requirements Document (PRD)

## 1. Project Overview

We are building a modern, full-stack online Snake game using the `snake-app-fullstack-starter` boilerplate. This application will let users create accounts, play a polished version of the classic Snake game in the browser, and submit their high scores to a persistent, global leaderboard. The project solves the common pain point of spending days on initial setup by providing a well-structured foundation with authentication, database integration, and UI components already in place.

This Snake game is being built to deliver a fun, competitive experience with minimal friction: users should be able to register or log in, jump straight into gameplay, and see their performance tracked over time. Success criteria include a smooth 60 fps game loop, secure user authentication, reliable score persistence in PostgreSQL, and a responsive UI that works across desktop browsers. A public leaderboard and a personalized player dashboard will showcase both competitive and personal progress.

---

## 2. In-Scope vs. Out-of-Scope

**In-Scope (v1.0):**

- User authentication and session management via Better Auth.  
- Core Snake game implemented in a Client Component (`GameBoard.tsx`) using an HTML `<canvas>`.  
- Persistent storage of user profiles and high scores in PostgreSQL using Drizzle ORM.  
- API routes (`/api/scores`) for submitting and fetching scores, protected by authentication checks.  
- A global leaderboard page (Server Component) that renders top scores server-side.  
- A personalized dashboard showing a user’s high score, average score, and recent game history.  
- UI built with Next.js App Router, React, TypeScript, Tailwind CSS, and `shadcn/ui`.  
- Docker configuration for consistent local development and Vercel deployment for production.  
- Basic input validation with Zod on score submissions.  
- Unit tests for core game logic (using Vitest or Jest) and an end-to-end test (using Playwright) covering signup → play → leaderboard.

**Out-of-Scope (v1.0, planned for later phases):**

- Real-time live updating leaderboard via WebSockets or Pusher.  
- Multiplayer or simultaneous co-op Snake modes.  
- Mobile-specific native apps (React Native or SwiftUI).  
- Advanced power-ups, skins, or level progression.  
- In-game chat or social sharing integrations.  
- CI/CD beyond basic Vercel integration (no production-grade pipelines yet).  

---

## 3. User Flow

A first-time visitor lands on the public homepage. They see a “Sign Up” and “Log In” button in the header. After clicking “Sign Up,” they fill out an email, password, and display name form. Upon successful registration, they’re redirected to their personal dashboard where basic stats (no games played yet) are displayed alongside a “Play Snake” button in the navigation bar.

When the user clicks “Play Snake,” they arrive on the `/game` page hosting the `GameBoard` component. The game starts at the click of a button, running at ~60 fps and responding to arrow key input. When the snake collides with itself or a wall, the game ends and a “Game Over” modal appears showing the final score and two options: “Submit Score” or “Play Again.” On “Submit Score,” the client sends a POST request to `/api/scores`, and upon success, the user can choose to view the updated global leaderboard or return to the dashboard.

---

## 4. Core Features

- **User Authentication**: Registration, login, logout using Better Auth; protects API routes.  
- **Game Canvas (`GameBoard.tsx`)**: HTML `<canvas>` based Snake game with keyboard controls; separate game logic in `lib/game-engine.ts`.  
- **Score Submission API**: `/api/scores` endpoint with Zod validation, session check, and Drizzle ORM insertion.  
- **Global Leaderboard**: Server Component at `/leaderboard` fetching and displaying top scores.  
- **Player Dashboard**: Displays personal stats (high score, average, history) at `/dashboard`.  
- **Database Schemas**: `users` table (existing), new `scores` table (`score`, `userId`, `createdAt`).  
- **UI Components**: Buttons, modals, tables, forms styled with Tailwind CSS and `shadcn/ui`, dark mode support.  
- **Containerization**: Dockerfile and `docker-compose.yaml` for uniform dev environments.  
- **Deployment**: Vercel configuration for one-click deployment.  
- **Testing**: Unit tests for game logic; Playwright end-to-end test for core signup-play-submit flow.  

---

## 5. Tech Stack & Tools

- **Frontend**: Next.js (App Router), React, TypeScript, Tailwind CSS, `shadcn/ui`.  
- **Backend & API**: Next.js API Routes (Node.js), TypeScript.  
- **Database**: PostgreSQL accessed via Drizzle ORM and migrations via Drizzle Kit.  
- **Auth**: Better Auth for user registration, login, and session handling.  
- **Validation**: Zod for schema validation on API payloads.  
- **Testing**: Vitest or Jest for unit tests; Playwright for end-to-end tests.  
- **Containerization**: Docker and Docker Compose.  
- **Hosting**: Vercel for production deployment.  
- **Development Tools**: VS Code with integrations for Prettier, ESLint, and optionally Windsurf/Cursor for AI-powered assistance.  

---

## 6. Non-Functional Requirements

- **Performance**: Game loop must run at ~60 fps on modern desktop browsers; page load times < 1 s for authenticated routes.  
- **API Latency**: Score submission and leaderboard fetch should complete within 200 ms under normal load.  
- **Security**: Protect all write API routes via session checks; use HTTPS in production; sanitize inputs with Zod.  
- **Scalability**: Design DB schema and indexes to handle thousands of score entries; plan for read-heavy leaderboard queries.  
- **Usability**: Accessible via keyboard only; responsive layout down to 640 px width; dark mode toggle.  
- **Maintainability**: Enforce TypeScript strict mode; keep pure game logic decoupled for easier testing.  

---

## 7. Constraints & Assumptions

- Node.js v18+ environment and PostgreSQL v13+ must be available.  
- Better Auth service is configured and its env variables are set.  
- Vercel supports Next.js App Router deployments out of the box.  
- Players use modern browsers with Canvas API support (Chrome, Firefox, Edge, Safari).  
- No real-time socket service (e.g., Pusher) is available in v1.  

---

## 8. Known Issues & Potential Pitfalls

- **Cheating Risk**: Users may attempt to spoof score submissions. Mitigation: strict Zod validation, server-side sanity checks (e.g., max conceivable score).  
- **Canvas Performance**: Complex rendering could drop frames. Mitigation: keep draw calls minimal, use `requestAnimationFrame`, throttle if needed.  
- **Database Migration Conflicts**: Multiple devs adding schemas. Mitigation: use Drizzle Kit for versioned migrations and require PR reviews for schema changes.  
- **API Rate Limits**: If hosted on Vercel, hitting free-tier limits. Mitigation: consider caching leaderboard for a short TTL or add basic throttling.  
- **Cross-Component State**: Game state leakage. Mitigation: keep game logic in `lib/game-engine.ts` and use local React state only in `GameBoard.tsx`.


*This PRD is designed as the single source of truth for the AI model. Subsequent documents—Tech Stack outlines, Frontend Guidelines, Backend Structure, App Flow, File Structure, and IDE Rules—can be generated unambiguously from it.*