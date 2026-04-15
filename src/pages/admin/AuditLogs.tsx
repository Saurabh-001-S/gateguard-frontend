import { useEffect, useState } from "react";
import { format } from "date-fns";
import { adminApi } from "../../api";
import { EntryExitLog } from "../../types";
import { Card, Badge, Button, Empty } from "../../components/ui";

export default function AuditLogs() {
  const [logs, setLogs]   = useState<EntryExitLog[]>([]);
  const [page, setPage]   = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const limit = 50;

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await adminApi.auditLogs(page, limit);
        setLogs(res.data.data.logs);
        setTotal(res.data.data.pagination.total);
      } finally { setLoading(false); }
    };
    load();
  }, [page]);

  const pages = Math.ceil(total / limit);

  return (
    <div className="p-6 max-w-5xl">
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-lg font-semibold text-gray-900">Audit logs</h2>
        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
          {total} records — read only, never deleted
        </span>
      </div>
      <p className="text-sm text-gray-400 mb-5">Complete immutable history of every attempt</p>

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : logs.length === 0 ? (
        <Empty message="No logs yet" />
      ) : (
        <>
          <Card>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  {["Student", "Type", "Time", "Location valid", "Approval", "Admin", "Suspicious", "Device"].map((h, i) => (
                    <th key={i} className="text-left text-xs text-gray-400 font-normal px-4 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {logs.map(log => (
                  <tr key={log.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50
                    ${log.suspicious ? "bg-red-50/30" : ""}`}>
                    <td className="px-4 py-3">
                      <p className="font-medium">{log.student?.name}</p>
                    </td>
                    <td className="px-4 py-3"><Badge label={log.requestType} /></td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {format(new Date(log.requestTime), "dd MMM HH:mm:ss")}
                    </td>
                    <td className="px-4 py-3">
                      <span className={log.locationValid ? "text-green-600 text-xs" : "text-red-500 text-xs"}>
                        {log.locationValid ? "Yes" : "No"}
                      </span>
                    </td>
                    <td className="px-4 py-3"><Badge label={log.approvalStatus} /></td>
                    <td className="px-4 py-3 text-xs text-gray-400">{log.admin?.name ?? "—"}</td>
                    <td className="px-4 py-3">
                      {log.suspicious
                        ? <span className="text-red-500 text-xs font-medium">Yes</span>
                        : <span className="text-gray-300 text-xs">—</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {log.deviceSession?.deviceName ?? "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-xs text-gray-400">
                Page {page} of {pages} · {total} total
              </p>
              <div className="flex gap-2">
                <Button onClick={() => setPage(p => p - 1)} disabled={page === 1}>← Prev</Button>
                <Button onClick={() => setPage(p => p + 1)} disabled={page === pages}>Next →</Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
