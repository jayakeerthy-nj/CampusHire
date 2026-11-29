/**
 * Fallback dataset for offline preview / 1-Click Demo mode.
 * Matches backend response shapes so every page and modal works consistently.
 */

export const MOCK_OVERVIEW = {
  stats: {
    students_placed: 37,
    offers_signed: 37,
    live_roles: 10,
    applications: 115,
    students: 56,
    companies: 4,
  },
  filters: {
    job_types: ["Full-time", "Internship"],
    work_modes: ["On-campus", "Hybrid", "Remote"],
  },
  featured_offer: {
    student_name: "Aarav Kulkarni",
    department: "Artificial Intelligence & Machine Learning",
    company: "MacroHard",
    role_title: "Applied AI Engineer",
    package_lpa: "24",
    location: "Bengaluru",
    offer_date: "2026-10-12",
  },
  roles: [
    {
      id: 1,
      title: "Applied AI Engineer",
      company: "MacroHard",
      industry: "Enterprise Software & AI",
      job_type: "Full-time",
      work_mode: "Hybrid",
      location: "Bengaluru",
      package_lpa: "24",
      openings: 6,
      deadline: "2026-12-21",
      posted_at: "2026-10-15",
      status: "Open",
      description:
        "Build and evaluate production LLM workflows, retrieval pipelines, and intelligent developer assistants for MacroHard Cloud. Own model evaluation harnesses end to end.",
      min_cgpa: 8.5,
      max_backlogs: 0,
      allowed_branches: ["Artificial Intelligence & Machine Learning"],
    },
    {
      id: 5,
      title: "Edge AI & Compiler Engineer",
      company: "Zintel",
      industry: "Semiconductors & AI Hardware",
      job_type: "Full-time",
      work_mode: "On-campus",
      location: "Bengaluru",
      package_lpa: "20",
      openings: 5,
      deadline: "2026-12-19",
      posted_at: "2026-10-15",
      status: "Open",
      description:
        "Optimise neural network graphs, INT8/FP8 quantization, and operator kernels for Zintel's flagship edge AI silicon and ONNX runtime stack.",
      min_cgpa: 8.0,
      max_backlogs: 0,
      allowed_branches: ["Artificial Intelligence & Machine Learning"],
    },
    {
      id: 8,
      title: "Associate ML Engineer",
      company: "Yadav Infotech",
      industry: "IT Services & AI Consulting",
      job_type: "Full-time",
      work_mode: "On-campus",
      location: "Bengaluru",
      package_lpa: "9.5",
      openings: 14,
      deadline: "2026-12-29",
      posted_at: "2026-10-15",
      status: "Open",
      description:
        "Deliver end-to-end supervised learning, document OCR, and predictive maintenance solutions for enterprise clients across fintech, retail, and manufacturing.",
      min_cgpa: 7.0,
      max_backlogs: 1,
      allowed_branches: ["Artificial Intelligence & Machine Learning"],
    },
    {
      id: 10,
      title: "Hospitality Data & Revenue Analyst",
      company: "New Udupi Group Of Hotels",
      industry: "Hospitality & Smart Operations",
      job_type: "Full-time",
      work_mode: "On-campus",
      location: "Bengaluru",
      package_lpa: "8",
      openings: 8,
      deadline: "2026-12-27",
      posted_at: "2026-10-15",
      status: "Open",
      description:
        "Apply time-series forecasting and customer analytics across New Udupi Group Of Hotels' properties to optimise room occupancy, dining demand, and procurement waste.",
      min_cgpa: 6.5,
      max_backlogs: 1,
      allowed_branches: [],
    },
    {
      id: 2,
      title: "Software Development Engineer (ML Systems)",
      company: "MacroHard",
      industry: "Enterprise Software & AI",
      job_type: "Full-time",
      work_mode: "On-campus",
      location: "Bengaluru",
      package_lpa: "18.5",
      openings: 8,
      deadline: "2026-12-25",
      posted_at: "2026-10-15",
      status: "Open",
      description:
        "Engineer distributed training telemetry, feature stores, and inference orchestration services serving millions of daily enterprise requests.",
      min_cgpa: 8.0,
      max_backlogs: 0,
      allowed_branches: ["Artificial Intelligence & Machine Learning"],
    },
  ],
};

