import { Link } from "react-router-dom";
import { ArrowLeft, ShieldAlert } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Button from "../components/ui/Button";
import { CampusHireMark } from "../components/ui/BrandLogo";

export default function Unauthorized() {
  const { user } = useAuth();
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-5">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-slate-100 p-8 text-center shadow-card">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30">
          <ShieldAlert size={26} />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">Access restricted</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          {user
            ? `The ${user.role} workspace does not include this page. Sign in with the right role or return to your dashboard.`
            : "You need to sign in before opening this page."}
        </p>
        <div className="mt-6 flex flex-col gap-2">
          {user ? (
            <Link to="/dashboard">
              <Button className="w-full" icon={ArrowLeft}>
                Back to dashboard
              </Button>
            </Link>
          ) : (
            <Link to="/login">
              <Button className="w-full" icon={ArrowLeft}>
                Go to sign in
              </Button>
            </Link>
          )}
          <Link
            to="/login"
            className="inline-flex items-center justify-center gap-1.5 text-[12px] font-medium text-slate-500 hover:text-slate-700"
          >
            <CampusHireMark size={15} className="text-brand-400" /> CampusHire placement cloud
          </Link>
        </div>
      </div>
    </div>
  );
}
