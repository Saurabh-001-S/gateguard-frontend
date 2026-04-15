import { useState, FormEvent, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { authApi } from "../api";
import { Spinner } from "../components/ui";

// ── Device helpers ────────────────────────────────────────────────────────────
function generateDeviceId() {
  let id = localStorage.getItem("gg_device_id");
  if (!id) { id = crypto.randomUUID(); localStorage.setItem("gg_device_id", id); }
  return id;
}
function getDeviceName() {
  const ua = navigator.userAgent;
  if (/iPhone/.test(ua)) return "iPhone";
  if (/Android/.test(ua)) return "Android Device";
  if (/Mac/.test(ua)) return "Mac";
  return "Web Browser";
}

// ── Shared input style ────────────────────────────────────────────────────────
const inputCls =
  "w-full border border-gray-200 rounded-lg px-3 py-2 text-sm " +
  "focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent " +
  "placeholder:text-gray-300";

const labelCls = "block text-xs text-gray-500 mb-1.5 font-medium";

// ── Logo ──────────────────────────────────────────────────────────────────────
function Logo() {
  return (
    <div className="text-center mb-7">
      <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-600 rounded-2xl mb-3">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
          <path d="M13 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-7-5z"/>
          <circle cx="15" cy="13" r="1" fill="white"/>
        </svg>
      </div>
      <h1 className="text-xl font-semibold text-gray-900">GateGuard</h1>
      <p className="text-sm text-gray-400 mt-1">College Entry Management</p>
    </div>
  );
}

// ── Submit button ─────────────────────────────────────────────────────────────
function SubmitBtn({ loading, label }: { loading: boolean; label: string }) {
  return (
    <button
      type="submit" disabled={loading}
      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium
        py-2.5 rounded-lg transition-all flex items-center justify-center gap-2
        disabled:opacity-60 disabled:cursor-not-allowed mt-1"
    >
      {loading && <Spinner size={15} />}
      {loading ? "Please wait…" : label}
    </button>
  );
}

// ── LOGIN FORM ────────────────────────────────────────────────────────────────
function LoginForm({ role }: { role: "student" | "admin" }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (role === "admin") {
        const res = await authApi.adminLogin({ email, password });
        const { token, admin } = res.data.data;
        login({ ...admin, role: "admin", token });
        navigate("/admin");
      } else {
        let latitude = 0, longitude = 0;
        try {
          const pos = await new Promise<GeolocationPosition>((res, rej) =>
            navigator.geolocation.getCurrentPosition(res, rej, { timeout: 5000 })
          );
          latitude = pos.coords.latitude;
          longitude = pos.coords.longitude;
        } catch { /* proceed without */ }

        const res = await authApi.studentLogin({
          email, password,
          deviceId: generateDeviceId(),
          deviceName: getDeviceName(),
          latitude, longitude,
        });
        const { token, student } = res.data.data;
        login({ ...student, role: "student", token });
        navigate("/student");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message ?? "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className={labelCls}>Email</label>
        <input type="email" required value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder={role === "admin" ? "admin@college.edu" : "you@college.edu"}
          className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Password</label>
        <input type="password" required value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder="••••••••" className={inputCls} />
      </div>
      <SubmitBtn loading={loading} label="Sign in" />
    </form>
  );
}

// ── REGISTER FORM (students only) ─────────────────────────────────────────────
interface Dept { id: number; name: string; }

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const [depts, setDepts]       = useState<Dept[]>([]);
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const [form, setForm] = useState({
    name: "", email: "", password: "", confirmPassword: "",
    mobileNo: "", roomNo: "", gender: "", departmentId: "",
  });

  useEffect(() => {
    authApi.getDepartments()
      .then(r => setDepts(r.data.data))
      .catch(() => toast.error("Could not load departments"));
  }, []);

  const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!/^\d{10}$/.test(form.mobileNo)) {
      toast.error("Mobile number must be exactly 10 digits");
      return;
    }

    setLoading(true);
    try {
      await authApi.studentRegister({
        name:         form.name.trim(),
        email:        form.email.trim(),
        password:     form.password,
        mobileNo:     form.mobileNo,
        roomNo:       form.roomNo.trim(),
        gender:       form.gender,
        departmentId: Number(form.departmentId),
      });
      toast.success("Account created! Please sign in.");
      onSuccess();
    } catch (err: any) {
      // Show validation errors from express-validator if present
      const errors = err.response?.data?.errors;
      if (errors) {
        const first = Object.values(errors as Record<string, string[]>)[0]?.[0];
        toast.error(first ?? "Registration failed");
      } else {
        toast.error(err.response?.data?.message ?? "Registration failed");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
      {/* Name */}
      <div>
        <label className={labelCls}>Full name</label>
        <input type="text" required value={form.name} onChange={set("name")}
          placeholder="Aryan Mehta" className={inputCls} />
      </div>

      {/* Email */}
      <div>
        <label className={labelCls}>College email</label>
        <input type="email" required value={form.email} onChange={set("email")}
          placeholder="you@college.edu" className={inputCls} />
      </div>

      {/* Mobile + Room (2 col) */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Mobile (10 digits)</label>
          <input type="tel" required value={form.mobileNo} onChange={set("mobileNo")}
            placeholder="9876543210" maxLength={10} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Room no.</label>
          <input type="text" required value={form.roomNo} onChange={set("roomNo")}
            placeholder="A-204" className={inputCls} />
        </div>
      </div>

      {/* Dept + Gender (2 col) */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Department</label>
          <select required value={form.departmentId} onChange={set("departmentId")}
            className={inputCls + " bg-white"}>
            <option value="">Select…</option>
            {depts.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Gender</label>
          <select required value={form.gender} onChange={set("gender")}
            className={inputCls + " bg-white"}>
            <option value="">Select…</option>
            <option value="MALE">Male</option>
            <option value="FEMALE">Female</option>
            <option value="OTHER">Other</option>
          </select>
        </div>
      </div>

      {/* Password */}
      <div>
        <label className={labelCls}>Password</label>
        <div className="relative">
          <input
            type={showPass ? "text" : "password"}
            required value={form.password} onChange={set("password")}
            placeholder="Min 8 chars, 1 uppercase, 1 number, 1 symbol"
            className={inputCls + " pr-10"} />
          <button type="button" onClick={() => setShowPass(s => !s)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs">
            {showPass ? "Hide" : "Show"}
          </button>
        </div>
        <p className="text-xs text-gray-400 mt-1">
          Must include uppercase, number, and special character (!@#$%^&*)
        </p>
      </div>

      {/* Confirm password */}
      <div>
        <label className={labelCls}>Confirm password</label>
        <input
          type={showPass ? "text" : "password"}
          required value={form.confirmPassword} onChange={set("confirmPassword")}
          placeholder="••••••••" className={inputCls} />
      </div>

      <SubmitBtn loading={loading} label="Create account" />
    </form>
  );
}

// ── MAIN PAGE ─────────────────────────────────────────────────────────────────
type Mode = "login-student" | "login-admin" | "register";

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>("login-student");

  const isLogin    = mode !== "register";
  const role       = mode === "login-admin" ? "admin" : "student";
  const isStudent  = mode === "login-student";

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Logo />

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">

          {/* ── Top tab bar: Login / Register ── */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-5">
            <button
              type="button"
              onClick={() => setMode("login-student")}
              className={`flex-1 py-1.5 text-sm rounded-lg transition-all font-medium
                ${isLogin ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => setMode("register")}
              className={`flex-1 py-1.5 text-sm rounded-lg transition-all font-medium
                ${!isLogin ? "bg-white text-gray-800 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
            >
              Register
            </button>
          </div>

          {/* ── Role switcher (login mode only) ── */}
          {isLogin && (
            <div className="flex gap-2 mb-5">
              {(["login-student", "login-admin"] as const).map(m => (
                <button key={m} type="button" onClick={() => setMode(m)}
                  className={`flex-1 py-1.5 text-xs rounded-lg border transition-all
                    ${mode === m
                      ? "border-indigo-500 bg-indigo-50 text-indigo-700 font-medium"
                      : "border-gray-200 text-gray-400 hover:text-gray-600"}`}>
                  {m === "login-student" ? "Student" : "Admin"}
                </button>
              ))}
            </div>
          )}

          {/* ── Register note ── */}
          {!isLogin && (
            <div className="bg-indigo-50 rounded-lg px-3 py-2 mb-4 text-xs text-indigo-700">
              Student accounts only — admins are created by the system.
            </div>
          )}

          {/* ── Form ── */}
          {isLogin
            ? <LoginForm role={role} />
            : <RegisterForm onSuccess={() => setMode("login-student")} />
          }

          {/* ── Footer hint ── */}
          {isLogin && (
            <p className="text-xs text-gray-400 text-center mt-4">
              {isStudent
                ? <>New here?{" "}
                    <button onClick={() => setMode("register")}
                      className="text-indigo-600 hover:underline">Create an account</button>
                  </>
                : <>Admin: <code>admin@college.edu / Admin@123</code></>
              }
            </p>
          )}
          {!isLogin && (
            <p className="text-xs text-gray-400 text-center mt-4">
              Already have an account?{" "}
              <button onClick={() => setMode("login-student")}
                className="text-indigo-600 hover:underline">Sign in</button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
