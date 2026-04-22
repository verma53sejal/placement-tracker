export default function StatsCard({ title, value, subtext }) {
  return (
    <div className="bg-darkCard p-5 rounded-xl border border-gray-700 shadow-md transform transition hover:-translate-y-1">
      <h3 className="text-gray-400 text-sm font-semibold">{title}</h3>
      <p className="text-3xl font-bold text-white mt-2">{value}</p>
      {subtext && <p className="text-gray-500 text-xs mt-2">{subtext}</p>}
    </div>
  );
}
