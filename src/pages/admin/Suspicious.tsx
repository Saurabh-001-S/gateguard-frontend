import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { adminApi } from "../../api";
import { useSocket } from "../../hooks/useSocket";
import { EntryExitLog, SuspiciousAlertPayload } from "../../types";
import { Card, Empty } from "../../components/ui";

export default function Suspicious() {
  const [logs, setLogs]       = useState<EntryExitLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.suspicious()
      .then(r => setLogs(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  useSocket({
    onSuspiciousAlert: (p: SuspiciousAlertPayload) => {
      const newLog: EntryExitLog = {
        id: p.logId,
        studentId: p.student.id,
        requestType: "ENTRY",
        requestTime: new Date().toISOString(),
        approvalStatus: "REJECTED",
        approvalTime: new Date().toISOString(),
        locationValid: false,
        suspicious: true,
        latitude: String(p.latitude),
        longitude: String(p.longitude),
        student: { name: p.student.name, email: "" },
      };
      setLogs(prev => [newLog, ...prev]);
    },
  });

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-1">
        <h2 className="text-lg font-semibold text-gray-900">Suspicious activity</h2>
        {logs.length > 0 && (
          <span className="bg-red-100 text-red-700 text-xs font-medium px-2 py-0.5 rounded-full">
            {logs.length} flagged
          </span>
        )}
      </div>
      <p className="text-sm text-gray-400 mb-5">
        Students flagged for GPS spoofing or being far outside the gate radius. New alerts appear live.
      </p>

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : logs.length === 0 ? (
        <Empty message="No suspicious activity detected" />
      ) : (
        <Card>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Student", "Dept", "Time", "Location", "Device", "IP"].map((h, i) => (
                  <th key={i} className="text-left text-xs text-gray-400 font-normal px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className="border-b border-gray-50 last:border-0 bg-red-50/20 hover:bg-red-50/40">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{log.student?.name}</p>
                    <p className="text-xs text-gray-400">{log.student?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{log.student?.department?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {formatDistanceToNow(new Date(log.requestTime), { addSuffix: true })}
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-gray-500">
                    {Number(log.latitude).toFixed(4)}, {Number(log.longitude).toFixed(4)}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{log.deviceSession?.deviceName ?? "—"}</td>
                  <td className="px-4 py-3 text-xs font-mono text-gray-400">{log.deviceSession?.ipAddress ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
