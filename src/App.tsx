import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Layout } from "./components/Layout";

import LoginPage from "./pages/Login";

// Admin pages
import AdminDashboard  from "./pages/admin/Dashboard";
import AdminRequests   from "./pages/admin/Requests";
import AdminStudents   from "./pages/admin/Students";
import StudentHistory  from "./pages/admin/StudentHistory";
import AuditLogs       from "./pages/admin/AuditLogs";
import Suspicious      from "./pages/admin/Suspicious";

// Student pages
import GateAccess         from "./pages/student/GateAccess";
import MyHistory          from "./pages/student/History";

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "admin" ? "/admin" : "/student"} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              fontSize: "13px",
              borderRadius: "10px",
              border: "1px solid #e5e7eb",
              boxShadow: "0 4px 12px rgba(0,0,0,0.06)",
            },
          }}
        />
        <Routes>
          <Route path="/" element={<RootRedirect />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Admin routes */}
          <Route path="/admin" element={
            <ProtectedRoute role="admin">
              <Layout><AdminDashboard /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/requests" element={
            <ProtectedRoute role="admin">
              <Layout><AdminRequests /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/students" element={
            <ProtectedRoute role="admin">
              <Layout><AdminStudents /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/students/:id" element={
            <ProtectedRoute role="admin">
              <Layout><StudentHistory /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/audit" element={
            <ProtectedRoute role="admin">
              <Layout><AuditLogs /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/admin/suspicious" element={
            <ProtectedRoute role="admin">
              <Layout><Suspicious /></Layout>
            </ProtectedRoute>
          } />

          {/* Student routes */}
          <Route path="/student" element={
            <ProtectedRoute role="student">
              <Layout><GateAccess /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/student/history" element={
            <ProtectedRoute role="student">
              <Layout><MyHistory /></Layout>
            </ProtectedRoute>
          } />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
