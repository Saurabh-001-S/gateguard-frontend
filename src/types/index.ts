export type Role = "student" | "admin";
export type StudentStatus = "INSIDE" | "OUTSIDE";
export type ApprovalStatus = "PENDING" | "APPROVED" | "REJECTED" | "AUTO_APPROVED";
export type RequestType = "ENTRY" | "EXIT";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
  token: string;
  currentStatus?: StudentStatus; // students only
}

export interface EntryExitLog {
  id: number;
  studentId: number;
  requestType: RequestType;
  requestTime: string;
  approvalStatus: ApprovalStatus;
  approvalTime: string | null;
  locationValid: boolean;
  suspicious: boolean;
  latitude: string;
  longitude: string;
  student?: { name: string; email: string; department?: { name: string } };
  admin?: { name: string } | null;
  deviceSession?: { deviceName: string; ipAddress: string } | null;
}

export interface Student {
  id: number;
  name: string;
  email: string;
  mobileNo: string;
  roomNo: string;
  gender: string;
  currentStatus: StudentStatus;
  department: { name: string };
  sessions: { deviceName: string; lastSeen: string; ipAddress: string }[];
}

export interface DashboardStats {
  totalStudents: number;
  insideCount: number;
  outsideCount: number;
  pendingCount: number;
  suspiciousToday: number;
}

// Socket event payloads
export interface NewEntryRequestPayload {
  logId: number;
  student: { id: number; name: string; department: string };
  latitude: number;
  longitude: number;
  requestTime: string;
}

export interface RequestDecisionPayload {
  logId: number;
  decision: "APPROVED" | "REJECTED";
  adminName: string;
}

export interface SuspiciousAlertPayload {
  logId: number;
  student: { id: number; name: string };
  distanceMetres: number;
  latitude: number;
  longitude: number;
}
