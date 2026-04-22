# PlacementTracker

## Overview
PlacementTracker is a fully functional, production-ready LeetCode-style platform designed to help students and software engineers prepare for technical interviews. It gamifies the learning process with daily challenges, an XP leveling system, streak tracking, and interactive heatmaps.

---

## 🚀 Features
- **Authentication**: Secure JWT-based registration and login with encrypted passwords (bcrypt).
- **Interactive Problem Solving**: Dedicated split-pane UI with problem descriptions and an integrated code editor. 
- **Gamification Engine**: Daily Challenges, XP distribution based on problem difficulty, dynamic Leveling up, and daily streak tracking.
- **Global Leaderboard**: Discover top performers globally ranked by total credits, levels, and problems solved.
- **Personalized Analytics Dashboard**: Github-style activity heatmap plotting daily coding consistency alongside detailed Recharts visualizations tracking weak topics based on erroneous submissions.
- **Enterprise Security & Performance**: Global error handlers, NoSQL index optimized models, rigorous Input API Validation via `express-validator`, and performant `.lean()` Mongo queries.

---

## 🛠 Tech Stack
- **Frontend**: Next.js (App Router), React, Tailwind CSS, Framer Motion, Recharts, React-Calendar-Heatmap.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Atlas) + Mongoose ODM.
- **DevOps**: Render (Backend), Vercel (Frontend). Configured securely utilizing dynamic CORS and abstract ENV routing.

---

## 📸 Screenshots

| Dashboard | Problem Execution |
|---|---|
| ![Dashboard Placeher](https://via.placeholder.com/600x400/1f2937/FFFFFF?text=Dashboard+Heatmap+%26+Stats) | ![Editor Placeholder](https://via.placeholder.com/600x400/1e1e1e/4ade80?text=Code+Editor+Panel) |

---

## 🔌 Setup & Local Installation

1. **Clone the repository**
   \`\`\`bash
   git clone https://github.com/your-username/placement-tracker.git
   cd placement-tracker
   \`\`\`

2. **Backend Setup**
   \`\`\`bash
   cd backend
   npm install
   \`\`\`
   - Create a `.env` file containing `MONGO_URI`, `JWT_SECRET`, and `FRONTEND_URL`.
   - Seed the initial problems: `node seed.js`
   - Run the server: `npm run dev`

3. **Frontend Setup**
   \`\`\`bash
   cd ../frontend
   npm install
   \`\`\`
   - Create a `.env.local` containing `NEXT_PUBLIC_API_URL=http://localhost:5000/api`.
   - Run the client: `npm run dev`

---

## 🌎 Live Deployment

- **Frontend Application (Vercel)**: [https://your-app.vercel.app](https://your-app.vercel.app)
- **Backend API (Render)**: [https://your-api.onrender.com](https://your-api.onrender.com)
