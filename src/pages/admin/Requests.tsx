import { useEffect, useState, useCallback } from "react";
import { formatDistanceToNow } from "date-fns";
import toast from "react-hot-toast";
import { adminApi } from "../../api";
import { useSocket } from "../../hooks/useSocket";
import { EntryExitLog, NewEntryRequestPayload } from "../../types";
import { Card, Badge, Button, Empty } from "../../components/ui";

const TABS = ["PENDING", "APPROVED", "REJECTED"] as const;
type Tab = typeof TABS[number];

export default function AdminRequests() {
  const [tab, setTab]         = useState<Tab>("PENDING");
  const [logs, setLogs]       = useState<EntryExitLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing]   = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminApi.requests(tab);
      setLogs(res.data.data);
    } finally { setLoading(false); }
  }, [tab]);

  useEffect(() => { load(); }, [load]);

  // Live: prepend new requests when socket fires
  useSocket({
    onNewEntryRequest: (p: NewEntryRequestPayload) => {
      if (tab !== "PENDING") return;
      const newLog: EntryExitLog = {
        id: p.logId,
        studentId: p.student.id,
        requestType: "ENTRY",
        requestTime: p.requestTime as unknown as string,
        approvalStatus: "PENDING",
        approvalTime: null,
        locationValid: true,
        suspicious: false,
        latitude: String(p.latitude),
        longitude: String(p.longitude),
        student: { name: p.student.name, email: "", department: { name: p.student.department } },
        admin: null,
      };
      setLogs(prev => [newLog, ...prev]);
    },
  });

  const decide = async (logId: number, action: "approve" | "reject") => {
    setActing(logId);
    try {
      if (action === "approve") {
        await adminApi.approve(logId);
        toast.success("Entry approved");
      } else {
        await adminApi.reject(logId);
        toast("Request rejected");
      }
      setLogs(prev => prev.filter(l => l.id !== logId));
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? "Action failed");
    } finally { setActing(null); }
  };

  return (
    <div className="p-6 max-w-4xl">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Entry requests</h2>
      <p className="text-sm text-gray-400 mb-5">New requests appear instantly via real-time push</p>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 border-b border-gray-100">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm transition-colors border-b-2 -mb-px
              ${tab === t
                ? "border-indigo-600 text-indigo-700 font-medium"
                : "border-transparent text-gray-400 hover:text-gray-600"}`}
          >
            {t.charAt(0) + t.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : logs.length === 0 ? (
        <Empty message={`No ${tab.toLowerCase()} requests`} />
      ) : (
        <Card>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Student", "Dept", "Time", "Location", "Device", "Status", tab === "PENDING" ? "Action" : ""].map((h, i) => (
                  <th key={i} className="text-left text-xs text-gray-400 font-normal px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {logs.map(log => (
                <tr key={log.id} className={`border-b border-gray-50 last:border-0 hover:bg-gray-50
                  ${log.suspicious ? "bg-red-50/40" : ""}`}>
                  <td className="px-4 py-3">
                    <p className="font-medium">{log.student?.name}</p>
                    <p className="text-xs text-gray-400">{log.student?.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{log.student?.department?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {formatDistanceToNow(new Date(log.requestTime), { addSuffix: true })}
                  </td>
                  <td className="px-4 py-3">
                    {log.suspicious
                      ? <span className="text-xs text-red-600 font-medium">Suspicious GPS</span>
                      : <span className="text-xs text-green-600">Near gate</span>}
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {log.deviceSession?.deviceName ?? "—"}
                  </td>
                  <td className="px-4 py-3"><Badge label={log.approvalStatus} /></td>
                  {tab === "PENDING" && (
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5">
                        <Button
                          variant="primary"
                          loading={acting === log.id}
                          onClick={() => decide(log.id, "approve")}
                        >
                          Approve
                        </Button>
                        <Button
                          variant="danger"
                          loading={acting === log.id}
                          onClick={() => decide(log.id, "reject")}
                        >
                          Reject
                        </Button>
                      </div>
                    </td>
                  )}
                  {tab !== "PENDING" && <td />}
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
