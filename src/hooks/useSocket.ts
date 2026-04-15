import { useEffect, useRef } from "react";
import { io, Socket } from "socket.io-client";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import {
  NewEntryRequestPayload,
  RequestDecisionPayload,
  SuspiciousAlertPayload,
} from "../types";

const EVENTS = {
  NEW_ENTRY_REQUEST:    "new_entry_request",
  REQUEST_DECISION:     "request_decision",
  STUDENT_STATUS_CHANGE:"student_status_change",
  SUSPICIOUS_ALERT:     "suspicious_alert",
  DASHBOARD_STATS:      "dashboard_stats",
} as const;

type DashboardStatsPayload = {
  insideCount: number;
  outsideCount: number;
  pendingCount: number;
};

interface SocketHandlers {
  onNewEntryRequest?:  (p: NewEntryRequestPayload)  => void;
  onRequestDecision?:  (p: RequestDecisionPayload)  => void;
  onDashboardStats?:   (p: DashboardStatsPayload)   => void;
  onSuspiciousAlert?:  (p: SuspiciousAlertPayload)  => void;
}

export function useSocket(handlers: SocketHandlers = {}) {
  const { user } = useAuth();
  const socketRef = useRef<Socket | null>(null);
  const handlersRef = useRef(handlers);
  handlersRef.current = handlers;

  useEffect(() => {
    if (!user?.token) return;

    const socket = io("/", {
      auth: { token: user.token },
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("connect", () =>
      console.log("[Socket] connected:", socket.id)
    );

    socket.on("connect_error", (err) =>
      console.error("[Socket] error:", err.message)
    );

    // ── Admin events ──────────────────────────────────────────────────────────
    socket.on(EVENTS.NEW_ENTRY_REQUEST, (p: NewEntryRequestPayload) => {
      toast(`New entry request from ${p.student.name}`, { icon: "🔔" });
      handlersRef.current.onNewEntryRequest?.(p);
    });

    socket.on(EVENTS.SUSPICIOUS_ALERT, (p: SuspiciousAlertPayload) => {
      toast.error(
        `Suspicious GPS — ${p.student.name} is ${p.distanceMetres}m from gate`
      );
      handlersRef.current.onSuspiciousAlert?.(p);
    });

    socket.on(EVENTS.DASHBOARD_STATS, (p: DashboardStatsPayload) => {
      handlersRef.current.onDashboardStats?.(p);
    });

    // ── Student events ────────────────────────────────────────────────────────
    socket.on(EVENTS.REQUEST_DECISION, (p: RequestDecisionPayload) => {
      if (p.decision === "APPROVED") {
        toast.success(`Entry approved by ${p.adminName}!`);
      } else {
        toast.error(`Entry rejected by ${p.adminName}`);
      }
      handlersRef.current.onRequestDecision?.(p);
    });

    return () => { socket.disconnect(); };
  }, [user?.token]);

  return socketRef;
}
