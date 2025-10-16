# Frontend Guidelines for snake-app-fullstack-starter

This document outlines the frontend architecture, design principles, technologies, and best practices for building the Snake game application. It is written in clear, everyday language so anyone can understand how the frontend is set up, maintained, and extended.

## 1. Frontend Architecture

### Overview of Frameworks and Libraries
- **Next.js (App Router)**: Provides folder-based routing, server and client components, and built-in support for API routes. We use Next.js for page rendering, data fetching, and hosting the game.
- **TypeScript**: Adds type safety across components, API routes, and game logic to catch errors at compile time.
- **Tailwind CSS**: A utility-first CSS framework that speeds up styling without writing custom CSS classes.
- **shadcn/ui**: A library of pre-built, accessible UI components styled with Tailwind.

### Scalability, Maintainability, and Performance
1. **Scalability**: Modular folder structure (`app/`, `components/`, `lib/`), Server vs. Client components, and clear separation between UI and game logic let you add new features without clutter.
2. **Maintainability**: TypeScript types and a utility file (`lib/game-engine.ts`) isolate pure game logic. API routes under `app/api/` keep backend calls organized.
3. **Performance**: Server Components fetch and render data on the server (e.g., leaderboard), while Client Components handle interactive parts (the game). Tailwind’s Just-In-Time compilation and purging unused CSS keep bundle sizes small.

## 2. Design Principles

### Key Principles
- **Usability**: Simple, intuitive controls—arrow keys to play, clear buttons to start or restart.
- **Accessibility**: Keyboard focus states, ARIA labels on buttons and modals, semantic HTML for screen readers.
- **Responsiveness**: Fluid layouts adapt from desktop to mobile. The game canvas scales while maintaining aspect ratio.
- **Consistency**: Uniform spacing, typography, and button styles throughout the app.

### Application in UI Design
- Buttons and inputs from `shadcn/ui` ensure consistent look and behavior.
- Dark mode support is baked into Tailwind’s configuration, matching the gaming aesthetic.
- Clear visual feedback on user actions (hover, click, game over state).

## 3. Styling and Theming

### Styling Approach
- **Tailwind CSS** for utility classes. No separate BEM or SMACSS is needed because Tailwind provides a consistent system.
- **shadcn/ui** components are styled with Tailwind under the hood, giving ready-to-use modals, tables, and forms.

### Theming
- Dark mode is toggled via a CSS class (`dark`) on the `<html>` element.
- Theme colors are defined in `tailwind.config.js` under the `theme.extend.colors` section.

### Visual Style
- **Style**: Modern flat design with subtle glassmorphism on modals (semi-transparent backgrounds, soft shadows).
- **Font**: Inter (from Google Fonts) for readability and a modern feel.

### Color Palette
- **Primary**: #10B981 (emerald green)
- **Secondary**: #3B82F6 (blue)
- **Accent**: #F59E0B (amber)
- **Background**: #1F2937 (dark slate) in dark mode, #F9FAFB (light gray) in light mode
- **Text**: #F3F4F6 (light) on dark, #111827 (dark) on light

## 4. Component Structure

### Organization and Reuse
- **app/**: Page routes (e.g., `app/game/page.tsx`, `app/leaderboard/page.tsx`).
- **app/api/**: API handlers (e.g., `app/api/scores/route.ts`).
- **components/**: Reusable UI pieces.
  - `components/game/` for game-specific elements: `GameBoard.tsx`, `ScoreDisplay.tsx`, `GameOverModal.tsx`.
- **lib/**: Pure functions and game engine logic (`lib/game-engine.ts`).
- **db/schema/**: Drizzle ORM schema files (`schema.ts`).
- **types/**: Shared TypeScript types (e.g., `types/game.ts`).

### Benefits of Component-Based Architecture
- **Isolation**: Each component has its own styles and logic, reducing side effects.
- **Reusability**: UI pieces (buttons, modals) can be used across multiple pages.
- **Testability**: Small, focused components are easier to unit test.

## 5. State Management

### Game State
- **Client-side**: The main `GameBoard.tsx` uses React’s `useState` and `useEffect` for the snake position, direction, and food coordinates.
- **Reducer Pattern**: For more complex state transitions (e.g., pausing, resetting), `useReducer` can be introduced in the game component.

### Persistent and Shared State
- **User Data & Scores**: Fetched or mutated via Next.js API routes and Drizzle ORM. Use React Query (optional) to cache and synchronize server data easily.
- **Global Theme**: Tailwind dark mode toggling via a context provider or a simple `useTheme` hook.

## 6. Routing and Navigation

### Routing with Next.js App Router
- Routes are file-based under `app/`. For example:
  - `/game`: Main gameplay page.
  - `/leaderboard`: Server-rendered list of high scores.
  - `/api/scores`: POST endpoint to submit scores.
- **Server Components** by default. Add `'use client'` at the top of files that need browser APIs, like the game canvas.

### Navigation Structure
- A top navigation bar (or sidebar) links to Home, Game, Leaderboard, and Dashboard.
- Breadcrumbs or back buttons help users return to previous pages.

## 7. Performance Optimization

- **Lazy Loading**: Dynamically import non-critical components (e.g., GameOverModal) with `next/dynamic`.
- **Code Splitting**: Leverage Next.js automatic splitting per route. Keep the canvas game code in a client component to avoid bundling it into server pages.
- **Asset Optimization**: Compress images, serve SVGs for icons, and let Vercel’s CDN handle caching.
- **Tailwind Purge**: Configured in `tailwind.config.js` to remove unused classes in production.
- **Memoization**: Use `React.memo` or `useMemo` for expensive calculations, such as collision detection utilities, if needed.

## 8. Testing and Quality Assurance

### Unit Tests
- **Vitest** or **Jest**: Test pure functions in `lib/game-engine.ts` (snake movement, collision detection).
- **React Testing Library**: Test components like `ScoreDisplay` and `GameOverModal` for correct rendering and interactions.

### Integration Tests
- Verify the flow of submitting a score: launch the game, finish a round, POST to `/api/scores`, and confirm database insertion (mocked via Drizzle’s in-memory setup).

### End-to-End Tests
- **Playwright**: Simulate a user signing in, playing a short game, and viewing their score on the leaderboard.

### Linters and Formatters
- **ESLint** with TypeScript rules and Next.js plugin.
- **Prettier** for consistent code formatting.
- **Husky** + **lint-staged**: Run linters on staged files before commit.

## 9. Conclusion and Overall Frontend Summary

This guideline captures how the `snake-app-fullstack-starter` frontend is built, from the underlying architecture to styling, component structure, state management, routing, performance, and testing. By following these principles and tools:

- You ensure a **scalable** and **maintainable** codebase.
- You deliver a **performant**, **responsive**, and **accessible** gaming experience.
- You maintain **high code quality** with strong typing, linting, and testing.

With this foundation, you can confidently extend the Snake game—adding real-time leaderboards, new power-ups, or multiplayer modes—while keeping the frontend robust and consistent.