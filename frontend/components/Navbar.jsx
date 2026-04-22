"use client";
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-darkCard border-b border-gray-700">
      <div className="text-xl font-bold tracking-wider text-accentGold">
        PlacementTracker
      </div>
      <div className="flex gap-4">
        <Link href="/login" className="px-4 py-2 hover:bg-gray-700 rounded transition text-white">Login</Link>
        <Link href="/dashboard" className="px-4 py-2 hover:bg-gray-700 rounded transition text-white">Dashboard</Link>
      </div>
    </nav>
  );
}
