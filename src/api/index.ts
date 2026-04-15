import { api } from "./client";

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  studentRegister: (data: {
    email: string; password: string; name: string;
    mobileNo: string; roomNo: string; gender: string;
    departmentId: number;
  }) => api.post("/auth/student/register", data),

  studentLogin: (data: {
    email: string; password: string;
    deviceId: string; deviceName: string;
    latitude: number; longitude: number;
  }) => api.post("/auth/student/login", data),

  adminLogin: (data: { email: string; password: string }) =>
    api.post("/auth/admin/login", data),

  studentLogout: () => api.post("/auth/student/logout"),

  getDepartments: () => api.get("/auth/departments"),
};

// ── Entry / Exit ──────────────────────────────────────────────────────────────
export const entryExitApi = {
  exit:      (location: { latitude: number; longitude: number }) =>
    api.post("/entry-exit/exit", location),

  entry:     (location: { latitude: number; longitude: number }) =>
    api.post("/entry-exit/entry", location),

  myHistory: () => api.get("/entry-exit/my-history"),
};

// ── Admin ─────────────────────────────────────────────────────────────────────
export const adminApi = {
  dashboard:      () => api.get("/admin/dashboard"),
  requests:       (status = "PENDING") => api.get(`/admin/requests?status=${status}`),
  approve:        (logId: number) => api.patch(`/admin/requests/${logId}/approve`),
  reject:         (logId: number) => api.patch(`/admin/requests/${logId}/reject`),
  students:       (params?: { status?: string }) =>
    api.get("/admin/students", { params }),
  studentHistory: (studentId: number) =>
    api.get(`/admin/students/${studentId}/history`),
  auditLogs:      (page = 1, limit = 50) =>
    api.get(`/admin/audit-logs?page=${page}&limit=${limit}`),
  suspicious:     () => api.get("/admin/suspicious"),
};
