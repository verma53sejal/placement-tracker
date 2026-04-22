"use client";
import { useEffect, useState } from "react";
import { API } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, User, Bell, Shield, LogOut, Lock, Check, Eye, EyeOff } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function SettingsPage() {
  const [profile, setProfile] = useState(null);
  const [activeTab, setActiveTab] = useState("general");
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  useEffect(() => {
    API.get("/users/profile")
      .then((res) => {
        setProfile(res.data);
        setUsername(res.data.username);
        setEmail(res.data.email);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    toast.success("Logged out successfully");
    router.push("/login");
  };

  const handleUpdateProfile = async () => {
    setSaving(true);
    try {
      await API.put("/users/profile", { username, email });
      toast.success("Profile updated successfully!");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const [notifs, setNotifs] = useState({
    email: true,
    push: true,
    reminder: true
  });

  const toggleNotif = (key) => {
    setNotifs(prev => ({ ...prev, [key]: !prev[key] }));
    toast.success(`Notification updated!`);
  };

  const tabs = [
    { id: "general", name: "General Profile", icon: <User size={20} /> },
    { id: "notifications", name: "Notifications", icon: <Bell size={20} /> },
    { id: "security", name: "Security", icon: <Shield size={20} /> },
  ];

  if (loading) return <div className="p-8 text-white flex justify-center mt-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500"></div></div>;

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 space-y-10 text-white min-h-[90vh]">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-gray-900 border border-gray-800 rounded-2xl shadow-lg">
          <Settings className="text-yellow-500" size={32} />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
          <p className="text-sm text-gray-500">Manage your account preferences and security.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1 space-y-2">
            {tabs.map((tab) => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left p-4 rounded-xl flex items-center gap-3 transition-all duration-200 border ${activeTab === tab.id ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20 font-bold" : "text-gray-400 border-transparent hover:bg-gray-900 hover:text-gray-200"}`}
              >
                {tab.icon} {tab.name}
              </button>
            ))}
            <div className="pt-4 mt-4 border-t border-gray-800">
                <button onClick={handleLogout} className="w-full text-left p-4 rounded-xl text-red-500 hover:bg-red-500/10 transition flex items-center gap-3">
                  <LogOut size={20} /> Logout
                </button>
            </div>
        </div>

        <div className="md:col-span-3">
          <AnimatePresence mode="wait">
            {activeTab === "general" && (
              <motion.div
                key="general"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 p-8 rounded-3xl space-y-8"
              >
                <div className="space-y-6">
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-yellow-500 rounded-full"></div>
                    Profile Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <label className="text-xs text-gray-500 uppercase font-black tracking-widest px-1">Username</label>
                      <input 
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full p-4 bg-black/40 border border-gray-800 rounded-2xl text-gray-300 focus:border-yellow-500/50 outline-none transition"
                      />
                    </div>
                    <div className="space-y-3">
                      <label className="text-xs text-gray-500 uppercase font-black tracking-widest px-1">Email Address</label>
                      <input 
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full p-4 bg-black/40 border border-gray-800 rounded-2xl text-gray-300 focus:border-yellow-500/50 outline-none transition"
                      />
                    </div>
                  </div>
                  <div className="pt-4">
                    <button 
                      onClick={handleUpdateProfile} 
                      disabled={saving}
                      className="px-8 py-3 bg-yellow-500 text-yellow-950 font-bold rounded-xl hover:bg-yellow-400 transition transform active:scale-95 shadow-lg shadow-yellow-500/10 disabled:opacity-50"
                    >
                        {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "notifications" && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 p-8 rounded-3xl space-y-8"
              >
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-yellow-500 rounded-full"></div>
                  Notification Preferences
                </h3>
                <div className="space-y-4">
                  {[
                    { key: "email", title: "Email Notifications", desc: "Receive weekly progress reports via email." },
                    { key: "push", title: "Push Notifications", desc: "Get alerted when your leaderboard rank changes." },
                    { key: "reminder", title: "Daily Reminder", desc: "Remind me to solve the daily challenge." }
                  ].map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-5 bg-black/20 rounded-2xl border border-gray-800 hover:border-gray-700 transition">
                      <div>
                        <p className="font-bold text-gray-200">{item.title}</p>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                      <div 
                        onClick={() => toggleNotif(item.key)}
                        className={`w-12 h-6 rounded-full relative cursor-pointer shadow-inner transition-all duration-300 ${notifs[item.key] ? "bg-yellow-500" : "bg-gray-700"}`}
                      >
                        <motion.div 
                          layout
                          transition={{ type: "spring", stiffness: 700, damping: 30 }}
                          className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-md ${notifs[item.key] ? "right-1" : "left-1"}`} 
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "security" && (
              <motion.div
                key="security"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-gray-900/50 backdrop-blur-sm border border-gray-800 p-8 rounded-3xl space-y-8"
              >
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <div className="w-1.5 h-6 bg-yellow-500 rounded-full"></div>
                  Security Settings
                </h3>
                <div className="space-y-6">
                   <div className="space-y-4">
                      <div className="space-y-3">
                        <label className="text-xs text-gray-500 uppercase font-black tracking-widest px-1">Current Password</label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-4 text-gray-600" size={18} />
                          <input type="password" placeholder="••••••••" className="w-full pl-12 pr-4 py-4 bg-black/40 border border-gray-800 rounded-2xl outline-none focus:border-yellow-500/50 transition" />
                        </div>
                      </div>
                      <div className="space-y-3">
                        <label className="text-xs text-gray-500 uppercase font-black tracking-widest px-1">New Password</label>
                        <div className="relative">
                          <Lock className="absolute left-4 top-4 text-gray-600" size={18} />
                          <input type="password" placeholder="New Password" className="w-full pl-12 pr-4 py-4 bg-black/40 border border-gray-800 rounded-2xl outline-none focus:border-yellow-500/50 transition" />
                        </div>
                      </div>
                   </div>
                   <div className="pt-2">
                      <button onClick={() => toast.success("Security info updated!")} className="px-8 py-3 bg-gray-800 border border-gray-700 text-white font-bold rounded-xl hover:bg-gray-700 transition transform active:scale-95 shadow-xl">
                          Update Password
                      </button>
                   </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