export const MOCK_JOBS = [
  {
    id: 1,
    company_id: 2,
    title: "Senior Frontend Engineer",
    description: MOCK_OVERVIEW.roles[0].description,
    responsibilities: ["Lead React & TypeScript UI architecture", "Optimize rendering latency and accessibility"],
    job_type: "Full-time",
    work_mode: "Remote",
    location: "Bengaluru",
    package_lpa: 18.5,
    openings: 3,
    deadline: "2026-11-30T23:59:00Z",
    status: "Open",
    is_open: true,
    application_count: 14,
    company: {
      id: 2,
      name: "Novacorp Labs",
      industry: "SaaS / Platform",
      location: "Bengaluru, Karnataka",
      website: "https://novacorp.example",
    },
    eligibility: {
      min_cgpa: 7.5,
      max_backlogs: 0,
      allowed_branches: ["Computer Science", "Information Technology", "Electronics & Communication"],
      graduation_year: 2026,
      requires_resume: true,
      additional_requirements: "Strong fundamentals in JavaScript, React, and web performance.",
    },
    eligibility_result: {
      eligible: true,
      reasons: [],
      checks: [
        { key: "cgpa", label: "Minimum CGPA", passed: true },
        { key: "backlogs", label: "Maximum Backlogs", passed: true },
        { key: "branch", label: "Eligible Branch", passed: true },
        { key: "resume", label: "Resume Uploaded", passed: true },
      ],
    },
    my_application: { id: 1, status: "Selected" },
  },
  {
    id: 2,
    company_id: 1,
    title: "Staff Backend Engineer",
    description: MOCK_OVERVIEW.roles[1].description,
    responsibilities: ["Design distributed ingestion APIs", "Maintain high-throughput MySQL & Redis services"],
    job_type: "Full-time",
    work_mode: "Hybrid",
    location: "Hyderabad",
    package_lpa: 24.0,
    openings: 2,
    deadline: "2026-12-05T23:59:00Z",
    status: "Open",
    is_open: true,
    application_count: 11,
    company: {
      id: 1,
      name: "Technova Systems",
      industry: "Cloud Infrastructure",
      location: "Bengaluru, Karnataka",
      website: "https://technova.example",
    },
    eligibility: {
      min_cgpa: 8.0,
      max_backlogs: 0,
      allowed_branches: ["Computer Science", "Information Technology"],
      graduation_year: 2026,
      requires_resume: true,
      additional_requirements: "Experience with REST APIs, relational databases, and distributed systems.",
    },
    eligibility_result: {
      eligible: true,
      reasons: [],
      checks: [
        { key: "cgpa", label: "Minimum CGPA", passed: true },
        { key: "backlogs", label: "Maximum Backlogs", passed: true },
        { key: "branch", label: "Eligible Branch", passed: true },
        { key: "resume", label: "Resume Uploaded", passed: true },
      ],
    },
    my_application: { id: 2, status: "Interview" },
  },
  {
    id: 3,
    company_id: 4,
    title: "Product Design Associate",
    description: MOCK_OVERVIEW.roles[2].description,
    responsibilities: ["Build accessible design system tokens", "Collaborate with engineering on interactive flows"],
    job_type: "Full-time",
    work_mode: "On-campus",
    location: "Mumbai",
    package_lpa: 14.0,
    openings: 2,
    deadline: "2026-12-10T23:59:00Z",
    status: "Open",
    is_open: true,
    application_count: 9,
    company: {
      id: 4,
      name: "Fernhill Studio",
      industry: "Design & Product",
      location: "Mumbai, Maharashtra",
      website: "https://fernhill.example",
    },
    eligibility: {
      min_cgpa: 7.0,
      max_backlogs: 1,
      allowed_branches: [],
      graduation_year: 2026,
      requires_resume: false,
      additional_requirements: "Portfolio link recommended.",
    },
    eligibility_result: {
      eligible: true,
      reasons: [],
      checks: [
        { key: "cgpa", label: "Minimum CGPA", passed: true },
        { key: "backlogs", label: "Maximum Backlogs", passed: true },
        { key: "branch", label: "Eligible Branch", passed: true },
      ],
    },
    my_application: null,
  },
  {
    id: 4,
    company_id: 3,
    title: "Machine Learning Intern",
    description: MOCK_OVERVIEW.roles[3].description,
    responsibilities: ["Train retrieval models", "Build evaluation benchmarks"],
    job_type: "Internship",
    work_mode: "Hybrid",
    location: "Bengaluru",
    package_lpa: 22.0,
    openings: 1,
    deadline: "2026-11-28T23:59:00Z",
    status: "Open",
    is_open: true,
    application_count: 7,
    company: {
      id: 3,
      name: "Aether Cloud",
      industry: "Platform Engineering",
      location: "Pune, Maharashtra",
      website: "https://aethercloud.example",
    },
    eligibility: {
      min_cgpa: 9.0,
      max_backlogs: 0,
      allowed_branches: ["Computer Science", "Information Technology"],
      graduation_year: 2026,
      requires_resume: true,
      additional_requirements: null,
    },
    eligibility_result: {
      eligible: false,
      reasons: ["CGPA 8.90 is below the minimum requirement of 9.00."],
      checks: [
        { key: "cgpa", label: "Minimum CGPA", passed: false },
        { key: "backlogs", label: "Maximum Backlogs", passed: true },
        { key: "branch", label: "Eligible Branch", passed: true },
        { key: "resume", label: "Resume Uploaded", passed: true },
      ],
    },
    my_application: null,
  },
  {
    id: 5,
    company_id: 3,
    title: "Site Reliability Engineer",
    description: MOCK_OVERVIEW.roles[4]?.description || "",
    responsibilities: ["Operate Kubernetes clusters", "Maintain Prometheus alerts"],
    job_type: "Full-time",
    work_mode: "Remote",
    location: "Pune",
    package_lpa: 16.5,
    openings: 2,
    deadline: "2026-12-15T23:59:00Z",
    status: "Open",
    is_open: true,
    application_count: 10,
    company: {
      id: 3,
      name: "Aether Cloud",
      industry: "Platform Engineering",
      location: "Pune, Maharashtra",
      website: "https://aethercloud.example",
    },
    eligibility: {
      min_cgpa: 7.2,
      max_backlogs: 1,
      allowed_branches: ["Computer Science", "Information Technology", "Electronics & Communication"],
      graduation_year: 2026,
      requires_resume: false,
      additional_requirements: null,
    },
    eligibility_result: {
      eligible: true,
      reasons: [],
      checks: [
        { key: "cgpa", label: "Minimum CGPA", passed: true },
        { key: "backlogs", label: "Maximum Backlogs", passed: true },
        { key: "branch", label: "Eligible Branch", passed: true },
      ],
    },
    my_application: null,
  },
];

