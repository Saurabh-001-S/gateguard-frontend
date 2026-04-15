import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { adminApi } from "../../api";
import { Student } from "../../types";
import { Card, Badge, StatusDot, Empty, Button } from "../../components/ui";

const FILTERS = ["ALL", "INSIDE", "OUTSIDE"] as const;

export default function AdminStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [filter, setFilter]     = useState<"ALL" | "INSIDE" | "OUTSIDE">("ALL");
  const [search, setSearch]     = useState("");
  const [loading, setLoading]   = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const params = filter !== "ALL" ? { status: filter } : undefined;
        const res = await adminApi.students(params);
        setStudents(res.data.data);
      } finally { setLoading(false); }
    };
    load();
  }, [filter]);

  const visible = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 max-w-5xl">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Students</h2>
      <p className="text-sm text-gray-400 mb-5">Filter by campus status or search by name</p>

      {/* Controls */}
      <div className="flex gap-3 mb-5 flex-wrap">
        <input
          type="text" placeholder="Search name or email…"
          value={search} onChange={e => setSearch(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm w-64
            focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {FILTERS.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 text-xs rounded-md transition-all
                ${filter === f ? "bg-white text-gray-800 font-medium shadow-sm" : "text-gray-500"}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : visible.length === 0 ? (
        <Empty message="No students found" />
      ) : (
        <Card>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100">
                {["Name", "Dept", "Room", "Gender", "Status", "Active session", ""].map((h, i) => (
                  <th key={i} className="text-left text-xs text-gray-400 font-normal px-4 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map(s => (
                <tr key={s.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-gray-400">{s.email}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-500">{s.department.name}</td>
                  <td className="px-4 py-3 text-gray-500">{s.roomNo}</td>
                  <td className="px-4 py-3 text-gray-400 text-xs capitalize">{s.gender.toLowerCase()}</td>
                  <td className="px-4 py-3">
                    <span className="flex items-center text-xs">
                      <StatusDot status={s.currentStatus} />{s.currentStatus}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-gray-400">
                    {s.sessions[0]?.deviceName ?? "None"}
                  </td>
                  <td className="px-4 py-3">
                    <Button onClick={() => navigate(`/admin/students/${s.id}`)}>
                      History
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
