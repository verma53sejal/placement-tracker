// FILE: frontend/package.json
{
  "name": "placement-frontend",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "axios": "^1.5.0",
    "lucide-react": "^0.279.0",
    "next": "13.5.4",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "framer-motion": "^10.16.4"
  },
  "devDependencies": {
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.31",
    "tailwindcss": "^3.3.3"
  }
}

// FILE: frontend/tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        darkBg: '#1a1a1a',
        darkCard: '#2d2d2d',
        accentGold: '#ffa116'
      }
    },
  },
  plugins: [],
}

// FILE: frontend/app/globals.css
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #1a1a1a;
  color: #e5e5e5;
}

/* Custom Scrollbar for dark theme */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}
::-webkit-scrollbar-track {
  background: #2d2d2d; 
}
::-webkit-scrollbar-thumb {
  background: #555; 
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #888; 
}

// FILE: frontend/app/layout.js
import './globals.css'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'

export const metadata = {
  title: 'PlacementTracker - Practice & Succeed',
  description: 'LeetCode-style placement preparation and tracking system.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex flex-col h-screen overflow-hidden bg-darkBg text-white">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-6 bg-[#1a1a1a]">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}

// FILE: frontend/components/Navbar.jsx
'use client'
import Link from 'next/link';

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-darkCard border-b border-gray-700">
      <div className="text-xl font-bold tracking-wider text-accentGold">
        PlacementTracker
      </div>
      <div className="flex gap-4">
        <Link href="/login" className="px-4 py-2 hover:bg-gray-700 rounded transition">Login</Link>
        <Link href="/dashboard" className="px-4 py-2 hover:bg-gray-700 rounded transition">Dashboard</Link>
        <Link href="/problems" className="px-4 py-2 hover:bg-gray-700 rounded transition">Problems</Link>
      </div>
    </nav>
  )
}

// FILE: frontend/components/Sidebar.jsx
'use client'
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, List, Award, Settings } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  const navItems = [
    { name: 'Dashboard', icon: <Home size={20} />, path: '/dashboard' },
    { name: 'Problems', icon: <List size={20} />, path: '/problems' },
    { name: 'Credits & Store', icon: <Award size={20} />, path: '/store' },
    { name: 'Settings', icon: <Settings size={20} />, path: '/settings' },
  ];

  return (
    <aside className="w-64 bg-darkCard border-r border-gray-700 p-4 space-y-2 hidden md:block">
      {navItems.map((item) => (
        <Link key={item.name} href={item.path} className={`flex items-center gap-3 p-3 rounded-lg transition ${pathname === item.path ? 'bg-gray-700 text-accentGold' : 'text-gray-300 hover:bg-gray-800'}`}>
          {item.icon}
          <span>{item.name}</span>
        </Link>
      ))}
    </aside>
  )
}

// FILE: frontend/components/StatsCard.jsx
export default function StatsCard({ title, value, subtext }) {
  return (
    <div className="bg-darkCard p-5 rounded-xl border border-gray-700 shadow-md transform transition hover:-translate-y-1">
      <h3 className="text-gray-400 text-sm font-semibold">{title}</h3>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
      {subtext && <p className="text-gray-500 text-xs mt-2">{subtext}</p>}
    </div>
  )
}

// FILE: frontend/components/ProblemCard.jsx
import Link from 'next/link';

export default function ProblemCard({ problem }) {
  const colorMap = { Easy: 'text-green-400', Medium: 'text-yellow-400', Hard: 'text-red-400' };
  return (
    <div className="bg-darkCard p-4 rounded-lg border border-gray-700 flex justify-between items-center hover:bg-gray-800 transition">
      <div>
        <Link href={`/problems/${problem._id || 1}`} className="text-lg font-medium hover:text-accentGold transition">{problem.title}</Link>
        <div className="flex gap-2 mt-2">
          {problem.tags?.map((tag, i) => (
            <span key={i} className="bg-gray-700 text-xs px-2 py-1 rounded">{tag}</span>
          ))}
        </div>
      </div>
      <span className={`font-semibold ${colorMap[problem.difficulty]}`}>{problem.difficulty}</span>
    </div>
  )
}

// FILE: frontend/components/CodeEditorPanel.jsx
'use client'
import { useState } from 'react';

export default function CodeEditorPanel({ onSubmit }) {
  const [code, setCode] = useState('// Write your code here...');

  return (
    <div className="flex flex-col h-full bg-[#1e1e1e] border border-gray-700 rounded-lg overflow-hidden">
      <div className="bg-[#2d2d2d] px-4 py-2 border-b border-gray-700 text-sm font-mono text-gray-300 flex justify-between items-center">
        <span>Javascript</span>
      </div>
      <textarea 
        className="flex-1 w-full bg-transparent text-gray-100 font-mono p-4 outline-none resize-none"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        spellCheck="false"
      />
      <div className="bg-[#2d2d2d] py-3 px-4 border-t border-gray-700 flex justify-end gap-3">
        <button className="px-5 py-2 bg-gray-700 hover:bg-gray-600 rounded text-sm transition">Run</button>
        <button onClick={() => onSubmit(code)} className="px-5 py-2 bg-green-600 hover:bg-green-700 rounded text-sm font-semibold transition">Submit</button>
      </div>
    </div>
  )
}

// FILE: frontend/app/page.js
import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/dashboard');
}

