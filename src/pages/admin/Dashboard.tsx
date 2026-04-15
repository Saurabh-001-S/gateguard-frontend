import { useEffect, useState } from "react";
import { format } from "date-fns";
import { adminApi } from "../../api";
import { useSocket } from "../../hooks/useSocket";
import { StatCard, Card, Badge } from "../../components/ui";
import { DashboardStats, EntryExitLog } from "../../types";

export default function AdminDashboard() {
  const [stats, setStats]       = useState<DashboardStats | null>(null);
  const [recent, setRecent]     = useState<EntryExitLog[]>([]);
  const [loading, setLoading]   = useState(true);

  const load = async () => {
    try {
      const res = await adminApi.dashboard();
      setStats(res.data.data.stats);
      setRecent(res.data.data.recentActivity);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  // Live stat updates via socket
  useSocket({
    onDashboardStats: (p) =>
      setStats(s => s ? { ...s, ...p } : null),
    onNewEntryRequest: () =>
      setStats(s => s ? { ...s, pendingCount: s.pendingCount + 1 } : null),
    onSuspiciousAlert: () =>
      setStats(s => s ? { ...s, suspiciousToday: s.suspiciousToday + 1 } : null),
  });

  if (loading) return <div className="p-6 text-sm text-gray-400">Loading…</div>;

  return (
    <div className="p-6 max-w-4xl">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Dashboard</h2>
      <p className="text-sm text-gray-400 mb-6">Live overview — updates in real time</p>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
        <StatCard label="Total students"    value={stats?.totalStudents  ?? 0} />
        <StatCard label="Inside campus"     value={stats?.insideCount    ?? 0} accent="text-green-600" />
        <StatCard label="Outside campus"    value={stats?.outsideCount   ?? 0} accent="text-orange-500" />
        <StatCard label="Pending requests"  value={stats?.pendingCount   ?? 0} accent="text-amber-600" />
        <StatCard label="Suspicious today"  value={stats?.suspiciousToday ?? 0} accent="text-red-600" />
      </div>

      {/* Recent activity */}
      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Recent activity</h3>
      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              {["Student", "Dept", "Type", "Time", "Status", "Suspicious"].map(h => (
                <th key={h} className="text-left text-xs text-gray-400 font-normal px-4 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recent.map(log => (
              <tr key={log.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{log.student?.name}</td>
                <td className="px-4 py-3 text-gray-500">{log.student?.department?.name ?? "—"}</td>
                <td className="px-4 py-3"><Badge label={log.requestType} /></td>
                <td className="px-4 py-3 text-gray-400 text-xs">
                  {format(new Date(log.requestTime), "HH:mm:ss")}
                </td>
                <td className="px-4 py-3"><Badge label={log.approvalStatus} /></td>
                <td className="px-4 py-3">
                  {log.suspicious
                    ? <span className="text-red-500 text-xs font-medium">Yes</span>
                    : <span className="text-gray-300">—</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
