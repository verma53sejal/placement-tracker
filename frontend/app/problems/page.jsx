"use client";
import { useEffect, useState } from "react";
import { API } from "../../services/api";
import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function ProblemsList() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get("/problems")
      .then((res) => {
        setProblems(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) return <div className="text-white p-8">Loading problems...</div>;

  return (
    <div className="p-8 max-w-6xl mx-auto text-white">
      <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
        <BookOpen className="text-blue-500" />
        Problem Set
      </h1>
      
      <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden shadow-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-800 text-gray-400 uppercase text-sm border-b border-gray-700">
              <th className="px-6 py-4 font-semibold">Title</th>
              <th className="px-6 py-4 font-semibold">Difficulty</th>
              <th className="px-6 py-4 font-semibold hidden md:table-cell">Tags</th>
            </tr>
          </thead>
          <tbody>
            {problems.map((prob) => (
              <tr key={prob._id} className="border-b border-gray-800 hover:bg-gray-800/50 transition-colors">
                <td className="px-6 py-4">
                  <Link href={`/problems/${prob._id}`} className="text-blue-400 hover:text-blue-300 font-medium text-lg">
                    {prob.title}
                  </Link>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                    prob.difficulty === "Easy" ? "bg-green-500/20 text-green-400" :
                    prob.difficulty === "Medium" ? "bg-yellow-500/20 text-yellow-400" :
                    "bg-red-500/20 text-red-400"
                  }`}>
                    {prob.difficulty}
                  </span>
                </td>
                <td className="px-6 py-4 hidden md:table-cell">
                  <div className="flex gap-2 flex-wrap">
                    {prob.tags?.map((tag) => (
                      <span key={tag} className="text-xs bg-gray-700 text-gray-300 px-2 py-1 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
