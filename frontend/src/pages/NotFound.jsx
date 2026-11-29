import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Compass, Home } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import { CampusHireMark } from "../components/ui/BrandLogo";

export default function NotFound() {
  const { user } = useAuth();
  const navigate = useNavigate();
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-[#1a1e28] text-slate-900 shadow-lift">
          <Compass size={30} />
        </div>
        <p className="mt-6 font-display text-6xl font-extrabold tracking-tight text-slate-900">404</p>
        <h1 className="mt-2 font-display text-xl font-bold text-slate-900">Page not found</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-500">
          The page you&apos;re looking for doesn&apos;t exist or may have moved. Let&apos;s get you back to your
          placement workspace.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Button variant="secondary" icon={ArrowLeft} onClick={() => navigate(-1)}>
            Go back
          </Button>
          <Link to={user ? "/dashboard" : "/login"}>
            <Button icon={Home}>{user ? "Open dashboard" : "Sign in"}</Button>
          </Link>
        </div>
        <p className="mt-8 inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-400">
          <CampusHireMark size={15} className="text-brand-400" /> CampusHire placement cloud
        </p>
      </div>
    </div>
  );
}
