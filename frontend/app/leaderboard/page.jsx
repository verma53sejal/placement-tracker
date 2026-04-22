"use client";
import { useEffect, useState } from "react";
import { API } from "../../services/api";
import { Trophy, Medal, Star } from "lucide-react";

export default function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/leaderboard")
      .then((res) => {
        setUsers(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-white p-8">Loading rankings...</div>;

  return (
    <div className="p-8 max-w-4xl mx-auto text-white">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Trophy className="text-yellow-500" size={40} />
          Global Leaderboard
        </h1>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-800 text-gray-400 uppercase text-xs tracking-wider border-b border-gray-700">
              <th className="px-6 py-4 font-semibold w-24">Rank</th>
              <th className="px-6 py-4 font-semibold">User</th>
              <th className="px-6 py-4 font-semibold text-center hidden sm:table-cell">Lvl</th>
              <th className="px-6 py-4 font-semibold text-right">Credits (<Star size={14} className="inline"/>)</th>
              <th className="px-6 py-4 font-semibold text-right hidden sm:table-cell">Solved</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, index) => (
              <tr key={user._id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors group">
                <td className="px-6 py-4">
                  <div className={`flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                    index === 0 ? "bg-yellow-500 text-yellow-900" :
                    index === 1 ? "bg-gray-300 text-gray-800" :
                    index === 2 ? "bg-amber-700 text-white" :
                    "bg-gray-800 text-gray-400"
                  }`}>
                    {index + 1}
                  </div>
                </td>
                <td className="px-6 py-4 text-lg font-medium group-hover:text-blue-400 transition-colors">
                  {user.username}
                </td>
                <td className="px-6 py-4 text-center font-bold text-blue-400 hidden sm:table-cell">
                  {user.level || 0}
                </td>
                <td className="px-6 py-4 font-bold text-yellow-500 text-right text-lg">
                  {user.credits}
                </td>
                <td className="px-6 py-4 text-gray-400 text-right hidden sm:table-cell">
                  {user.totalSolved}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
