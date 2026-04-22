"use client";
import { useEffect, useState } from "react";
import { API } from "@/services/api";
import StatsCard from "@/components/StatsCard";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";
import { Trophy, Star, Zap, ChevronRight } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [profile, setProfile] = useState(null);
  const [daily, setDaily] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get("/analytics"),
      API.get("/users/profile"),
      API.get("/daily")
    ])
      .then(([resAnalytics, resProfile, resDaily]) => {
        setAnalytics(resAnalytics.data);
        setProfile(resProfile.data);
        setDaily(resDaily.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error loading dashboard data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="p-8 text-white flex justify-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div></div>;

  const xpProgress = profile ? (profile.xp % 100) : 0;
  
  // Set date bounds for heatmap
  const today = new Date();
  const shiftDate = (date, numDays) => {
    const newDate = new Date(date);
    newDate.setDate(newDate.getDate() + numDays);
    return newDate;
  };
  const startDate = shiftDate(today, -150);

  return (
    <div className="space-y-6 max-w-6xl mx-auto p-4 text-white">
      
      {/* Header and Level/XP Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-600">
            Welcome back, {profile?.username || "Coder"}!
          </h1>
          <p className="text-gray-400 mt-1">Ready to crush some code today?</p>
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gray-900 border border-gray-800 p-4 rounded-xl min-w-[300px] shadow-lg relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/10 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2"></div>
          
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 w-8 h-8 rounded-full flex items-center justify-center font-bold shadow-[0_0_15px_rgba(59,130,246,0.5)]">
                {profile?.level || 0}
              </div>
              <span className="font-semibold tracking-wide">Level {profile?.level || 0}</span>
            </div>
            <span className="text-sm text-gray-400 font-mono">{profile?.xp || 0} Total XP</span>
          </div>

          <div className="w-full bg-gray-800 h-3 rounded-full mt-3 overflow-hidden shadow-inner">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${xpProgress}%` }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="bg-gradient-to-r from-blue-400 to-blue-600 h-full rounded-full relative"
            >
              <div className="absolute top-0 right-0 bottom-0 left-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%,transparent_100%)] bg-[length:20px_20px] animate-[shimmer_2s_linear_infinite]"></div>
            </motion.div>
          </div>
          <p className="text-xs text-right mt-1 text-gray-500">{100 - xpProgress} XP to Level {profile ? profile.level + 1 : 1}</p>
        </motion.div>
      </div>

      {/* Daily Challenge Card */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="relative bg-gradient-to-r from-gray-900 to-gray-800 border-l-4 border-l-yellow-500 border border-gray-700/50 p-6 rounded-xl shadow-2xl overflow-hidden group hover:border-yellow-500/50 transition-colors"
      >
        <div className="absolute -right-10 -top-10 text-yellow-500/5">
          <Trophy size={150} />
        </div>
        
        <div className="flex justify-between items-center relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Star className="text-yellow-500 fill-yellow-500" size={18} />
              <h2 className="text-sm font-bold text-yellow-500 tracking-wider uppercase">Daily Challenge</h2>
            </div>
            <h3 className="text-2xl font-bold text-white mb-1 group-hover:text-yellow-400 transition-colors">{daily?.title || "No Daily Set"}</h3>
            <div className="flex gap-3 text-sm text-gray-400 font-medium">
               <span className={daily?.difficulty === 'Easy' ? 'text-green-400' : daily?.difficulty === 'Medium' ? 'text-yellow-400' : 'text-red-400'}>
                 {daily?.difficulty}
               </span>
               <span>•</span>
               <span className="flex items-center gap-1 text-blue-400"><Zap size={14}/> {daily?.difficulty === 'Easy' ? '+10' : daily?.difficulty === 'Medium' ? '+20' : '+40'} XP</span>
            </div>
          </div>
          
          {daily?._id && (
            <Link href={`/problems/${daily._id}`} className="bg-yellow-500 hover:bg-yellow-400 text-yellow-950 px-6 py-3 rounded-lg font-bold shadow-lg shadow-yellow-500/20 transform transition hover:-translate-y-0.5 flex items-center gap-2">
                Solve Now <ChevronRight size={18} />
            </Link>
          )}
        </div>
      </motion.div>
      
      {/* Quick Stats Grid */}
      <motion.div 
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: 0.2 }}
         className="grid grid-cols-1 md:grid-cols-4 gap-4"
      >
        <StatsCard title="Total Solved" value={profile?.totalSolved || 0} subtext="Problems completed" />
        <StatsCard title="Current Streak" value={profile?.streak || 0} subtext="Days in a row" />
        <StatsCard title="Credits" value={profile?.credits || 0} subtext="Available balance" />
        <StatsCard title="Accuracy" value={`${analytics?.accuracy || 0}%`} subtext="Correct sumbissions" />
      </motion.div>

      {/* Analytics Charts */}
      <motion.div 
         initial={{ opacity: 0, y: 20 }}
         animate={{ opacity: 1, y: 0 }}
         transition={{ delay: 0.3 }}
         className="grid grid-cols-1 md:grid-cols-2 gap-6"
      >
        {/* Heatmap */}
        <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-lg flex flex-col hover:border-gray-700 transition-colors">
          <h2 className="text-lg font-semibold mb-6 text-gray-200">Activity Distribution</h2>
          <div className="flex-1" style={{ width: '100%' }}>
            <CalendarHeatmap
              startDate={startDate}
              endDate={today}
              values={analytics?.heatmap || []}
              classForValue={(value) => {
                if (!value || value.count === 0) return "color-empty";
                return `color-scale-${Math.min(value.count, 4)}`;
              }}
              titleForValue={(value) => {
                if (!value) return "No activity";
                return `${value.count} submissions on ${value.date}`;
              }}
            />
          </div>
          <style dangerouslySetInnerHTML={{__html: `
            .react-calendar-heatmap .color-empty { fill: #1f2937; }
            .react-calendar-heatmap .color-scale-1 { fill: #0e4429; }
            .react-calendar-heatmap .color-scale-2 { fill: #006d32; }
            .react-calendar-heatmap .color-scale-3 { fill: #26a641; }
            .react-calendar-heatmap .color-scale-4 { fill: #39d353; }
            .react-calendar-heatmap text { fill: #6b7280; font-size: 10px; font-family: inherit; }
            .react-calendar-heatmap rect { rx: 2; ry: 2; border-radius: 4px; }
            @keyframes shimmer { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
          `}} />
        </div>

        {/* Weak Topics */}
        <div className="bg-gray-900 border border-gray-800 p-6 rounded-xl shadow-lg hover:border-gray-700 transition-colors">
          <h2 className="text-lg font-semibold mb-6 text-gray-200">Target Areas (Weak Topics)</h2>
          {analytics?.weakTopics && analytics.weakTopics.length > 0 ? (
            <div className="h-[180px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.weakTopics}>
                  <XAxis dataKey="topic" tick={{fill: '#9ca3af', fontSize: 12}} axisLine={false} tickLine={false} tickMargin={10} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}} 
                    contentStyle={{backgroundColor: 'rgba(15,23,42,0.9)', border: '1px solid #334155', borderRadius: '12px', backdropFilter: 'blur(4px)'}} 
                    itemStyle={{color: '#f87171'}}
                  />
                  <Bar dataKey="count" fill="url(#colorRed)" radius={[4, 4, 0, 0]}>
                    <defs>
                      <linearGradient id="colorRed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f87171" stopOpacity={1}/>
                        <stop offset="100%" stopColor="#b91c1c" stopOpacity={0.8}/>
                      </linearGradient>
                    </defs>
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[180px] flex flex-col items-center justify-center text-gray-500">
              <Trophy size={32} className="mb-2 text-gray-700 mx-auto" />
              <p>No weak topics detected yet.</p>
              <p className="text-xs">Keep solving problems!</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