// FILE: frontend/app/login/page.jsx
'use client'
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post('http://localhost:5000/api/auth/login', { email, password });
      localStorage.setItem('token', data.token);
      router.push('/dashboard');
    } catch (error) {
      alert('Login failed: Invalid credentials');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh]">
      <form onSubmit={handleLogin} className="bg-darkCard p-8 rounded-xl w-full max-w-md border border-gray-700">
        <h2 className="text-2xl font-bold mb-6 text-center text-accentGold">Sign In</h2>
        <div className="space-y-4">
          <input 
            className="w-full p-3 bg-[#1a1a1a] rounded text-white outline-none border border-gray-600 focus:border-accentGold" 
            placeholder="Email" 
            type="email" 
            value={email} onChange={(e) => setEmail(e.target.value)} required 
          />
          <input 
            className="w-full p-3 bg-[#1a1a1a] rounded text-white outline-none border border-gray-600 focus:border-accentGold" 
            placeholder="Password" 
            type="password" 
            value={password} onChange={(e) => setPassword(e.target.value)} required 
          />
          <button className="w-full py-3 bg-accentGold text-black font-bold rounded hover:bg-yellow-500 transition">Log In</button>
        </div>
      </form>
    </div>
  )
}

// FILE: frontend/app/dashboard/page.jsx
'use client'
import { useEffect, useState } from 'react';
import axios from 'axios';
import StatsCard from '../../components/StatsCard';

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/users/dashboard', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error('Error fetching dashboard', err);
      }
    };
    fetchDashboard();
  }, []);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <h1 className="text-3xl font-bold text-accentGold">Welcome back, {data?.user?.username || 'User'}!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatsCard title="Total Solved" value={data?.user?.totalSolved || 0} subtext="Keep it up!" />
        <StatsCard title="Current Streak" value={data?.streak || 0} subtext="Days in a row" />
        <StatsCard title="Total Credits" value={data?.user?.credits || 0} subtext="Redeem in Store" />
        <StatsCard title="Global Rank" value="1,245" subtext="Top 15%" />
      </div>

      <div className="bg-darkCard p-6 rounded-xl border border-gray-700 min-h-[300px]">
        <h2 className="text-lg font-semibold mb-4">Activity Heatmap</h2>
        <div className="text-gray-400 text-sm flex items-center justify-center h-40 border border-dashed border-gray-600 rounded">
          GitHub-style heatmap integration will go here.
        </div>
      </div>
    </div>
  )
}

// FILE: frontend/app/problems/page.jsx
'use client'
import { useEffect, useState } from 'react';
import axios from 'axios';
import ProblemCard from '../../components/ProblemCard';

export default function Problems() {
  const [problems, setProblems] = useState([]);

  useEffect(() => {
    // Mock Data for demonstration if backend is not seeded
    setProblems([
      { _id: '1', title: 'Two Sum', difficulty: 'Easy', tags: ['Array', 'Hash Table'] },
      { _id: '2', title: 'Longest Substring', difficulty: 'Medium', tags: ['String', 'Sliding Window'] },
      { _id: '3', title: 'Merge K Sorted Lists', difficulty: 'Hard', tags: ['Linked List', 'Divide and Conquer'] },
    ]);
  }, []);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-3xl font-bold text-accentGold">Problem Set</h1>
      <div className="flex gap-4 mb-6">
        <input type="text" placeholder="Search problems..." className="flex-1 bg-darkCard border border-gray-700 rounded p-3 outline-none focus:border-accentGold" />
        <select className="bg-darkCard border border-gray-700 rounded p-3 text-white outline-none">
          <option>All Difficulties</option>
          <option>Easy</option>
          <option>Medium</option>
          <option>Hard</option>
        </select>
      </div>
      <div className="bg-darkCard rounded-xl border border-gray-700 p-2 space-y-2">
        {problems.map(p => <ProblemCard key={p._id} problem={p} />)}
      </div>
    </div>
  )
}

// FILE: frontend/app/problems/[id]/page.jsx
'use client'
import CodeEditorPanel from '../../../components/CodeEditorPanel';
import axios from 'axios';

export default function ProblemWorkspace({ params }) {
  const submitSolution = async (code) => {
    // Mock API call
    console.log("Submitting code:", code);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/api/problems/submit', {
        problemId: params.id,
        status: 'Accepted',
        timeSpent: 300
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Accepted! +1 Daily Streak');
    } catch (err) {
      console.error(err);
      alert('Must login first to submit!');
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-full gap-4">
      {/* Problem Description Pane */}
      <div className="lg:w-1/2 flex flex-col bg-darkCard text-white rounded-lg border border-gray-700 overflow-hidden">
        <div className="p-6 overflow-y-auto">
          <div className="flex items-center gap-4 mb-4">
            <h1 className="text-2xl font-bold">1. Two Sum</h1>
            <span className="text-green-400 font-semibold bg-green-400/10 px-2 py-1 text-sm rounded">Easy</span>
          </div>
          <p className="text-gray-300 leading-relaxed bg-[#1a1a1a] p-4 rounded mb-6">
            Given an array of integers <code>nums</code> and an integer <code>target</code>, return indices of the two numbers such that they add up to target.
            You may assume that each input would have exactly one solution, and you may not use the same element twice.
          </p>
          <div className="space-y-4">
            <div>
              <h3 className="font-semibold text-gray-200">Example 1:</h3>
              <pre className="mt-2 bg-[#1a1a1a] p-3 rounded text-sm font-mono text-gray-400">
                Input: nums = [2,7,11,15], target = 9<br/>
                Output: [0,1]<br/>
                Explanation: Because nums[0] + nums[1] == 9, we return [0, 1].
              </pre>
            </div>
          </div>
        </div>
      </div>

      {/* Editor Pane */}
      <div className="lg:w-1/2 h-[60vh] lg:h-full">
        <CodeEditorPanel onSubmit={submitSolution} />
      </div>
    </div>
  )
}
