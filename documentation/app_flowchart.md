flowchart TD
  A[Landing Page] --> B{User authenticated?}
  B -->|No| C[Show Login Page]
  C --> B
  B -->|Yes| D[Dashboard]
  D --> E[Navigate to Game Page]
  E --> F[GameBoard Component]
  F --> G[Game Over]
  G --> H{Submit score?}
  H -->|Yes| I[Send score to API]
  I --> J[Leaderboard Page]
  H -->|No| D
  J --> D