export const MOCK_ADMIN_ANALYTICS = {
  stats: {
    total_students: 48,
    placed_students: 36,
    total_companies: 18,
    active_jobs: 13,
    total_applications: 94,
    offers_accepted: 32,
    placement_rate: 75.0,
    average_package: 14.8,
    highest_package: 34.0,
  },
  applications_by_status: [
    { status: "Applied", count: 28 },
    { status: "Under Review", count: 18 },
    { status: "Shortlisted", count: 16 },
    { status: "Interview", count: 14 },
    { status: "Selected", count: 32 },
    { status: "Rejected", count: 12 },
  ],
  department_placements: [
    { department: "Computer Science", total: 16, placed: 14, rate: 87.5, avg_package: 17.2 },
    { department: "Information Technology", total: 14, placed: 12, rate: 85.7, avg_package: 15.6 },
    { department: "Electronics & Communication", total: 10, placed: 6, rate: 60.0, avg_package: 12.4 },
    { department: "Mechanical Engineering", total: 8, placed: 4, rate: 50.0, avg_package: 9.8 },
  ],
  monthly_placements: [
    { key: "2026-04", label: "Apr 26", count: 2 },
    { key: "2026-05", label: "May 26", count: 3 },
    { key: "2026-06", label: "Jun 26", count: 4 },
    { key: "2026-07", label: "Jul 26", count: 5 },
    { key: "2026-08", label: "Aug 26", count: 6 },
    { key: "2026-09", label: "Sep 26", count: 4 },
    { key: "2026-10", label: "Oct 26", count: 7 },
    { key: "2026-11", label: "Nov 26", count: 5 },
  ],
  recent_applications: [
    {
      id: 101,
      student_name: "Aarav Mehta",
      department: "Information Technology",
      student: {
        id: 1,
        name: "Aarav Mehta",
        department: "Information Technology",
        enrollment_no: "IT21B001",
      },
      company: {
        id: 2,
        name: "Novacorp Labs",
        industry: "Enterprise Software",
      },
      job: {
        id: 1,
        title: "Senior Frontend Engineer",
        package_lpa: 18.5,
        location: "Bengaluru",
      },
      role_title: "Senior Frontend Engineer",
      status: "Selected",
      applied_at: "2026-11-10T10:00:00Z",
      package_lpa: 18.5,
    },
    {
      id: 102,
      student_name: "Diya Sharma",
      department: "Computer Science",
      student: {
        id: 2,
        name: "Diya Sharma",
        department: "Computer Science",
        enrollment_no: "CS21B014",
      },
      company: {
        id: 1,
        name: "Technova Systems",
        industry: "Cloud Infrastructure",
      },
      job: {
        id: 2,
        title: "Staff Backend Engineer",
        package_lpa: 24.0,
        location: "Hyderabad",
      },
      role_title: "Staff Backend Engineer",
      status: "Interview",
      applied_at: "2026-11-12T10:00:00Z",
      package_lpa: 24.0,
    },
    {
      id: 103,
      student_name: "Rohan Iyer",
      department: "Electronics & Communication",
      student: {
        id: 3,
        name: "Rohan Iyer",
        department: "Electronics & Communication",
        enrollment_no: "EC21B007",
      },
      company: {
        id: 3,
        name: "Aether Cloud",
        industry: "Platform Engineering",
      },
      job: {
        id: 5,
        title: "Site Reliability Engineer",
        package_lpa: 16.5,
        location: "Pune",
      },
      role_title: "Site Reliability Engineer",
      status: "Under Review",
      applied_at: "2026-11-14T10:00:00Z",
      package_lpa: 16.5,
    },
  ],
  top_recruiters: [
    { id: 1, name: "Technova Systems", company: "Technova Systems", industry: "Cloud Infrastructure", offers: 8, hires: 8, avg_package: 22.0 },
    { id: 2, name: "Novacorp Labs", company: "Novacorp Labs", industry: "Enterprise Software", offers: 7, hires: 7, avg_package: 18.5 },
    { id: 3, name: "Aether Cloud", company: "Aether Cloud", industry: "Platform Engineering", offers: 6, hires: 6, avg_package: 16.0 },
    { id: 4, name: "Fernhill Studio", company: "Fernhill Studio", industry: "Design & Product", offers: 5, hires: 5, avg_package: 14.0 },
  ],
};

