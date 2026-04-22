"use client";
import { useEffect, useState } from "react";
import { API } from "@/services/api";
import { motion } from "framer-motion";
import { ShoppingBag, Zap, Shield, Crown, Star, Wallet } from "lucide-react";
import toast from "react-hot-toast";

export default function Store() {
  const [credits, setCredits] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/users/profile")
      .then((res) => {
        setCredits(res.data.credits || 0);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const storeItems = [
    { id: 1, name: "Streak Freeze", price: 50, icon: <Shield size={24} />, description: "Protects your streak if you miss a day.", color: "blue" },
    { id: 2, name: "Double XP Boost", price: 100, icon: <Zap size={24} />, description: "Get double XP for the next 3 problems.", color: "yellow" },
    { id: 3, name: "Pro Badge", price: 500, icon: <Star size={24} />, description: "A special gold badge on your profile.", color: "purple" },
    { id: 4, name: "Rank Skip", price: 1000, icon: <Crown size={24} />, description: "Instantly skip to the next level.", color: "orange" },
  ];

  const handleBuy = (item) => {
    if (credits < item.price) {
      toast.error("Not enough credits!");
      return;
    }
    toast.success(`Purchased ${item.name}! (Demo)`);
    setCredits(prev => prev - item.price);
  };

  if (loading) return <div className="p-8 text-white">Loading Store...</div>;

  return (
    <div className="max-w-6xl mx-auto p-4 space-y-8 text-white">
      <div className="flex flex-col md:flex-row justify-between items-center bg-gray-900 border border-gray-800 p-8 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-yellow-500/5 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
        
        <div className="relative z-10 text-center md:text-left mb-6 md:mb-0">
          <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-600 mb-2">Rewards Store</h1>
          <p className="text-gray-400 max-w-md">Spend your hard-earned credits on exclusive perks and boosts to accelerate your progress.</p>
        </div>

        <motion.div 
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-4 bg-gray-800/50 backdrop-blur-md px-8 py-5 rounded-2xl border border-yellow-500/30 shadow-[0_0_20px_rgba(234,179,8,0.1)]"
        >
          <div className="p-3 bg-yellow-500/20 rounded-xl">
            <Wallet className="text-yellow-500" size={28} />
          </div>
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">Your Balance</p>
            <p className="text-3xl font-black text-white">{credits} <span className="text-yellow-500 text-lg">CR</span></p>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {storeItems.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="bg-gray-900 border border-gray-800 p-6 rounded-3xl flex flex-col items-center text-center group hover:border-yellow-500/40 transition-all shadow-xl"
          >
            <div className={`p-5 rounded-2xl bg-${item.color}-500/10 text-${item.color}-500 mb-4 group-hover:scale-110 transition-transform`}>
              {item.icon}
            </div>
            <h3 className="text-xl font-bold mb-2">{item.name}</h3>
            <p className="text-gray-400 text-sm mb-6 flex-1">{item.description}</p>
            <button 
              onClick={() => handleBuy(item)}
              className="w-full py-3 bg-gray-800 hover:bg-yellow-500 hover:text-yellow-950 font-bold rounded-xl transition-all border border-gray-700 flex items-center justify-center gap-2"
            >
              {item.price} CR
            </button>
          </motion.div>
        ))}
      </div>

       <div className="bg-blue-600/10 border border-blue-500/20 p-6 rounded-2xl flex items-center gap-4 text-blue-300">
         <ShoppingBag size={24} className="flex-shrink-0" />
         <p className="text-sm">Store items are applied instantly to your account status. Some perks may have a limited duration.</p>
       </div>
    </div>
  );
}
