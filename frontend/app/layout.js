import "./globals.css";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "PlacementTracker - Practice & Succeed",
  description: "LeetCode-style placement preparation and tracking system.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex flex-col h-screen overflow-hidden bg-[#1a1a1a] text-white">
        <Toaster position="top-right" toastOptions={{ style: { background: '#333', color: '#fff' } }} />
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto p-6 bg-[#1a1a1a]">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