const STUDENT_PROFILE_MOCK = {
  id: 1,
  name: "Aarav Mehta",
  email: "aarav.mehta@student.campushire.edu",
  phone: "+91 98765 43210",
  enrollment_no: "IT21B001",
  department: "Information Technology",
  cgpa: 8.9,
  backlogs: 0,
  graduation_year: 2026,
  skills: ["React", "TypeScript", "Node.js", "Python", "SQL"],
  bio: "Full-stack developer focused on responsive web interfaces and reliable APIs.",
  linkedin_url: "https://linkedin.com/in/aarav-mehta",
  has_resume: true,
  resume_filename: "aarav_mehta_resume.pdf",
  resume_uploaded_at: "2026-11-01T10:00:00Z",
  profile_completion: 100,
  profile_completeness: 100,
};

export const MOCK_STUDENT_ANALYTICS = {
  student: STUDENT_PROFILE_MOCK,
  profile: STUDENT_PROFILE_MOCK,
  profile_completion: 100,
  stats: {
    applications: 4,
    in_progress: 2,
    interviews: 2,
    offers: 1,
    eligible_jobs: 4,
    open_jobs: 5,
    applied_count: 4,
    interviews_count: 2,
    offers_count: 1,
    eligible_jobs_count: 4,
  },
  applications_by_status: [
    { status: "Applied", count: 1 },
    { status: "Under Review", count: 1 },
    { status: "Shortlisted", count: 0 },
    { status: "Interview", count: 1 },
    { status: "Selected", count: 1 },
    { status: "Rejected", count: 0 },
  ],
  placement: {
    id: 1,
    role_title: "Senior Frontend Engineer",
    package_lpa: 18.5,
    location: "Bengaluru",
    offer_date: "2026-11-12",
    company: { id: 2, name: "Novacorp Labs" },
  },
  recent_applications: [
    {
      id: 201,
      job_id: 1,
      role_title: "Senior Frontend Engineer",
      job: {
        id: 1,
        title: "Senior Frontend Engineer",
        package_lpa: 18.5,
        location: "Bengaluru",
      },
      company: {
        id: 2,
        name: "Novacorp Labs",
      },
      status: "Selected",
      package_lpa: 18.5,
      applied_at: "2026-11-04T10:00:00Z",
      applied_date: "2026-11-04",
      updated_at: "2026-11-14",
    },
    {
      id: 202,
      job_id: 2,
      role_title: "Staff Backend Engineer",
      job: {
        id: 2,
        title: "Staff Backend Engineer",
        package_lpa: 24.0,
        location: "Hyderabad",
      },
      company: {
        id: 1,
        name: "Technova Systems",
      },
      status: "Interview",
      package_lpa: 24.0,
      applied_at: "2026-11-06T10:00:00Z",
      applied_date: "2026-11-06",
      updated_at: "2026-11-15",
    },
  ],
  recommended_jobs: MOCK_JOBS.slice(0, 3),
};

export const MOCK_COMPANY_ANALYTICS = {
  company: {
    id: 1,
    name: "Technova Systems",
    industry: "Cloud Infrastructure",
    contact_name: "Technova Recruiting",
    contact_email: "talent@technova.com",
    contact_phone: "+91 80 4123 9000",
    location: "Bengaluru, Karnataka",
    website: "https://technova.example",
    recruitment_status: "Actively Hiring",
    description: "Enterprise multi-cloud orchestration and platform reliability.",
    job_count: 3,
    open_job_count: 2,
    placement_count: 6,
  },
  stats: {
    total_jobs: 3,
    open_jobs: 2,
    total_applications: 38,
    shortlisted: 8,
    interviews: 12,
    selected: 6,
    offers: 6,
    average_package: 22.0,
  },
  funnel: [
    { status: "Applied", count: 12 },
    { status: "Under Review", count: 8 },
    { status: "Shortlisted", count: 8 },
    { status: "Interview", count: 4 },
    { status: "Selected", count: 6 },
    { status: "Rejected", count: 0 },
  ],
  jobs: MOCK_JOBS.slice(0, 3),
  recent_applications: [
    {
      id: 301,
      student_name: "Aarav Mehta",
      student: {
        id: 1,
        name: "Aarav Mehta",
        department: "Information Technology",
        enrollment_no: "IT21B001",
        cgpa: 8.9,
      },
      job: {
        id: 2,
        title: "Staff Backend Engineer",
      },
      department: "Information Technology",
      cgpa: 8.9,
      role_title: "Staff Backend Engineer",
      status: "Interview",
      applied_at: "2026-11-06T10:00:00Z",
    },
    {
      id: 302,
      student_name: "Diya Sharma",
      student: {
        id: 2,
        name: "Diya Sharma",
        department: "Computer Science",
        enrollment_no: "CS21B014",
        cgpa: 8.4,
      },
      job: {
        id: 2,
        title: "Staff Backend Engineer",
      },
      department: "Computer Science",
      cgpa: 8.4,
      role_title: "Staff Backend Engineer",
      status: "Selected",
      applied_at: "2026-11-05T10:00:00Z",
    },
  ],
};

