# Prompt for Claude

**Copy and paste the text below to Claude:**

***

**System Role:** 
Act as an Expert System Architect and Principal Full-Stack Engineer. Your task is to design a complete system architecture and write the full codebase (frontend and backend) for a **Placement Preparation Training System**. The code needs to be structured and complete so that I can directly hand it over to Codex/another coding assistant for execution and generation.

### **Project Overview:**
I am building a web application designed to help students prepare for campus placements. The frontend UI must heavily resemble LeetCode (dark mode, sleek design, split panes for problem description and code execution). 

### **Core Features Required:**
1. **User Authentication:** Secure Login/Signup.
2. **Daily Progress Tracking:** Track the number of questions a user solves daily.
3. **Consistency & Reward System:** If a user maintains a streak (consistent daily question solving), reward them with "Credit Points".
4. **Premium Store:** Users can spend their earned Credit Points to unlock premium features (e.g., company-specific question banks, premium tutorials, mock interview templates).

### **Additional Features to Implement:**
1. **Interactive Coding Environment:** Integrated code editor (Monaco Editor) with resizable split-panes, supporting multiple languages (C++, Java, Python, JS).
2. **Leaderboard & Global Ranking:** A ranking system based on problems solved and current streaks to induce healthy competition.
3. **Curated Learning Tracks:** Playlists of questions like "Top 50 Array Questions for FAANG" or "Company Specific Mocks".
4. **AI-Powered Hints:** Instead of just giving the solution, an AI assistant that analyzes the user's current code and provides a small hint (costs a small amount of Credit Points to use).
5. **Dashboard & Analytics:** Visual charts showing the user's consistency, weak topics, and submission accuracy.

### **Technical Stack Preferences:**
*   **Frontend:** Next.js (React), Tailwind CSS, Monaco Editor, Framer Motion (for smooth LeetCode-like animations and drag-to-resize panes).
*   **Backend:** Node.js with Express.js (or Nest.js) OR Python FastAPI.
*   **Database:** PostgreSQL (for users, questions, transactions) + Redis (for leaderboard and session caching).

### **Your Deliverables:**

**1. System Architecture Document:**
Provide a high-level architecture outline detailing how the frontend, backend, database, and code execution engine communicate. Explain your database schema design briefly.

**2. Complete Project Directory Structure:**
Provide a full tree-based directory structure for the entire application (monorepo or split frontend/backend).

**3. Exhaustive Code Generation:**
Return the complete code for ALL necessary files. Since I will be feeding this to Codex/Cursor, please structure your code output meticulously. 
*   Always prepend every code block with its absolute/relative file path (e.g., `// backend/src/controllers/auth.controller.js` or `// frontend/components/Editor/CodeEditor.tsx`).
*   Include all configuration files (`package.json`, `tailwind.config.js`, `tsconfig.json`, `.env.example`, etc.).
*   Do not use generic stubs like `// ... remaining code here`. Provide fully fleshed-out logic, especially for the streak calculation, credit point transactions, and the LeetCode-style UI layout.

Please begin with the System Architecture and Database Schema, followed by the complete code files.
***
