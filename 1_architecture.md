# 1. SYSTEM ARCHITECTURE

## Overview: Monolith vs. Microservices
We will use a **Monolith Architecture** with decoupled internal services. Given the current scope (a placement preparation tracker), a Monolith is the most efficient choice because:
1. It reduces infrastructure complexity (no need for inter-service communication over network).
2. Easy to deploy and maintain on platforms like Vercel (frontend) and Render/Heroku (backend).
3. The domain (users, problems, progress) is highly cohesive. Separation into distinct files and modules (Controllers, Services) within the monolith keeps the architecture clean and scalable.

## Data Flow
1. **Client (Next.js):** Sends requests via Fetch/Axios (e.g., login, submit code).
2. **Backend (Express):** Receives HTTP requests. The router forwards them to respective Controllers.
3. **Middleware:** `authMiddleware.js` verifies the JWT token attached to protected routes.
4. **Controllers & Services:** Contains business logic (e.g., grading a submission, updating the streak, calculating credit rewards).
5. **Database (MongoDB):** Mongoose schemas ensure data validation before persisting documents.

---

# 2. FULL DIRECTORY STRUCTURE

```text
/placement-system
│
├── /backend
│   ├── /config
│   │   └── db.js
│   ├── /controllers
│   │   ├── authController.js
│   │   ├── problemController.js
│   │   └── userController.js
│   ├── /middleware
│   │   └── auth.js
│   ├── /models
│   │   ├── Problem.js
│   │   ├── Streak.js
│   │   ├── Submission.js
│   │   ├── Transaction.js
│   │   └── User.js
│   ├── /routes
│   │   ├── authRoutes.js
│   │   ├── problemRoutes.js
│   │   └── userRoutes.js
│   ├── /services
│   │   ├── rewardService.js
│   │   └── streakService.js
│   ├── package.json
│   └── server.js
│
└── /frontend
    ├── /app
    │   ├── /dashboard
    │   │   └── page.jsx
    │   ├── /login
    │   │   └── page.jsx
    │   ├── /problems
    │   │   ├── /[id]
    │   │   │   └── page.jsx
    │   │   └── page.jsx
    │   ├── globals.css
    │   ├── layout.js
    │   └── page.js
    ├── /components
    │   ├── CodeEditorPanel.jsx
    │   ├── Navbar.jsx
    │   ├── ProblemCard.jsx
    │   ├── Sidebar.jsx
    │   └── StatsCard.jsx
    ├── package.json
    └── tailwind.config.js
```

---

# 3. DATABASE DESIGN (Mongoose Schemas)

1. **User Schema (`User.js`):**
   - `username`, `email`, `password` (String)
   - `credits` (Number, default: 0)
   - `totalSolved` (Number, default: 0)
2. **Problem Schema (`Problem.js`):**
   - `title`, `description`, `difficulty` (String)
   - `tags` ([String]), `companies` ([String])
   - `testCases` ([Object])
3. **Submission Schema (`Submission.js`):**
   - `userId`, `problemId` (Ref, ObjectId)
   - `status` (String: 'Accepted', 'Wrong Answer')
   - `timeSpent` (Number), `date` (Date)
4. **Streak Schema (`Streak.js`):**
   - `userId` (Ref, ObjectId, unique)
   - `currentStreak` (Number, default: 0)
   - `lastActiveDate` (Date)
5. **Transaction Schema (`Transaction.js`):**
   - `userId` (Ref, ObjectId)
   - `amount` (Number: positive for earn, negative for spend)
   - `reason` (String)
   - `date` (Date)