export const MOCK_META = {
  departments: [
    "Computer Science",
    "Information Technology",
    "Electronics & Communication",
    "Electrical Engineering",
    "Mechanical Engineering",
    "Civil Engineering",
  ],
  graduation_years: [2025, 2026, 2027, 2028],
  application_statuses: [
    "Applied",
    "Under Review",
    "Shortlisted",
    "Interview",
    "Selected",
    "Rejected",
  ],
  job_statuses: ["Open", "Closed", "Draft"],
  job_types: ["Full-time", "Internship"],
  work_modes: ["On-campus", "Hybrid", "Remote"],
  recruitment_statuses: ["Actively Hiring", "Paused", "Completed"],
};

export const MOCK_STUDENTS = [
  {
    id: 1,
    name: "Aarav Mehta",
    email: "aarav.mehta@student.campushire.edu",
    enrollment_no: "IT21B001",
    department: "Information Technology",
    cgpa: 8.9,
    backlogs: 0,
    graduation_year: 2026,
    skills: ["React", "TypeScript", "Node.js", "Python", "SQL"],
    has_resume: true,
    resume_filename: "aarav_mehta_resume.pdf",
    application_count: 4,
    profile_completion: 100,
    is_placed: true,
    placement: {
      role_title: "Senior Frontend Engineer",
      package_lpa: 18.5,
      offer_date: "2026-11-12",
      company: { id: 2, name: "Novacorp Labs" },
    },
  },
  {
    id: 2,
    name: "Diya Sharma",
    email: "diya.sharma@student.campushire.edu",
    enrollment_no: "CS21B002",
    department: "Computer Science",
    cgpa: 9.2,
    backlogs: 0,
    graduation_year: 2026,
    skills: ["Go", "Distributed Systems", "Kubernetes", "PostgreSQL"],
    has_resume: true,
    resume_filename: "diya_sharma_resume.pdf",
    application_count: 3,
    profile_completion: 100,
    is_placed: true,
    placement: {
      role_title: "Staff Backend Engineer",
      package_lpa: 24.0,
      offer_date: "2026-11-14",
      company: { id: 1, name: "Technova Systems" },
    },
  },
  {
    id: 3,
    name: "Rohan Iyer",
    email: "rohan.iyer@student.campushire.edu",
    enrollment_no: "EC21B007",
    department: "Electronics & Communication",
    cgpa: 8.1,
    backlogs: 0,
    graduation_year: 2026,
    skills: ["Embedded C", "Rust", "Linux Kernel", "MQTT"],
    has_resume: true,
    resume_filename: "rohan_iyer_resume.pdf",
    application_count: 2,
    profile_completion: 88,
    is_placed: false,
    placement: null,
  },
  {
    id: 4,
    name: "Ananya Rao",
    email: "ananya.rao@student.campushire.edu",
    enrollment_no: "CS21B014",
    department: "Computer Science",
    cgpa: 8.7,
    backlogs: 0,
    graduation_year: 2026,
    skills: ["Machine Learning", "PyTorch", "NLP", "FastAPI"],
    has_resume: false,
    application_count: 2,
    profile_completion: 78,
    is_placed: true,
    placement: {
      role_title: "Machine Learning Intern",
      package_lpa: 22.0,
      offer_date: "2026-11-15",
      company: { id: 3, name: "Aether Cloud" },
    },
  },
];

export const MOCK_COMPANIES = [
  {
    id: 1,
    name: "Technova Systems",
    industry: "Cloud Infrastructure",
    contact_name: "Technova Recruiting",
    contact_email: "talent@technova.com",
    location: "Bengaluru, Karnataka",
    website: "https://technova.example",
    description: "Enterprise multi-cloud orchestration and platform reliability.",
    recruitment_status: "Actively Hiring",
    job_count: 3,
    open_job_count: 2,
    placement_count: 8,
  },
  {
    id: 2,
    name: "Novacorp Labs",
    industry: "SaaS / Platform",
    contact_name: "Novacorp Talent",
    contact_email: "talent@novacorp.example",
    location: "Bengaluru, Karnataka",
    website: "https://novacorp.example",
    description: "Next-generation collaborative workspaces and document intelligence.",
    recruitment_status: "Actively Hiring",
    job_count: 2,
    open_job_count: 2,
    placement_count: 7,
  },
  {
    id: 3,
    name: "Aether Cloud",
    industry: "Platform Engineering",
    contact_name: "Aether Hiring",
    contact_email: "talent@aethercloud.example",
    location: "Pune, Maharashtra",
    website: "https://aethercloud.example",
    description: "Global cloud edge network with sub-millisecond edge compute.",
    recruitment_status: "Actively Hiring",
    job_count: 2,
    open_job_count: 1,
    placement_count: 6,
  },
  {
    id: 4,
    name: "Fernhill Studio",
    industry: "Design & Product",
    contact_name: "Fernhill People",
    contact_email: "talent@fernhill.example",
    location: "Mumbai, Maharashtra",
    website: "https://fernhill.example",
    description: "Boutique digital product studio shaping modern enterprise workflows.",
    recruitment_status: "Actively Hiring",
    job_count: 1,
    open_job_count: 1,
    placement_count: 5,
  },
];

