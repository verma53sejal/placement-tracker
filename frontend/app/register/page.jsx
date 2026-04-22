"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { API } from "@/services/api";
import Link from "next/link";
import { UserPlus, Mail, Lock, User } from "lucide-react";
import toast from "react-hot-toast";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post("/auth/register", { username, email, password });
      localStorage.setItem("token", data.token);
      toast.success("Account created! Redirecting...");
      router.push("/dashboard");
    } catch (error) {
      const msg = error.response?.data?.msg || "Registration failed. Try a different email.";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[85vh] bg-[#1a1a1a] p-4 text-white">
      <div className="bg-gray-900/50 backdrop-blur-xl p-8 rounded-2xl w-full max-w-md border border-gray-800 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-yellow-500/10 p-3 rounded-full mb-4">
            <UserPlus className="text-yellow-500" size={32} />
          </div>
          <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-400 to-yellow-600">Create Account</h2>
          <p className="text-gray-400 text-sm mt-2">Join the elite coding community</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
           <div className="relative">
            <User className="absolute left-3 top-3 text-gray-500" size={20} />
            <input 
              className="w-full pl-11 pr-4 py-3 bg-[#111] rounded-xl text-white outline-none border border-gray-800 focus:border-yellow-500 transition-all font-medium" 
              placeholder="Username" 
              type="text" 
              value={username} onChange={(e) => setUsername(e.target.value)} required 
            />
          </div>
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
              placeholder="Password (min. 6 chars)" 
              type="password" 
              value={password} onChange={(e) => setPassword(e.target.value)} required 
            />
          </div>
          
          <button 
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-yellow-950 font-bold rounded-xl hover:from-yellow-400 hover:to-yellow-500 transform transition active:scale-95 shadow-lg shadow-yellow-500/10 disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="mt-8 text-center text-gray-500 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-yellow-500 hover:text-yellow-400 font-bold hover:underline transition-all">
            Log In
          </Link>
        </p>
      </div>
    </div>
  );
}
