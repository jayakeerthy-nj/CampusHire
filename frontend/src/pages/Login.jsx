import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../lib/api";
import Button from "../components/ui/Button";
import { Input } from "../components/ui/Input";

const DEMO_ACCOUNTS = [
  {
    role: "Placement Officer",
    email: "admin@campushire.edu",
    password: "Admin@123",
    icon: ShieldCheck,
    tone: "border border-brand-500/25 bg-brand-500/10 text-brand-300",
  },
  {
    role: "Student",
    email: "aarav.mehta@student.campushire.edu",
    password: "Student@123",
    icon: GraduationCap,
    tone: "border border-emerald-500/25 bg-emerald-500/10 text-emerald-300",
  },
  {
    role: "Recruiter",
    email: "talent@technova.com",
    password: "Company@123",
    icon: BriefcaseBusiness,
    tone: "border border-white/10 bg-white/5 text-slate-300",
  },
];

export default function Login() {
  const { login, loginWithDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hint, setHint] = useState("");

  const update = (field) => (event) =>
    setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email.trim(), form.password);
      const from = location.state?.from?.pathname || "/dashboard";
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (account) => {
    setForm({ email: account.email, password: account.password });
    setError("");
    setHint(`Signed in as ${account.role} (Demo Access)`);
    loginWithDemo(account.email);
    const from = location.state?.from?.pathname || "/dashboard";
    navigate(from, { replace: true });
  };

  return (
    <div className="flex min-h-screen bg-[#0b0d14] text-slate-300">
      {/* Editorial brand panel */}
      <div className="relative hidden w-[48%] flex-col border-r border-white/5 bg-[#07080d] lg:flex">
        <div className="flex flex-1 flex-col px-12 py-10 xl:px-16">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
              <GraduationCap size={18} strokeWidth={2.2} className="text-[#07080d]" />
            </span>
            <div>
              <p className="font-display text-[15px] font-semibold tracking-tight text-white">CampusHire</p>
              <p className="text-[11px] text-slate-500">Placement workspace</p>
            </div>
          </Link>

          <div className="my-auto max-w-md py-12">
            <div className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-[#d4d4d8]">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              Session 2026–27
            </div>

            <h1 className="mt-4 font-display text-[32px] font-semibold leading-[1.1] tracking-tight text-white xl:text-[38px]">
              Placements are <br />
              <span className="text-brand-500">firing.</span>
            </h1>

            <p className="mt-4 text-[14px] leading-relaxed text-[#d4d4d8]">
              CampusHire connects the placement cell, candidates, and hiring companies with deterministic eligibility, structured evaluation stages, and verifiable offer outcomes.
            </p>

            <div className="mt-8 grid grid-cols-3 gap-2.5">
              {[
                { icon: ShieldCheck, label: "Eligibility engine", value: "Rule-based" },
                { icon: Users, label: "Application pipeline", value: "6 stages" },
                { icon: BriefcaseBusiness, label: "Placement outcomes", value: "Verified" },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="rounded-lg border border-white/5 bg-[#11141c] p-3"
                >
                  <Icon size={16} className="text-brand-400" />
                  <p className="mt-2 font-mono text-[12px] font-semibold text-white">{value}</p>
                  <p className="mt-0.5 text-[10.5px] leading-tight text-[#a3a9b8]">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/5 pt-4 text-[11px] text-[#7a8296]">
            College Placement Management System · Training &amp; Placements Cell
          </div>
        </div>
      </div>

      {/* Form panel */}
      <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-[400px]">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500">
              <GraduationCap size={18} strokeWidth={2.2} className="text-[#07080d]" />
            </span>
            <span className="font-display text-[15px] font-semibold text-white">CampusHire</span>
          </Link>

          <h2 className="font-display text-[24px] font-semibold tracking-tight text-white">
            Sign in
          </h2>
          <p className="mt-1 text-[13.5px] text-[#a3a9b8]">
            Access your placement season workspace. Click any role below for instant demo login.
          </p>

          {error && (
            <div className="mt-4 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] text-rose-300">
              {error}
            </div>
          )}
          {hint && !error && (
            <div className="mt-4 rounded-lg border border-brand-500/25 bg-brand-500/10 px-3.5 py-2.5 text-[12.5px] text-brand-300">
              {hint}
            </div>
          )}

          {/* Quick Demo Login Cards (One-Click) */}
          <div className="mt-6 rounded-xl border border-white/10 bg-[#11141c] p-3.5">
            <div className="flex items-center justify-between">
              <p className="text-[11.5px] font-semibold text-white">
                ⚡ 1-Click Demo Login
              </p>
              <span className="rounded bg-brand-500/15 px-1.5 py-0.5 text-[10px] font-medium text-brand-400">
                Instant Access
              </span>
            </div>
            <div className="mt-2.5 grid gap-2">
              {DEMO_ACCOUNTS.map((account) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => handleDemoLogin(account)}
                  disabled={loading}
                  className="group flex items-center gap-3 rounded-lg border border-white/5 bg-[#0e1017] px-3 py-2 text-left transition hover:border-brand-500/40 hover:bg-[#151822] active:scale-[0.98] disabled:opacity-60"
                >
                  <span className={`flex h-7 w-7 items-center justify-center rounded-md ${account.tone}`}>
                    <account.icon size={14} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12px] font-semibold text-white group-hover:text-brand-300">
                      Sign in as {account.role}
                    </span>
                    <span className="block truncate font-mono text-[10.5px] text-[#a3a9b8]">
                      {account.email} · <span className="text-[#7a8296]">{account.password}</span>
                    </span>
                  </span>
                  <ArrowRight
                    size={14}
                    className="text-[#7a8296] transition group-hover:translate-x-1 group-hover:text-brand-400"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-[11px] font-medium text-[#7a8296]">or sign in with credentials</span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="email"
              label="Email address"
              type="email"
              placeholder="you@college.edu"
              icon={Mail}
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              required
            />
            <div>
              <div className="relative">
                <Input
                  id="password"
                  label="Password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  icon={LockKeyhole}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={update("password")}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-3 top-[32px] rounded p-1 text-slate-500 transition hover:text-slate-300"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="mt-2 w-full"
              loading={loading}
              iconRight={ArrowRight}
            >
              Sign in to workspace
            </Button>
          </form>

          <p className="mt-5 text-center text-[13px] text-slate-400">
            Need an account?{" "}
            <Link to="/register" className="font-medium text-brand-400 hover:text-brand-300">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