export const MOCK_APPLICATIONS = [
  {
    id: 1,
    applied_at: "2026-11-04T10:00:00Z",
    status_updated_at: "2026-11-12T10:00:00Z",
    status: "Selected",
    job: {
      id: 1,
      title: "Senior Frontend Engineer",
      package_lpa: 18.5,
    },
    company: {
      id: 2,
      name: "Novacorp Labs",
    },
    student: {
      id: 1,
      name: "Aarav Mehta",
      email: "aarav.mehta@student.campushire.edu",
      enrollment_no: "IT21B001",
      department: "Information Technology",
      graduation_year: 2026,
      cgpa: 8.9,
      backlogs: 0,
      has_resume: true,
    },
  },
  {
    id: 2,
    applied_at: "2026-11-06T14:30:00Z",
    status_updated_at: "2026-11-14T09:00:00Z",
    status: "Interview",
    job: {
      id: 2,
      title: "Staff Backend Engineer",
      package_lpa: 24.0,
    },
    company: {
      id: 1,
      name: "Technova Systems",
    },
    student: {
      id: 2,
      name: "Diya Sharma",
      email: "diya.sharma@student.campushire.edu",
      enrollment_no: "CS21B002",
      department: "Computer Science",
      graduation_year: 2026,
      cgpa: 9.2,
      backlogs: 0,
      has_resume: true,
    },
  },
  {
    id: 3,
    applied_at: "2026-11-08T09:15:00Z",
    status_updated_at: "2026-11-10T11:30:00Z",
    status: "Shortlisted",
    job: {
      id: 3,
      title: "Product Design Associate",
      package_lpa: 14.0,
    },
    company: {
      id: 4,
      name: "Fernhill Studio",
    },
    student: {
      id: 3,
      name: "Rohan Iyer",
      email: "rohan.iyer@student.campushire.edu",
      enrollment_no: "EC21B007",
      department: "Electronics & Communication",
      graduation_year: 2026,
      cgpa: 8.1,
      backlogs: 0,
      has_resume: true,
    },
  },
  {
    id: 4,
    applied_at: "2026-11-10T11:00:00Z",
    status_updated_at: "2026-11-10T11:00:00Z",
    status: "Applied",
    job: {
      id: 4,
      title: "Machine Learning Intern",
      package_lpa: 22.0,
    },
    company: {
      id: 3,
      name: "Aether Cloud",
    },
    student: {
      id: 4,
      name: "Ananya Rao",
      email: "ananya.rao@student.campushire.edu",
      enrollment_no: "CS21B014",
      department: "Computer Science",
      graduation_year: 2026,
      cgpa: 8.7,
      backlogs: 0,
      has_resume: false,
    },
  },
];

export const MOCK_PLACEMENTS = [
  {
    id: 1,
    student_id: 1,
    company_id: 2,
    job_id: 1,
    role_title: "Senior Frontend Engineer",
    package_lpa: 18.5,
    location: "Bengaluru",
    offer_date: "2026-11-12",
    is_published: true,
    company: {
      id: 2,
      name: "Novacorp Labs",
    },
    student: {
      id: 1,
      name: "Aarav Mehta",
      email: "aarav.mehta@student.campushire.edu",
      enrollment_no: "IT21B001",
      department: "Information Technology",
      graduation_year: 2026,
    },
  },
  {
    id: 2,
    student_id: 2,
    company_id: 1,
    job_id: 2,
    role_title: "Staff Backend Engineer",
    package_lpa: 24.0,
    location: "Hyderabad",
    offer_date: "2026-11-14",
    is_published: true,
    company: {
      id: 1,
      name: "Technova Systems",
    },
    student: {
      id: 2,
      name: "Diya Sharma",
      email: "diya.sharma@student.campushire.edu",
      enrollment_no: "CS21B002",
      department: "Computer Science",
      graduation_year: 2026,
    },
  },
  {
    id: 3,
    student_id: 4,
    company_id: 3,
    job_id: 4,
    role_title: "Machine Learning Intern",
    package_lpa: 22.0,
    location: "Bengaluru",
    offer_date: "2026-11-15",
    is_published: true,
    company: {
      id: 3,
      name: "Aether Cloud",
    },
    student: {
      id: 4,
      name: "Ananya Rao",
      email: "ananya.rao@student.campushire.edu",
      enrollment_no: "CS21B014",
      department: "Computer Science",
      graduation_year: 2026,
    },
  },
  {
    id: 4,
    student_id: 3,
    company_id: 4,
    job_id: 3,
    role_title: "Product Design Associate",
    package_lpa: 14.0,
    location: "Mumbai",
    offer_date: "2026-11-16",
    is_published: true,
    company: {
      id: 4,
      name: "Fernhill Studio",
    },
    student: {
      id: 3,
      name: "Rohan Iyer",
      email: "rohan.iyer@student.campushire.edu",
      enrollment_no: "EC21B007",
      department: "Electronics & Communication",
      graduation_year: 2026,
    },
  },
];

