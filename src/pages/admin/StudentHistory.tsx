import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { adminApi } from "../../api";
import { EntryExitLog } from "../../types";
import { Card, Badge, Button, Empty } from "../../components/ui";

export default function StudentHistory() {
  const { id }        = useParams<{ id: string }>();
  const navigate      = useNavigate();
  const [logs, setLogs]       = useState<EntryExitLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    adminApi.studentHistory(Number(id))
      .then(r => setLogs(r.data.data))
      .finally(() => setLoading(false));
  }, [id]);

  return (
    <div className="p-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-5">
        <Button onClick={() => navigate("/admin/students")}>← Back</Button>
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Student history</h2>
          <p className="text-sm text-gray-400">Complete log for student ID {id}</p>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : logs.length === 0 ? (
        <Empty message="No activity recorded" />
      ) : (
        <Card>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Type", "Time", "Approval", "Location valid", "Suspicious", "Admin", "Device"].map((h, i) => (
                  <th key={i} className="text-left text-xs text-gray-400 font-normal px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50
                  ${log.suspicious ? "bg-red-50/30" : ""}`}>
                  <td className="px-4 py-3"><Badge label={log.requestType} /></td>
                  <td className="px-4 py-3 text-xs text-gray-500">
                    {format(new Date(log.requestTime), "dd MMM yyyy HH:mm:ss")}
                  </td>
                  <td className="px-4 py-3"><Badge label={log.approvalStatus} /></td>
                  <td className="px-4 py-3 text-xs">
                    <span className={log.locationValid ? "text-green-600" : "text-red-500"}>
                      {log.locationValid ? "Yes" : "No"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {log.suspicious
                      ? <span className="text-red-500 font-medium">Yes</span>
                      : <span className="text-gray-300">—</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">{log.admin?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">{log.deviceSession?.deviceName ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
