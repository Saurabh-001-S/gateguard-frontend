# GateGuard Frontend

React + TypeScript + Vite + Tailwind — consumes the GateGuard backend API with real-time Socket.io updates.

## Setup

```bash
npm install
npm run dev        # → http://localhost:5173
```

Backend must be running on port 3000 (Vite proxies /api and /socket.io automatically).

## Pages

### Admin
| Route | Page |
|-------|------|
| `/admin` | Dashboard — live stats (socket-updated) |
| `/admin/requests` | Entry queue — approve/reject, live push |
| `/admin/students` | All students, filter by status |
| `/admin/students/:id` | Full history for one student |
| `/admin/audit` | Paginated immutable audit log |
| `/admin/suspicious` | GPS-spoofing alerts, live push |

### Student
| Route | Page |
|-------|------|
| `/student` | Gate access — EXIT (auto) / ENTRY (pending), live GPS |
| `/student/history` | Personal entry/exit history |

## Real-time events (Socket.io)

| Event | Direction | Trigger |
|-------|-----------|---------|
| `new_entry_request` | server → admin | Student submits entry request |
| `request_decision` | server → student | Admin approves or rejects |
| `dashboard_stats` | server → admin | Any status change updates counts |
| `suspicious_alert` | server → admin | GPS too far from gate |

## File structure

```
src/
├── api/
│   ├── client.ts       ← Axios instance with JWT interceptor
│   └── index.ts        ← Typed API functions per module
├── components/
│   ├── Layout.tsx      ← Sidebar + Layout wrapper + SVG icons
│   ├── ProtectedRoute.tsx
│   └── ui.tsx          ← Badge, Card, Button, StatCard, Spinner, Empty
├── context/
│   └── AuthContext.tsx ← JWT + user state, persisted to localStorage
├── hooks/
│   ├── useSocket.ts    ← Socket.io connection + typed event handlers
│   └── useLocation.ts  ← Browser GPS with loading/error state
├── pages/
│   ├── Login.tsx
│   ├── admin/          ← Dashboard, Requests, Students, AuditLogs, Suspicious, StudentHistory
│   └── student/        ← GateAccess, History
├── types/index.ts      ← Shared TS interfaces matching backend models
└── App.tsx             ← Router + Toaster
```