export const MOCK_REPORTS = {
  summary: {
    total_offers: 36,
    students_placed: 36,
    total_students: 48,
    placed_students: 36,
    placement_rate: 75.0,
    average_package: 14.8,
    highest_package: 34.0,
    median_package: 16.0,
  },
  package_bands: [
    { band: "20+ LPA", count: 8 },
    { band: "12–20 LPA", count: 18 },
    { band: "6–12 LPA", count: 10 },
    { band: "Below 6 LPA", count: 0 },
  ],
  departments: [
    { department: "Computer Science", eligible_students: 16, total: 16, placed: 14, rate: 87.5, avg_package: 17.2 },
    { department: "Information Technology", eligible_students: 14, total: 14, placed: 12, rate: 85.7, avg_package: 15.6 },
    { department: "Electronics & Communication", eligible_students: 10, total: 10, placed: 6, rate: 60.0, avg_package: 12.4 },
    { department: "Mechanical Engineering", eligible_students: 8, total: 8, placed: 4, rate: 50.0, avg_package: 9.8 },
  ],
  companies: [
    { company: "Technova Systems", industry: "Cloud Infrastructure", offers: 8, hires: 8, avg_package: 22.0, top_package: 34.0 },
    { company: "Novacorp Labs", industry: "SaaS / Platform", offers: 7, hires: 7, avg_package: 18.5, top_package: 22.0 },
    { company: "Aether Cloud", industry: "Platform Engineering", offers: 6, hires: 6, avg_package: 16.0, top_package: 22.0 },
    { company: "Fernhill Studio", industry: "Design & Product", offers: 5, hires: 5, avg_package: 14.0, top_package: 16.0 },
  ],
  placements: MOCK_PLACEMENTS,
};

function evaluateMockEligibility(student, job) {
  const criteria = job?.eligibility;
  if (!criteria) {
    return { eligible: true, reasons: [], checks: [] };
  }
  const reasons = [];
  const checks = [];

  const cgpaOk = Number(student.cgpa) >= Number(criteria.min_cgpa ?? 0);
  checks.push({ key: "cgpa", label: "Minimum CGPA", passed: cgpaOk });
  if (!cgpaOk) {
    reasons.push(`CGPA ${Number(student.cgpa).toFixed(2)} is below minimum ${Number(criteria.min_cgpa).toFixed(2)}.`);
  }

  const backlogsOk = Number(student.backlogs ?? 0) <= Number(criteria.max_backlogs ?? 0);
  checks.push({ key: "backlogs", label: "Maximum Backlogs", passed: backlogsOk });
  if (!backlogsOk) {
    reasons.push(`${student.backlogs} backlog(s) exceed maximum of ${criteria.max_backlogs}.`);
  }

  const branches = criteria.allowed_branches || [];
  const branchOk = !branches.length || branches.includes(student.department);
  checks.push({ key: "branch", label: "Eligible Branch", passed: branchOk });
  if (!branchOk) {
    reasons.push(`Branch '${student.department}' is not in eligible branches.`);
  }

  if (criteria.requires_resume) {
    const resumeOk = Boolean(student.has_resume);
    checks.push({ key: "resume", label: "Resume Uploaded", passed: resumeOk });
    if (!resumeOk) {
      reasons.push("A resume upload is required for this role.");
    }
  }

  return { eligible: reasons.length === 0, reasons, checks };
}

let mockStudentStore = MOCK_STUDENTS.map((student) => ({ ...student }));

function parseMockPayload(rawBody) {
  if (!rawBody) return {};
  if (typeof rawBody === "string") {
    try {
      return JSON.parse(rawBody);
    } catch {
      return {};
    }
  }
  return rawBody;
}

function handleMockStudents(cleanUrl, method, params = {}, rawBody) {
  const detailMatch = cleanUrl.match(/\/students\/(\d+)$/);
  if (method === "get" && detailMatch) {
    const id = Number(detailMatch[1]);
    const student = mockStudentStore.find((item) => item.id === id);
    return student ? { data: student } : { data: null };
  }

  if (method === "post" && cleanUrl.endsWith("/students")) {
    const body = parseMockPayload(rawBody);
    const nextId = mockStudentStore.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const created = {
      id: nextId,
      name: body.full_name || "New Student",
      email: body.email || `student${nextId}@student.campushire.edu`,
      phone: body.phone || null,
      enrollment_no: body.enrollment_no || `ST26B${String(nextId).padStart(3, "0")}`,
      department: body.department || "Computer Science",
      cgpa: Number(body.cgpa ?? 0),
      backlogs: Number(body.backlogs ?? 0),
      graduation_year: Number(body.graduation_year ?? 2026),
      skills: Array.isArray(body.skills) ? body.skills : [],
      has_resume: false,
      application_count: 0,
      profile_completion: 70,
      is_placed: false,
      placement: null,
    };
    mockStudentStore = [created, ...mockStudentStore];
    return { data: created };
  }

  if (method === "put" && detailMatch) {
    const id = Number(detailMatch[1]);
    const body = parseMockPayload(rawBody);
    let updated = null;
    mockStudentStore = mockStudentStore.map((item) => {
      if (item.id !== id) return item;
      updated = {
        ...item,
        name: body.full_name ?? item.name,
        email: body.email ?? item.email,
        phone: "phone" in body ? body.phone : item.phone,
        enrollment_no: body.enrollment_no ?? item.enrollment_no,
        department: body.department ?? item.department,
        cgpa: body.cgpa !== undefined ? Number(body.cgpa) : item.cgpa,
        backlogs: body.backlogs !== undefined ? Number(body.backlogs) : item.backlogs,
        graduation_year:
          body.graduation_year !== undefined ? Number(body.graduation_year) : item.graduation_year,
        skills: Array.isArray(body.skills) ? body.skills : item.skills,
      };
      return updated;
    });
    return { data: updated || { message: "Student updated in preview mode." } };
  }

  if (method === "delete" && detailMatch) {
    const id = Number(detailMatch[1]);
    mockStudentStore = mockStudentStore.filter((item) => item.id !== id);
    return { data: { message: "Student record deleted." } };
  }

  const term = String(params?.q || "").trim().toLowerCase();
  const branch = String(params?.department || params?.branch || "").trim();
  const batch = params?.graduation_year ? Number(params.graduation_year) : null;
  const placed = params?.placed;
  const jobId = params?.job_id ? Number(params.job_id) : null;
  const job = jobId ? MOCK_JOBS.find((item) => item.id === jobId) : null;

  let filtered = mockStudentStore.filter((student) => {
    if (term) {
      const hit =
        student.name?.toLowerCase().includes(term) ||
        student.email?.toLowerCase().includes(term) ||
        student.enrollment_no?.toLowerCase().includes(term);
      if (!hit) return false;
    }
    if (branch && student.department !== branch) return false;
    if (batch && Number(student.graduation_year) !== batch) return false;
    if (placed === "true" && !student.is_placed) return false;
    if (placed === "false" && student.is_placed) return false;
    return true;
  });

  if (job) {
    filtered = filtered.map((student) => ({
      ...student,
      eligibility: evaluateMockEligibility(student, job),
    }));
  }

  const total = filtered.length;
  const perPage = Math.max(1, Number(params?.per_page || 10));
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, Number(params?.page || 1)), pages);
  const start = (page - 1) * perPage;

  return {
    data: filtered.slice(start, start + perPage),
    meta: { page, per_page: perPage, total, pages: total === 0 ? 0 : pages },
  };
}

