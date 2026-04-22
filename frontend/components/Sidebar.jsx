"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, List, Award, Settings } from "lucide-react";

export default function Sidebar() {
  const pathname = usePathname();
  const navItems = [
    { name: "Dashboard", icon: <Home size={20} />, path: "/dashboard" },
    { name: "Problems", icon: <List size={20} />, path: "/problems" },
    { name: "Credits & Store", icon: <Award size={20} />, path: "/store" },
    { name: "Settings", icon: <Settings size={20} />, path: "/settings" },
  ];

  return (
    <aside className="w-64 bg-darkCard border-r border-gray-700 p-4 space-y-2 hidden md:block">
      {navItems.map((item) => (
        <Link key={item.name} href={item.path} className={`flex items-center gap-3 p-3 rounded-lg transition ${pathname === item.path ? "bg-gray-700 text-accentGold" : "text-gray-300 hover:bg-gray-800"}`}>
          {item.icon}
          <span>{item.name}</span>
        </Link>
      ))}
    </aside>
  );
}
