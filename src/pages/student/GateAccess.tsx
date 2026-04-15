import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { entryExitApi } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { useLocation } from "../../hooks/useLocation";
import { useSocket } from "../../hooks/useSocket";
import { StudentStatus } from "../../types";
import { Card, Spinner } from "../../components/ui";

export default function GateAccess() {
  const { user, login }                       = useAuth();
  const { latitude, longitude, error: geoErr, loading: geoLoading, getLocation } = useLocation();
  const [status, setStatus]                   = useState<StudentStatus>(
    user?.currentStatus ?? "INSIDE"
  );
  const [pendingRequest, setPendingRequest]   = useState(false);
  const [acting, setActing]                   = useState(false);

  // Listen for admin decision in real time
  useSocket({
    onRequestDecision: (p) => {
      if (p.decision === "APPROVED") {
        setStatus("INSIDE");
        setPendingRequest(false);
        // Persist updated status in stored user object
        if (user) login({ ...user, currentStatus: "INSIDE" });
      } else {
        setPendingRequest(false);
      }
    },
  });

  // Fetch live location on mount
  useEffect(() => { getLocation(); }, []);

  const handleAction = async (type: "exit" | "entry") => {
    setActing(true);
    try {
      const loc = await getLocation();
      if (type === "exit") {
        await entryExitApi.exit(loc);
        setStatus("OUTSIDE");
        if (user) login({ ...user, currentStatus: "OUTSIDE" });
        toast.success("Exit auto-approved. Safe journey!");
      } else {
        await entryExitApi.entry(loc);
        setPendingRequest(true);
        toast("Entry request sent — waiting for admin approval", { icon: "⏳" });
      }
    } catch (err: any) {
      const msg = err.response?.data?.message ?? "Request failed";
      toast.error(msg);
    } finally {
      setActing(false);
    }
  };

  const isInside  = status === "INSIDE";
  const isOutside = status === "OUTSIDE";

  return (
    <div className="p-6 max-w-lg">
      <h2 className="text-lg font-semibold text-gray-900 mb-1">Gate access</h2>
      <p className="text-sm text-gray-400 mb-6">Your GPS location is verified against the gate radius before every request</p>

      {/* Status card */}
      <Card className="p-5 mb-4 text-center">
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-3
          ${isInside ? "bg-green-100" : "bg-orange-100"}`}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none"
            stroke={isInside ? "#16a34a" : "#ea580c"} strokeWidth="1.8">
            {isInside
              ? <><path d="M13 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-7-5z"/><circle cx="15" cy="13" r="1" fill={isInside ? "#16a34a" : "#ea580c"}/></>
              : <><circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/></>}
          </svg>
        </div>
        <p className="text-sm text-gray-500 mb-1">Current status</p>
        <p className={`text-2xl font-semibold ${isInside ? "text-green-700" : "text-orange-600"}`}>
          {isInside ? "Inside campus" : "Outside campus"}
        </p>
        {pendingRequest && (
          <div className="mt-3 flex items-center justify-center gap-2 text-sm text-amber-600 bg-amber-50 rounded-lg py-2 px-4">
            <Spinner size={14} />
            Waiting for admin approval…
          </div>
        )}
      </Card>

      {/* Location card */}
      <Card className="p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-medium text-gray-700">Your location</p>
          <button
            onClick={getLocation}
            disabled={geoLoading}
            className="text-xs text-indigo-600 hover:text-indigo-800 flex items-center gap-1 disabled:opacity-50"
          >
            {geoLoading ? <Spinner size={12} /> : null}
            Refresh
          </button>
        </div>
        {geoErr ? (
          <p className="text-xs text-red-500">{geoErr}</p>
        ) : latitude && longitude ? (
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">Latitude</p>
              <p className="font-mono font-medium">{latitude.toFixed(6)}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-400 mb-1">Longitude</p>
              <p className="font-mono font-medium">{longitude.toFixed(6)}</p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-gray-400">Fetching location…</p>
        )}
      </Card>

      {/* Action buttons */}
      <div className="flex flex-col gap-3">
        {isInside && !pendingRequest && (
          <button
            onClick={() => handleAction("exit")}
            disabled={acting || !latitude}
            className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white font-medium
              flex items-center justify-center gap-2 transition-all active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {acting ? <Spinner size={16} /> : null}
            {acting ? "Verifying location…" : "Send exit request"}
          </button>
        )}

        {isOutside && !pendingRequest && (
          <button
            onClick={() => handleAction("entry")}
            disabled={acting || !latitude}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium
              flex items-center justify-center gap-2 transition-all active:scale-95
              disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {acting ? <Spinner size={16} /> : null}
            {acting ? "Verifying location…" : "Request entry"}
          </button>
        )}
      </div>

      {/* Rules reminder */}
      <div className="mt-6 text-xs text-gray-400 space-y-1">
        <p>• Exit requests are auto-approved if you are within 50m of the gate</p>
        <p>• Entry requests go to the admin for approval</p>
        <p>• Only one active request allowed at a time</p>
        <p>• Location must be verified before each request</p>
      </div>
    </div>
  );
}
