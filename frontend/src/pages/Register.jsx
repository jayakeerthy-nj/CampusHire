import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  GraduationCap,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api, { getErrorMessage } from "../lib/api";
import Button from "../components/ui/Button";
import { BrandBadge } from "../components/ui/BrandLogo";
import { Input, Select, Textarea } from "../components/ui/Input";

const FALLBACK_DEPARTMENTS = [
  "Artificial Intelligence & Machine Learning",
  "Computer Science",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
];
const FALLBACK_YEARS = [2025, 2026, 2027, 2028];

const EMPTY_STUDENT = {
  full_name: "",
  email: "",
  password: "",
  confirmPassword: "",
  enrollment_no: "",
  department: "",
  cgpa: "",
  backlogs: "0",
  graduation_year: "2026",
  phone: "",
  skills: "",
};

const EMPTY_COMPANY = {
  full_name: "",
  email: "",
  password: "",
  confirmPassword: "",
  company_name: "",
  industry: "",
  location: "",
  website: "",
  description: "",
};

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("student");
  const [student, setStudent] = useState(EMPTY_STUDENT);
  const [company, setCompany] = useState(EMPTY_COMPANY);
  const [meta, setMeta] = useState({ departments: FALLBACK_DEPARTMENTS, years: FALLBACK_YEARS });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/meta")
      .then((response) => {
        setMeta({
          departments: response.data.data.departments,
          years: response.data.data.graduation_years,
        });
      })
      .catch(() => {});
  }, []);

  const updateStudent = (field) => (event) =>
    setStudent((current) => ({ ...current, [field]: event.target.value }));
  const updateCompany = (field) => (event) =>
    setCompany((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const data = role === "student" ? student : company;
    if (data.password !== data.confirmPassword) {
      setError("Passwords do not match. Please re-enter them.");
      return;
    }
    if (data.password.length < 8) {
      setError("Password must be at least 8 characters and include a letter and a number.");
      return;
    }
    setLoading(true);
    try {
      const payload =
        role === "student"
          ? {
              role,
              full_name: student.full_name,
              email: student.email,
              password: student.password,
              enrollment_no: student.enrollment_no,
              department: student.department,
              cgpa: Number(student.cgpa),
              backlogs: Number(student.backlogs || 0),
              graduation_year: Number(student.graduation_year),
              phone: student.phone || null,
              skills: student.skills
                ? student.skills.split(",").map((skill) => skill.trim()).filter(Boolean)
                : [],
            }
          : {
              role,
              full_name: company.full_name,
              email: company.email,
              password: company.password,
              company_name: company.company_name,
              industry: company.industry,
              location: company.location,
              website: company.website || null,
              description: company.description || null,
            };
      await register(payload);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const isStudent = role === "student";

  return (
    <div className="min-h-screen bg-[#0b0d14] text-slate-300">
      <div className="border-b border-white/5 bg-[#07080d]">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-5">
          <Link to="/" className="flex items-center gap-2.5">
            <BrandBadge size="md" />
            <div>
              <p className="font-display text-[15px] font-semibold tracking-tight text-white">CampusHire</p>
              <p className="text-[11px] text-slate-500">
                Placement workspace
              </p>
            </div>
          </Link>
          <p className="text-[13px] text-slate-400">
            Already have an account?{" "}
            <Link to="/login" className="font-medium text-brand-400 hover:text-brand-300">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-3xl px-5 py-10">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-brand-500/25 bg-brand-500/10 px-2.5 py-1 text-[11px] font-medium text-brand-300">
            Placement season 2026–27
          </span>
          <h1 className="mt-4 font-display text-[26px] font-semibold tracking-tight text-white sm:text-[30px]">
            Create your account
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-[14px] text-slate-400">
            Join the placement cell workspace as a candidate or a recruiting organisation.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#11141c] p-1.5">
          {[
            { key: "student", label: "I am a student", icon: UserRound, hint: "Apply & track" },
            { key: "company", label: "I am a recruiter", icon: Building2, hint: "Hire talent" },
          ].map(({ key, label, icon: Icon, hint }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setRole(key);
                setError("");
              }}
              className={`flex items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 transition ${
                role === key
                  ? "border border-white/10 bg-[#1a1e28] text-white shadow-sm"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={16} className={role === key ? "text-brand-400" : "text-slate-500"} />
              <span className="text-left">
                <span className="block text-[13px] font-medium">{label}</span>
                <span className="block text-[11px] text-slate-500">
                  {hint}
                </span>
              </span>
            </button>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="mt-5 animate-scale-in rounded-xl border border-white/10 bg-[#11141c] p-6 shadow-card sm:p-8"
        >
          {error && (
            <div className="mb-5 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-[12.5px] text-rose-300">
              {error}
            </div>
          )}

          {isStudent ? (
            <>
              <div className="mb-5 flex items-center gap-2.5 border-b border-white/5 pb-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                  <GraduationCap size={16} />
                </span>
                <div>
                  <h2 className="font-display text-[14px] font-semibold text-white">Student details</h2>
                  <p className="text-[11.5px] text-slate-500">Academic profile for deterministic eligibility checks.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="full_name"
                  label="Full name"
                  placeholder="Aarav Mehta"
                  icon={UserRound}
                  value={student.full_name}
                  onChange={updateStudent("full_name")}
                  required
                />
                <Input
                  id="email"
                  label="College email"
                  type="email"
                  placeholder="aarav@student.college.edu"
                  icon={Mail}
                  value={student.email}
                  onChange={updateStudent("email")}
                  required
                />
                <Input
                  id="enrollment_no"
                  label="Enrollment number"
                  placeholder="CS21B001"
                  value={student.enrollment_no}
                  onChange={updateStudent("enrollment_no")}
                  required
                />
                <Input
                  id="phone"
                  label="Phone number"
                  placeholder="+91 98765 43210"
                  value={student.phone}
                  onChange={updateStudent("phone")}
                />
                <Select
                  id="department"
                  label="Department"
                  placeholder="Select department"
                  options={meta.departments}
                  value={student.department}
                  onChange={updateStudent("department")}
                  required
                />
                <Select
                  id="graduation_year"
                  label="Graduation year"
                  options={meta.years.map((year) => ({ value: String(year), label: String(year) }))}
                  value={student.graduation_year}
                  onChange={updateStudent("graduation_year")}
                  required
                />
                <Input
                  id="cgpa"
                  label="CGPA"
                  type="number"
                  step="0.01"
                  min="0"
                  max="10"
                  placeholder="8.50"
                  value={student.cgpa}
                  onChange={updateStudent("cgpa")}
                  required
                />
                <Input
                  id="backlogs"
                  label="Active backlogs"
                  type="number"
                  min="0"
                  max="50"
                  value={student.backlogs}
                  onChange={updateStudent("backlogs")}
                  required
                />
                <Input
                  id="skills"
                  label="Skills"
                  placeholder="Python, React, SQL"
                  hint="Separate skills with commas."
                  value={student.skills}
                  onChange={updateStudent("skills")}
                  className="sm:col-span-2"
                />
                <Input
                  id="password"
                  label="Password"
                  type="password"
                  placeholder="At least 8 characters"
                  icon={LockKeyhole}
                  value={student.password}
                  onChange={updateStudent("password")}
                  required
                />
                <Input
                  id="confirmPassword"
                  label="Confirm password"
                  type="password"
                  placeholder="Re-enter password"
                  icon={LockKeyhole}
                  value={student.confirmPassword}
                  onChange={updateStudent("confirmPassword")}
                  required
                />
              </div>
            </>
          ) : (
            <>
              <div className="mb-5 flex items-center gap-2.5 border-b border-white/5 pb-4">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-slate-300">
                  <BriefcaseBusiness size={16} />
                </span>
                <div>
                  <h2 className="font-display text-[14px] font-semibold text-white">Company details</h2>
                  <p className="text-[11.5px] text-slate-500">Recruiter workspace for publishing opportunities.</p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <Input
                  id="company_name"
                  label="Company name"
                  placeholder="MacroHard"
                  icon={Building2}
                  value={company.company_name}
                  onChange={updateCompany("company_name")}
                  required
                />
                <Input
                  id="industry"
                  label="Industry"
                  placeholder="Software Product"
                  value={company.industry}
                  onChange={updateCompany("industry")}
                  required
                />
                <Input
                  id="contact_name"
                  label="Contact person"
                  placeholder="Priya Raman"
                  icon={UserRound}
                  value={company.full_name}
                  onChange={updateCompany("full_name")}
                  required
                />
                <Input
                  id="work_email"
                  label="Work email"
                  type="email"
                  placeholder="talent@company.com"
                  icon={Mail}
                  value={company.email}
                  onChange={updateCompany("email")}
                  required
                />
                <Input
                  id="location"
                  label="Head office"
                  placeholder="Bengaluru, Karnataka"
                  value={company.location}
                  onChange={updateCompany("location")}
                />
                <Input
                  id="website"
                  label="Website"
                  placeholder="https://company.com"
                  value={company.website}
                  onChange={updateCompany("website")}
                />
                <Textarea
                  id="description"
                  label="About the company"
                  rows={3}
                  placeholder="What does your company build? What is the culture like?"
                  value={company.description}
                  onChange={updateCompany("description")}
                  className="sm:col-span-2"
                />
                <Input
                  id="company_password"
                  label="Password"
                  type="password"
                  placeholder="At least 8 characters"
                  icon={LockKeyhole}
                  value={company.password}
                  onChange={updateCompany("password")}
                  required
                />
                <Input
                  id="company_confirm_password"
                  label="Confirm password"
                  type="password"
                  placeholder="Re-enter password"
                  icon={LockKeyhole}
                  value={company.confirmPassword}
                  onChange={updateCompany("confirmPassword")}
                  required
                />
              </div>
            </>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-5">
            <p className="max-w-sm text-[11.5px] leading-relaxed text-slate-500">
              By creating an account you agree to share your profile with the placement cell
              for eligibility and recruitment purposes.
            </p>
            <Button type="submit" size="lg" loading={loading} iconRight={ArrowRight}>
              Create account
            </Button>
          </div>
        </form>

        <p className="mt-6 text-center text-[12px] text-slate-400">
          Placement cell administrators create accounts for companies invited to campus.
          Self-registration is for students and recruiting partners.
        </p>
      </div>
    </div>
  );
}