/** Shared mock endpoint resolver returning `{ data, meta }` when paginated. */
export function resolveMockResponse(url = "", method = "get", params = {}, rawBody) {
  const cleanUrl = String(url).split("?")[0].toLowerCase();
  const normalizedMethod = String(method || "get").toLowerCase();

  if (cleanUrl.includes("/students/me")) {
    if (normalizedMethod === "get") return { data: MOCK_STUDENT_ANALYTICS.profile };
    return { data: { message: "Action saved in preview mode.", success: true } };
  }
  if (cleanUrl.includes("/students")) {
    return handleMockStudents(cleanUrl, normalizedMethod, params, rawBody);
  }

  if (["post", "put", "patch", "delete"].includes(normalizedMethod)) {
    if (cleanUrl.includes("/auth/logout")) {
      return { data: { message: "Signed out successfully." } };
    }
    return { data: { message: "Action saved in preview mode.", success: true } };
  }

  if (cleanUrl.includes("/auth/me")) {
    const storedUser = JSON.parse(localStorage.getItem("campushire_user") || "null");
    return {
      data: storedUser || {
        id: 1,
        full_name: "Dr. Priya Raman",
        role: "admin",
        email: "admin@campushire.edu",
      },
    };
  }
  if (cleanUrl.includes("/analytics/admin")) return { data: MOCK_ADMIN_ANALYTICS };
  if (cleanUrl.includes("/analytics/student")) return { data: MOCK_STUDENT_ANALYTICS };
  if (cleanUrl.includes("/analytics/company")) return { data: MOCK_COMPANY_ANALYTICS };
  if (cleanUrl.includes("/analytics/reports")) return { data: MOCK_REPORTS };
  if (cleanUrl.includes("/public/overview")) return { data: MOCK_OVERVIEW };

  const eligibleMatch = cleanUrl.match(/\/jobs\/(\d+)\/eligible-students/);
  if (eligibleMatch) {
    const jobId = Number(eligibleMatch[1]);
    const job = MOCK_JOBS.find((item) => item.id === jobId) || MOCK_JOBS[0];
    return {
      data: mockStudentStore.map((student) => ({
        student,
        eligibility: evaluateMockEligibility(student, job),
        has_applied: MOCK_APPLICATIONS.some(
          (app) => app.student?.id === student.id && app.job?.id === job.id
        ),
      })),
    };
  }

  const jobDetailMatch = cleanUrl.match(/\/jobs\/(\d+)$/);
  if (jobDetailMatch) {
    const jobId = Number(jobDetailMatch[1]);
    return { data: MOCK_JOBS.find((item) => item.id === jobId) || MOCK_JOBS[0] };
  }

  if (cleanUrl.includes("/jobs")) return { data: MOCK_JOBS };
  if (cleanUrl.includes("/meta")) return { data: MOCK_META };
  if (cleanUrl.includes("/companies/me")) return { data: MOCK_COMPANY_ANALYTICS.company };
  if (cleanUrl.includes("/companies")) return { data: MOCK_COMPANIES };
  if (cleanUrl.includes("/applications")) return { data: MOCK_APPLICATIONS };
  if (cleanUrl.includes("/placements")) return { data: MOCK_PLACEMENTS };

  return null;
}

/** Shared mock endpoint resolver used by both demo mode and offline fallback. */
export function resolveMockPayload(url = "", method = "get", params = {}, rawBody) {
  return resolveMockResponse(url, method, params, rawBody)?.data ?? null;
}
