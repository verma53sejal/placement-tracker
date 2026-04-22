"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { API } from "@/services/api";
import Link from "next/link";
import { LogIn, Mail, Lock } from "lucide-react";
import toast from "react-hot-toast";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", data.token);
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (error) {
      toast.error("Login failed: Invalid credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[85vh] bg-[#1a1a1a] p-4 text-white">
      <div className="bg-gray-900/50 backdrop-blur-xl p-8 rounded-2xl w-full max-w-md border border-gray-800 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-yellow-500/10 p-3 rounded-full mb-4">
            <LogIn className="text-yellow-500" size={32} />
          </div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-600">Login</h2>
          <p className="text-gray-400 text-sm mt-2">Sign in to continue your streak</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="relative">
            <Mail className="absolute left-3 top-3 text-gray-500" size={20} />
            <input 
              className="w-full pl-11 pr-4 py-3 bg-[#111] rounded-xl text-white outline-none border border-gray-800 focus:border-yellow-500 transition-all font-medium" 
              placeholder="Email address" 
              type="email" 
              value={email} onChange={(e) => setEmail(e.target.value)} required 
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-3 text-gray-500" size={20} />
            <input 
              className="w-full pl-11 pr-4 py-3 bg-[#111] rounded-xl text-white outline-none border border-gray-800 focus:border-yellow-500 transition-all font-medium" 
              placeholder="Password" 
              type="password" 
              value={password} onChange={(e) => setPassword(e.target.value)} required 
            />
          </div>
          
          <button 
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-yellow-950 font-bold rounded-xl hover:from-yellow-400 hover:to-yellow-500 transform transition active:scale-95 shadow-lg shadow-yellow-500/10 disabled:opacity-50"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p className="mt-8 text-center text-gray-500 text-sm">
          Don't have an account?{" "}
          <Link href="/register" className="text-yellow-500 hover:text-yellow-400 font-bold hover:underline transition-all">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
}
