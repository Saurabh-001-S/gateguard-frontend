import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { entryExitApi } from "../../api";
import { EntryExitLog } from "../../types";
import { Card, Badge, Empty } from "../../components/ui";

export default function StudentHistory() {
  const [logs, setLogs]       = useState<EntryExitLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    entryExitApi.myHistory()
      .then(r => setLogs(r.data.data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-6 max-w-2xl">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">My history</h2>
      <p className="text-sm text-gray-400 mb-5">All your entry and exit attempts</p>

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : logs.length === 0 ? (
        <Empty message="No history yet. Make your first entry or exit request." />
      ) : (
        <div className="flex flex-col gap-2">
          {logs.map(log => (
            <Card key={log.id} className="px-4 py-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {/* Direction icon */}
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                    ${log.requestType === "EXIT" ? "bg-orange-100" : "bg-green-100"}`}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                      stroke={log.requestType === "EXIT" ? "#ea580c" : "#16a34a"} strokeWidth="2.5">
                      {log.requestType === "EXIT"
                        ? <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
                        : <path d="M15 3H19a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l-5-5 5-5M15 12H3"/>}
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      {log.requestType === "EXIT" ? "Exit campus" : "Entry campus"}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatDistanceToNow(new Date(log.requestTime), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {log.suspicious && (
                    <span className="text-xs text-red-500 font-medium">Flagged</span>
                  )}
                  <Badge label={log.approvalStatus} />
                </div>
              </div>
              {!log.locationValid && (
                <p className="text-xs text-red-400 mt-2 ml-11">
                  Location was outside gate radius — request rejected
                </p>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
