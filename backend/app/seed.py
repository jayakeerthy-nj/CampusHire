"""Realistic demonstration dataset for BMSIT College (AIML branch).

Run with::

    flask seed           # only seeds an empty database
    flask seed-reset     # drops and recreates everything

Includes 56 students from BMSIT (BMS Institute of Technology and Management,
Bengaluru) — Artificial Intelligence & Machine Learning branch, and 4 recruiting
partners: MacroHard, Zintel, Yadav Infotech, and New Udupi Group Of Hotels.
"""
from datetime import timedelta
from pathlib import Path

from .extensions import db
from .models import (
    Application,
    Company,
    EligibilityCriteria,
    JobOpportunity,
    PlacementResult,
    Student,
    User,
)
from .utils.time import utcnow

COLLEGE_NAME = "BMSIT — BMS Institute of Technology & Management, Bengaluru"
AIML_DEPT = "Artificial Intelligence & Machine Learning"

STUDENT_PASSWORD = "Student@123"
COMPANY_PASSWORD = "Company@123"
ADMIN_PASSWORD = "Admin@123"


def _resume_pdf(name: str, enrollment_no: str, department: str, grad_year: int) -> bytes:
    """Build a valid one-page PDF so seeded resumes download and open cleanly."""
    lines = [
        f"{name} ({enrollment_no})",
        f"{department} | BMSIT, Bengaluru",
        f"Email: {_split_name(name)}@bmsit.in | B.E. Class of {grad_year}",
        "Skills: Python, Machine Learning, Deep Learning, SQL, Git",
        "Projects: Campus AI Assistant, Predictive Analytics Pipeline",
    ]
    text = "BT /F1 16 Tf 72 730 Td (" + lines[0].replace("(", "\\(").replace(")", "\\)") + ") Tj ET\n"
    y = 700
    for line in lines[1:]:
        safe = line.replace("(", "\\(").replace(")", "\\)")
        text += f"BT /F1 11 Tf 72 {y} Td ({safe}) Tj ET\n"
        y -= 20

    stream = text.encode("latin-1", "replace")
    objects = [
        b"<< /Type /Catalog /Pages 2 0 R >>",
        b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
        b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] "
        b"/Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
        b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"endstream",
        b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    ]
    header = b"%PDF-1.4\n"
    offsets = []
    body = b""
    for index, obj in enumerate(objects, start=1):
        offsets.append(len(header) + len(body))
        body += f"{index} 0 obj\n".encode() + obj + b"\nendobj\n"
    xref_offset = len(header) + len(body)
    xref = (
        b"xref\n0 6\n0000000000 65535 f \n"
        + b"".join(f"{offset:010d} 00000 n \n".encode() for offset in offsets)
    )
    trailer = (
        b"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"
        + str(xref_offset).encode()
        + b"\n%%EOF"
    )
    return header + body + xref + trailer


def _split_name(full_name: str) -> str:
    return ".".join(full_name.lower().split())


_SKILL_TRACKS = [
    ["Python", "PyTorch", "LLMs", "LangChain", "FastAPI", "Docker"],
    ["Python", "TensorFlow", "Computer Vision", "OpenCV", "C++", "ONNX"],
    ["Python", "Scikit-learn", "NLP", "Hugging Face", "SQL", "AWS"],
    ["Python", "MLOps", "Kubernetes", "Docker", "PostgreSQL", "Git"],
    ["Python", "React", "Node.js", "SQL", "FastAPI", "Tailwind CSS"],
    ["Python", "Pandas", "Power BI", "SQL", "Tableau", "Statistics"],
    ["C++", "CUDA", "PyTorch", "TensorRT", "Linux", "Embedded AI"],
    ["Python", "Time Series", "Forecasting", "SQL", "Excel", "Streamlit"],
]

_BIOS = [
    "Final-year AIML student at BMSIT focused on applied generative AI and production inference systems.",
    "BMSIT AIML undergraduate passionate about computer vision, edge deployment, and neural optimization.",
    "Machine learning enthusiast from BMSIT building reliable NLP and retrieval-augmented pipelines.",
    "Full-stack AI builder at BMSIT bridging modern web applications with scalable ML APIs.",
    "Data-driven AIML student at BMSIT specialising in predictive analytics, forecasting, and BI dashboards.",
    "Systems-oriented AIML engineer at BMSIT exploring quantized models, compilers, and hardware acceleration.",
    "Pre-final year AIML student at BMSIT eager to apply deep learning fundamentals to real-world products.",
    "BMSIT AIML problem solver with hands-on experience in hackathon prototypes and Kaggle competitions.",
]

# 56 BMSIT College AIML students:
#   - 44 final-year students (Batch 2026: 1BY22AI001 .. 1BY22AI044)
#   - 12 pre-final-year students (Batch 2027: 1BY23AI001 .. 1BY23AI012)
_STUDENT_SPECS = [
    # (name, enrollment_no, cgpa, backlogs, graduation_year)
    ("Aarav Kulkarni", "1BY22AI001", 9.4, 0, 2026),
    ("Diya Hegde", "1BY22AI002", 9.2, 0, 2026),
    ("Rohan Deshpande", "1BY22AI003", 9.1, 0, 2026),
    ("Ananya Shetty", "1BY22AI004", 9.0, 0, 2026),
    ("Ishita Rao", "1BY22AI005", 9.5, 0, 2026),
    ("Karthik Gowda", "1BY22AI006", 8.9, 0, 2026),
    ("Sneha Kamath", "1BY22AI007", 8.8, 0, 2026),
    ("Vivaan Joshi", "1BY22AI008", 8.7, 0, 2026),
    ("Meera Nair", "1BY22AI009", 8.6, 0, 2026),
    ("Pranav Bhat", "1BY22AI010", 8.6, 0, 2026),
    ("Aditi Pai", "1BY22AI011", 8.5, 0, 2026),
    ("Siddharth Shenoy", "1BY22AI012", 8.5, 0, 2026),
    ("Kavya Murthy", "1BY22AI013", 8.4, 0, 2026),
    ("Nikhil Acharya", "1BY22AI014", 8.3, 0, 2026),
    ("Tanvi Menon", "1BY22AI015", 8.3, 0, 2026),
    ("Arjun Reddy", "1BY22AI016", 8.2, 0, 2026),
    ("Shreya Iyengar", "1BY22AI017", 8.1, 0, 2026),
    ("Devansh Verma", "1BY22AI018", 8.1, 0, 2026),
    ("Nandini Krishnan", "1BY22AI019", 8.0, 0, 2026),
    ("Varun Patil", "1BY22AI020", 8.0, 0, 2026),
    ("Riya Kulkarni", "1BY22AI021", 7.9, 0, 2026),
    ("Abhishek Sharma", "1BY22AI022", 7.8, 0, 2026),
    ("Pooja Subramanian", "1BY22AI023", 7.8, 0, 2026),
    ("Harsha Vardhan", "1BY22AI024", 7.7, 0, 2026),
    ("Nisha Agarwal", "1BY22AI025", 7.7, 0, 2026),
    ("Tejas Prasad", "1BY22AI026", 7.6, 0, 2026),
    ("Sahana Ramesh", "1BY22AI027", 7.6, 0, 2026),
    ("Akash Chandra", "1BY22AI028", 7.5, 0, 2026),
    ("Bhavana Mohan", "1BY22AI029", 7.5, 0, 2026),
    ("Chirag Patel", "1BY22AI030", 7.4, 1, 2026),
    ("Deepika Srinivasan", "1BY22AI031", 7.4, 0, 2026),
    ("Gaurav Tiwari", "1BY22AI032", 7.3, 0, 2026),
    ("Harshita Gupta", "1BY22AI033", 7.2, 1, 2026),
    ("Jayant Malhotra", "1BY22AI034", 7.2, 0, 2026),
    ("Keerthana Raj", "1BY22AI035", 7.1, 0, 2026),
    ("Manish Choudhary", "1BY22AI036", 7.0, 1, 2026),
    ("Nivedita Das", "1BY22AI037", 7.0, 0, 2026),
    ("Omkar Jadhav", "1BY22AI038", 6.9, 1, 2026),
    ("Pallavi Venkatesh", "1BY22AI039", 6.8, 0, 2026),
    ("Raghavendra Naik", "1BY22AI040", 6.8, 1, 2026),
    ("Sakshi Bansal", "1BY22AI041", 6.7, 0, 2026),
    ("Tarun Kumar", "1BY22AI042", 6.6, 2, 2026),
    ("Utkarsh Mishra", "1BY22AI043", 6.4, 2, 2026),
    ("Vinayak Nayak", "1BY22AI044", 6.2, 3, 2026),
    # Pre-final year AIML cohort (Batch 2027)
    ("Aishwarya Kulkarni", "1BY23AI001", 9.1, 0, 2027),
    ("Dhruv Kashyap", "1BY23AI002", 8.8, 0, 2027),
    ("Esha Chatterjee", "1BY23AI003", 8.5, 0, 2027),
    ("Farhan Siddiqui", "1BY23AI004", 8.3, 0, 2027),
    ("Gayathri Pillai", "1BY23AI005", 8.1, 0, 2027),
    ("Hrithik Sahu", "1BY23AI006", 7.9, 0, 2027),
    ("Jahnavi Reddy", "1BY23AI007", 7.7, 0, 2027),
    ("Kunal Bhardwaj", "1BY23AI008", 7.5, 1, 2027),
    ("Lavanya Prakash", "1BY23AI009", 7.3, 0, 2027),
    ("Mohit Saxena", "1BY23AI010", 7.1, 1, 2027),
    ("Neha Kulkarni", "1BY23AI011", 6.8, 1, 2027),
    ("Parthiv Ghosh", "1BY23AI012", 6.5, 2, 2027),
]

STUDENTS = [
    {
        "name": name,
        "enrollment_no": usn,
        "department": AIML_DEPT,
        "cgpa": cgpa,
        "backlogs": backlogs,
        "graduation_year": grad_year,
        "skills": _SKILL_TRACKS[idx % len(_SKILL_TRACKS)],
        "bio": _BIOS[idx % len(_BIOS)],
    }
    for idx, (name, usn, cgpa, backlogs, grad_year) in enumerate(_STUDENT_SPECS)
]

COMPANIES = [
    {
        "name": "MacroHard",
        "industry": "Enterprise Software & AI",
        "description": (
            "MacroHard builds enterprise cloud infrastructure, developer copilots, and large-scale "
            "applied AI platforms. Our Bengaluru R&D hub partners closely with BMSIT AIML talent."
        ),
        "website": "https://macrohard.example.com",
        "location": "Bengaluru, Karnataka",
        "contact_name": "Siddharth Rao",
        "contact_email": "talent@macrohard.com",
        "contact_phone": "+91 80 4412 9000",
        "recruitment_status": "Actively Hiring",
    },
    {
        "name": "Zintel",
        "industry": "Semiconductors & AI Hardware",
        "description": (
            "Zintel designs neural processing units (NPUs), edge-inference accelerators, and ML compiler "
            "toolchains powering autonomous devices and data-centre inference workloads."
        ),
        "website": "https://zintel.example.com",
        "location": "Bengaluru, Karnataka",
        "contact_name": "Meenakshi Sundaram",
        "contact_email": "campus@zintel.com",
        "contact_phone": "+91 80 4718 3300",
        "recruitment_status": "Actively Hiring",
    },
    {
        "name": "Yadav Infotech",
        "industry": "IT Services & AI Consulting",
        "description": (
            "Yadav Infotech is a high-growth Bengaluru technology consultancy delivering production ML "
            "pipelines, enterprise analytics portals, and full-stack digital transformation for global clients."
        ),
        "website": "https://yadavinfotech.example.in",
        "location": "Bengaluru, Karnataka",
        "contact_name": "Rajesh Yadav",
        "contact_email": "hr@yadavinfotech.in",
        "contact_phone": "+91 80 2856 4410",
        "recruitment_status": "Actively Hiring",
    },
    {
        "name": "New Udupi Group Of Hotels",
        "industry": "Hospitality & Smart Operations",
        "description": (
            "New Udupi Group Of Hotels is a premier South Indian hospitality brand modernising "
            "multi-property demand forecasting, smart kitchen inventory, guest personalisation, and "
            "dynamic revenue management using applied data science."
        ),
        "website": "https://newudupihotels.example.in",
        "location": "Bengaluru, Karnataka",
        "contact_name": "Prashanth Bhat",
        "contact_email": "careers@newudupihotels.in",
        "contact_phone": "+91 80 2334 7720",
        "recruitment_status": "Actively Hiring",
    },
]

JOBS = [
    {
        "company": "MacroHard",
        "title": "Applied AI Engineer",
        "description": (
            "Build and evaluate production LLM workflows, retrieval pipelines, and intelligent developer "
            "assistants for MacroHard Cloud. Own model evaluation harnesses end to end."
        ),
        "responsibilities": [
            "Design low-latency retrieval and fine-tuning pipelines in PyTorch",
            "Build automated offline and online evaluation benchmarks",
            "Collaborate with platform engineers to ship reliable AI services",
        ],
        "job_type": "Full-time",
        "work_mode": "Hybrid",
        "location": "Bengaluru",
        "package_lpa": 24.0,
        "openings": 6,
        "deadline_days": 22,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 8.5,
            "max_backlogs": 0,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": 2026,
            "requires_resume": True,
            "additional_requirements": "Strong PyTorch/Python depth and at least one deployed AI project.",
        },
    },
    {
        "company": "MacroHard",
        "title": "Software Development Engineer (ML Systems)",
        "description": (
            "Engineer distributed training telemetry, feature stores, and inference orchestration services "
            "serving millions of daily enterprise requests."
        ),
        "responsibilities": [
            "Ship high-throughput Python and Go microservices",
            "Optimise model serving latency and GPU utilisation",
            "Maintain automated CI/CD and observability dashboards",
        ],
        "job_type": "Full-time",
        "work_mode": "On-campus",
        "location": "Bengaluru",
        "package_lpa": 18.5,
        "openings": 8,
        "deadline_days": 26,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 8.0,
            "max_backlogs": 0,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": 2026,
            "requires_resume": True,
            "additional_requirements": "Solid DSA, operating systems, and REST/distributed systems fundamentals.",
        },
    },
    {
        "company": "MacroHard",
        "title": "AI Research Intern",
        "description": (
            "Six-month research engineering internship on MacroHard's multimodal reasoning team with "
            "pre-placement offer (PPO) conversion for top performers."
        ),
        "responsibilities": [
            "Implement and benchmark experimental model architectures",
            "Run ablations and publish internal technical reports",
        ],
        "job_type": "Internship",
        "work_mode": "Hybrid",
        "location": "Bengaluru",
        "package_lpa": 8.4,
        "openings": 5,
        "deadline_days": 18,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 8.0,
            "max_backlogs": 0,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": 2027,
            "requires_resume": True,
            "additional_requirements": "Open to BMSIT AIML 2027 batch with strong ML foundations.",
        },
    },
    {
        "company": "MacroHard",
        "title": "Cloud Copilot Summer Intern",
        "description": "Early-season summer internship cohort for enterprise copilot prompt evaluation.",
        "responsibilities": [
            "Curate evaluation datasets and guardrails",
            "Automate latency and accuracy regressions",
        ],
        "job_type": "Internship",
        "work_mode": "Hybrid",
        "location": "Bengaluru",
        "package_lpa": 7.5,
        "openings": 3,
        "deadline_days": -12,
        "status": "Closed",
        "eligibility": {
            "min_cgpa": 8.2,
            "max_backlogs": 0,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": 2026,
            "requires_resume": True,
            "additional_requirements": "Early-bird drive (applications closed).",
        },
    },
    {
        "company": "Zintel",
        "title": "Edge AI & Compiler Engineer",
        "description": (
            "Optimise neural network graphs, INT8/FP8 quantization, and operator kernels for Zintel's "
            "flagship edge AI silicon and ONNX runtime stack."
        ),
        "responsibilities": [
            "Profile and quantize vision and transformer models for Zintel NPUs",
            "Develop C++ and Python graph optimisation passes",
            "Benchmark throughput and power envelopes on silicon boards",
        ],
        "job_type": "Full-time",
        "work_mode": "On-campus",
        "location": "Bengaluru",
        "package_lpa": 20.0,
        "openings": 5,
        "deadline_days": 20,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 8.0,
            "max_backlogs": 0,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": 2026,
            "requires_resume": True,
            "additional_requirements": "Comfortable with C++, Python, and ONNX/PyTorch internals.",
        },
    },
    {
        "company": "Zintel",
        "title": "ML Validation & Inference Engineer",
        "description": (
            "Validate neural accelerator firmware and inference accuracy across computer vision and "
            "speech workloads before silicon tape-out and customer SDK releases."
        ),
        "responsibilities": [
            "Build automated model accuracy and performance validation suites",
            "Debug numerical divergence across quantized layers",
        ],
        "job_type": "Full-time",
        "work_mode": "Hybrid",
        "location": "Bengaluru",
        "package_lpa": 14.5,
        "openings": 6,
        "deadline_days": 25,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 7.5,
            "max_backlogs": 0,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": 2026,
            "requires_resume": True,
            "additional_requirements": "Linux scripting and deep learning debugging skills.",
        },
    },
    {
        "company": "Zintel",
        "title": "Silicon AI Intern",
        "description": (
            "Hands-on internship benchmarking transformer and CNN inference pipelines on Zintel "
            "development kits at our Bengaluru hardware lab."
        ),
        "responsibilities": [
            "Port open-source vision models to Zintel SDK",
            "Document latency profiles and accuracy trade-offs",
        ],
        "job_type": "Internship",
        "work_mode": "On-campus",
        "location": "Bengaluru",
        "package_lpa": 7.2,
        "openings": 4,
        "deadline_days": 16,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 7.5,
            "max_backlogs": 1,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": 2027,
            "requires_resume": True,
            "additional_requirements": "Available on-site in Bengaluru for 6 months.",
        },
    },
    {
        "company": "Yadav Infotech",
        "title": "Associate ML Engineer",
        "description": (
            "Deliver end-to-end supervised learning, document OCR, and predictive maintenance solutions "
            "for enterprise clients across fintech, retail, and manufacturing."
        ),
        "responsibilities": [
            "Clean datasets, engineer features, and train Scikit-learn/PyTorch models",
            "Package ML models behind FastAPI microservices",
            "Present sprint demos directly to client engineering leads",
        ],
        "job_type": "Full-time",
        "work_mode": "On-campus",
        "location": "Bengaluru",
        "package_lpa": 9.5,
        "openings": 14,
        "deadline_days": 30,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 7.0,
            "max_backlogs": 1,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": 2026,
            "requires_resume": True,
            "additional_requirements": "Strong Python, SQL, and practical project delivery skills.",
        },
    },
    {
        "company": "Yadav Infotech",
        "title": "Junior Full-Stack & Data Developer",
        "description": (
            "Build modern React dashboards, Flask/FastAPI backends, and automated ETL pipelines "
            "supporting Yadav Infotech's enterprise analytics practice."
        ),
        "responsibilities": [
            "Develop responsive React interfaces and REST APIs",
            "Write SQL reporting queries and automated test suites",
        ],
        "job_type": "Full-time",
        "work_mode": "Hybrid",
        "location": "Bengaluru",
        "package_lpa": 7.5,
        "openings": 12,
        "deadline_days": 34,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 6.5,
            "max_backlogs": 2,
            "allowed_branches": [AIML_DEPT],
            "graduation_year": None,
            "requires_resume": False,
            "additional_requirements": "Eager to learn full-stack engineering and cloud deployment.",
        },
    },
    {
        "company": "New Udupi Group Of Hotels",
        "title": "Hospitality Data & Revenue Analyst",
        "description": (
            "Apply time-series forecasting and customer analytics across New Udupi Group Of Hotels' "
            "properties to optimise room occupancy, dining demand, and procurement waste."
        ),
        "responsibilities": [
            "Build seasonal occupancy and banquet demand forecasting models",
            "Create executive Power BI dashboards for property general managers",
            "Analyse guest feedback sentiment using NLP pipelines",
        ],
        "job_type": "Full-time",
        "work_mode": "On-campus",
        "location": "Bengaluru",
        "package_lpa": 8.0,
        "openings": 8,
        "deadline_days": 28,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 6.5,
            "max_backlogs": 1,
            "allowed_branches": [],
            "graduation_year": 2026,
            "requires_resume": True,
            "additional_requirements": "Strong SQL, Python/Excel analysis, and clear stakeholder communication.",
        },
    },
    {
        "company": "New Udupi Group Of Hotels",
        "title": "Smart Operations & Demand Forecasting Intern",
        "description": (
            "Work with our Bengaluru central operations analytics team on kitchen inventory prediction, "
            "peak-hour staffing models, and digital loyalty personalisation."
        ),
        "responsibilities": [
            "Prototype daily ingredient demand models in Python",
            "Track forecast accuracy across 12 flagship hotel outlets",
        ],
        "job_type": "Internship",
        "work_mode": "Hybrid",
        "location": "Bengaluru",
        "package_lpa": 5.4,
        "openings": 6,
        "deadline_days": 32,
        "status": "Open",
        "eligibility": {
            "min_cgpa": 6.0,
            "max_backlogs": 2,
            "allowed_branches": [],
            "graduation_year": 2027,
            "requires_resume": False,
            "additional_requirements": "Curious about applying ML to real-world hospitality operations.",
        },
    },
]


def _build_applications_and_placements():
    """Construct deterministic, eligibility-compliant applications and offers.

    Every application respects the target job's CGPA, backlog, branch, and
    graduation-year rules so the seeded database stays 100% consistent with
    the eligibility engine.
    """
    student_by_usn = {s["enrollment_no"]: s for s in STUDENTS}
    job_by_key = {(j["company"], j["title"]): j for j in JOBS}

    def is_eligible(usn: str, company: str, title: str) -> bool:
        s = student_by_usn[usn]
        r = job_by_key[(company, title)]["eligibility"]
        if s["cgpa"] < r["min_cgpa"]:
            return False
        if s["backlogs"] > r["max_backlogs"]:
            return False
        if r["allowed_branches"] and s["department"] not in r["allowed_branches"]:
            return False
        if r["graduation_year"] and s["graduation_year"] != r["graduation_year"]:
            return False
        return True

    applications = []
    placements = []
    seen = set()

    def add_app(usn, company, title, status, days_ago, note=None, offer_note=None):
        key = (usn, company, title)
        if key in seen or not is_eligible(usn, company, title):
            return
        seen.add(key)
        applications.append((usn, company, title, status, days_ago, note))
        if status == "Selected":
            placements.append(
                (
                    usn,
                    company,
                    title,
                    max(1, days_ago - 4),
                    offer_note or f"Accepted {title} offer from {company}.",
                )
            )

    # --- Placed students across all 4 companies (35 total offers) ---

    # 1. MacroHard — Applied AI Engineer (₹24.0 LPA): 5 hires (CGPA >= 8.5, 0 backlogs)
    for i, usn in enumerate(["1BY22AI001", "1BY22AI002", "1BY22AI005", "1BY22AI006", "1BY22AI008"]):
        add_app(
            usn,
            "MacroHard",
            "Applied AI Engineer",
            "Selected",
            86 - i * 11,
            "Outstanding LLM system design and PyTorch coding round.",
            "Signed full-time Applied AI Engineer offer with MacroHard Bengaluru.",
        )

    # 2. MacroHard — SDE ML Systems (₹18.5 LPA): 5 hires (CGPA >= 8.0, 0 backlogs)
    for i, usn in enumerate(["1BY22AI004", "1BY22AI010", "1BY22AI011", "1BY22AI014", "1BY22AI017"]):
        add_app(
            usn,
            "MacroHard",
            "Software Development Engineer (ML Systems)",
            "Selected",
            78 - i * 10,
            "Strong distributed ML systems architecture and clean implementation.",
            "Accepted SDE (ML Systems) offer at MacroHard.",
        )

    # 3. MacroHard — AI Research Intern (2027 batch, ₹8.4 LPA): 3 hires
    for i, usn in enumerate(["1BY23AI001", "1BY23AI002", "1BY23AI003"]):
        add_app(
            usn,
            "MacroHard",
            "AI Research Intern",
            "Selected",
            52 - i * 12,
            "Impressive multimodal research benchmark walkthrough.",
            "Confirmed 6-month AI Research Internship with PPO track.",
        )

    # 4. Zintel — Edge AI & Compiler Engineer (₹20.0 LPA): 4 hires (CGPA >= 8.0)
    for i, usn in enumerate(["1BY22AI003", "1BY22AI007", "1BY22AI009", "1BY22AI012"]):
        add_app(
            usn,
            "Zintel",
            "Edge AI & Compiler Engineer",
            "Selected",
            82 - i * 13,
            "Deep grasp of INT8 quantization and C++ runtime optimisation.",
            "Accepted Edge AI & Compiler Engineer offer at Zintel Bengaluru.",
        )

    # 5. Zintel — ML Validation & Inference Engineer (₹14.5 LPA): 4 hires (CGPA >= 7.5)
    for i, usn in enumerate(["1BY22AI013", "1BY22AI016", "1BY22AI021", "1BY22AI024"]):
        add_app(
            usn,
            "Zintel",
            "ML Validation & Inference Engineer",
            "Selected",
            70 - i * 11,
            "Methodical validation methodology and crisp numerical debugging.",
            "Signed ML Validation Engineer offer with Zintel.",
        )

    # 6. Zintel — Silicon AI Intern (2027 batch, ₹7.2 LPA): 2 hires
    for i, usn in enumerate(["1BY23AI004", "1BY23AI005"]):
        add_app(
            usn,
            "Zintel",
            "Silicon AI Intern",
            "Selected",
            44 - i * 14,
            "Strong ONNX model porting and hardware profiling aptitude.",
            "Confirmed Silicon AI Internship at Zintel Bengaluru Lab.",
        )

    # 7. Yadav Infotech — Associate ML Engineer (₹9.5 LPA): 5 hires (CGPA >= 7.0, <=1 backlog)
    for i, usn in enumerate(["1BY22AI018", "1BY22AI020", "1BY22AI023", "1BY22AI026", "1BY22AI030"]):
        add_app(
            usn,
            "Yadav Infotech",
            "Associate ML Engineer",
            "Selected",
            66 - i * 10,
            "Practical end-to-end FastAPI + Scikit-learn portfolio impressed the panel.",
            "Accepted Associate ML Engineer offer at Yadav Infotech.",
        )

    # 8. Yadav Infotech — Junior Full-Stack & Data Developer (₹7.5 LPA): 3 hires
    for i, usn in enumerate(["1BY22AI032", "1BY22AI034", "1BY22AI036"]):
        add_app(
            usn,
            "Yadav Infotech",
            "Junior Full-Stack & Data Developer",
            "Selected",
            56 - i * 12,
            "Clean React/SQL live coding and strong communication.",
            "Joined Yadav Infotech Enterprise Analytics team.",
        )

    # 9. New Udupi Group Of Hotels — Hospitality Data & Revenue Analyst (₹8.0 LPA): 4 hires
    for i, usn in enumerate(["1BY22AI022", "1BY22AI027", "1BY22AI031", "1BY22AI035"]):
        add_app(
            usn,
            "New Udupi Group Of Hotels",
            "Hospitality Data & Revenue Analyst",
            "Selected",
            62 - i * 11,
            "Excellent occupancy forecasting case study and Power BI storytelling.",
            "Accepted Hospitality Data & Revenue Analyst role at New Udupi Group Of Hotels.",
        )

    # 10. New Udupi Group Of Hotels — Smart Operations Intern (2027 batch, ₹5.4 LPA): 2 hires
    for i, usn in enumerate(["1BY23AI006", "1BY23AI008"]):
        add_app(
            usn,
            "New Udupi Group Of Hotels",
            "Smart Operations & Demand Forecasting Intern",
            "Selected",
            36 - i * 10,
            "Insightful kitchen inventory waste-reduction model proposal.",
            "Confirmed Smart Operations Internship with New Udupi Group Of Hotels.",
        )

    # --- Active pipeline & historical applications across all 56 students ---
    active_pipeline = [
        # Interviews (16)
        ("1BY22AI001", "Zintel", "Edge AI & Compiler Engineer", "Interview", 14, "Final architecture panel scheduled."),
        ("1BY22AI002", "Zintel", "Edge AI & Compiler Engineer", "Interview", 12, "Technical panel with NPU compiler lead."),
        ("1BY22AI003", "MacroHard", "Applied AI Engineer", "Interview", 16, "Deep-dive LLM round scheduled."),
        ("1BY22AI015", "MacroHard", "Software Development Engineer (ML Systems)", "Interview", 11, "System design round cleared; hiring manager round next."),
        ("1BY22AI019", "MacroHard", "Software Development Engineer (ML Systems)", "Interview", 10, "Strong DSA assessment; scheduled for panel."),
        ("1BY22AI015", "Zintel", "Edge AI & Compiler Engineer", "Interview", 15, "C++ kernel profiling interview scheduled."),
        ("1BY22AI025", "Zintel", "ML Validation & Inference Engineer", "Interview", 9, "Shortlisted for technical panel."),
        ("1BY22AI028", "Zintel", "ML Validation & Inference Engineer", "Interview", 13, "Hands-on debugging round scheduled."),
        ("1BY22AI029", "Yadav Infotech", "Associate ML Engineer", "Interview", 8, "Final technical + HR round scheduled."),
        ("1BY22AI033", "Yadav Infotech", "Associate ML Engineer", "Interview", 7, "Client project walkthrough scheduled."),
        ("1BY22AI037", "Yadav Infotech", "Associate ML Engineer", "Interview", 11, "Strong SQL and ML fundamentals."),
        ("1BY22AI038", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Interview", 9, "Business case interview with operations head."),
        ("1BY22AI039", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Interview", 10, "Forecasting case review scheduled."),
        ("1BY23AI004", "MacroHard", "AI Research Intern", "Interview", 8, "Paper discussion round with research lead."),
        ("1BY23AI007", "Zintel", "Silicon AI Intern", "Interview", 6, "Lab assessment scheduled."),
        ("1BY23AI009", "New Udupi Group Of Hotels", "Smart Operations & Demand Forecasting Intern", "Interview", 7, "Analytics interview scheduled."),
        # Shortlisted (14)
        ("1BY22AI007", "MacroHard", "Applied AI Engineer", "Shortlisted", 9, "Shortlisted after online AI coding test."),
        ("1BY22AI009", "MacroHard", "Applied AI Engineer", "Shortlisted", 11, "Top 10% score on MacroHard ML challenge."),
        ("1BY22AI012", "MacroHard", "Applied AI Engineer", "Shortlisted", 8, "Shortlisted for technical rounds."),
        ("1BY22AI016", "MacroHard", "Software Development Engineer (ML Systems)", "Shortlisted", 10, "Cleared online assessment."),
        ("1BY22AI019", "Zintel", "Edge AI & Compiler Engineer", "Shortlisted", 12, "Resume and capstone shortlisted."),
        ("1BY22AI022", "Zintel", "ML Validation & Inference Engineer", "Shortlisted", 6, "Shortlisted for technical screen."),
        ("1BY22AI026", "Zintel", "ML Validation & Inference Engineer", "Shortlisted", 9, "Passed aptitude + Python screen."),
        ("1BY22AI028", "Yadav Infotech", "Associate ML Engineer", "Shortlisted", 5, "Shortlisted for coding evaluation."),
        ("1BY22AI031", "Yadav Infotech", "Associate ML Engineer", "Shortlisted", 8, "Strong ML capstone project."),
        ("1BY22AI040", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Shortlisted", 6, "Shortlisted for case round."),
        ("1BY22AI041", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Shortlisted", 7, "Shortlisted after SQL screen."),
        ("1BY23AI005", "MacroHard", "AI Research Intern", "Shortlisted", 5, "Shortlisted for researcher screen."),
        ("1BY23AI006", "Zintel", "Silicon AI Intern", "Shortlisted", 6, "Cleared embedded Python screening."),
        ("1BY23AI010", "New Udupi Group Of Hotels", "Smart Operations & Demand Forecasting Intern", "Shortlisted", 4, "Shortlisted for manager review."),
        # Under Review (16)
        ("1BY22AI004", "MacroHard", "Applied AI Engineer", "Under Review", 7, None),
        ("1BY22AI010", "MacroHard", "Applied AI Engineer", "Under Review", 6, None),
        ("1BY22AI013", "MacroHard", "Software Development Engineer (ML Systems)", "Under Review", 8, None),
        ("1BY22AI018", "MacroHard", "Software Development Engineer (ML Systems)", "Under Review", 5, None),
        ("1BY22AI020", "Zintel", "Edge AI & Compiler Engineer", "Under Review", 7, None),
        ("1BY22AI023", "Zintel", "ML Validation & Inference Engineer", "Under Review", 4, None),
        ("1BY22AI027", "Zintel", "ML Validation & Inference Engineer", "Under Review", 6, None),
        ("1BY22AI029", "Zintel", "ML Validation & Inference Engineer", "Under Review", 5, None),
        ("1BY22AI035", "Yadav Infotech", "Associate ML Engineer", "Under Review", 4, None),
        ("1BY22AI038", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Under Review", 6, None),
        ("1BY22AI039", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Under Review", 5, None),
        ("1BY22AI042", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Under Review", 8, None),
        ("1BY22AI025", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Under Review", 5, None),
        ("1BY23AI008", "Zintel", "Silicon AI Intern", "Under Review", 4, None),
        ("1BY23AI011", "New Udupi Group Of Hotels", "Smart Operations & Demand Forecasting Intern", "Under Review", 5, None),
        ("1BY23AI012", "New Udupi Group Of Hotels", "Smart Operations & Demand Forecasting Intern", "Under Review", 3, None),
        # Applied (22)
        ("1BY22AI011", "MacroHard", "Applied AI Engineer", "Applied", 3, None),
        ("1BY22AI014", "Zintel", "Edge AI & Compiler Engineer", "Applied", 4, None),
        ("1BY22AI017", "Zintel", "Edge AI & Compiler Engineer", "Applied", 2, None),
        ("1BY22AI018", "Zintel", "Edge AI & Compiler Engineer", "Applied", 3, None),
        ("1BY22AI021", "Yadav Infotech", "Associate ML Engineer", "Applied", 4, None),
        ("1BY22AI024", "Yadav Infotech", "Associate ML Engineer", "Applied", 2, None),
        ("1BY22AI025", "Yadav Infotech", "Associate ML Engineer", "Applied", 3, None),
        ("1BY22AI027", "Yadav Infotech", "Associate ML Engineer", "Applied", 1, None),
        ("1BY22AI033", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Applied", 3, None),
        ("1BY22AI037", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Applied", 2, None),
        ("1BY22AI040", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Applied", 4, None),
        ("1BY22AI041", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Applied", 2, None),
        ("1BY22AI028", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Applied", 3, None),
        ("1BY22AI029", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Applied", 2, None),
        ("1BY22AI032", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Applied", 4, None),
        ("1BY22AI034", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Applied", 1, None),
        ("1BY22AI036", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Applied", 3, None),
        ("1BY22AI037", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Applied", 2, None),
        ("1BY23AI007", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Applied", 2, None),
        ("1BY23AI009", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Applied", 3, None),
        ("1BY23AI010", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Applied", 1, None),
        ("1BY23AI011", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Applied", 2, None),
        # Rejected (12)
        ("1BY22AI006", "Zintel", "Edge AI & Compiler Engineer", "Rejected", 48, "Strong ML skills; limited low-level C++ exposure."),
        ("1BY22AI008", "Zintel", "Edge AI & Compiler Engineer", "Rejected", 45, "Did not clear compiler optimisation round."),
        ("1BY22AI012", "MacroHard", "Cloud Copilot Summer Intern", "Rejected", 62, "Position filled before final panel."),
        ("1BY22AI014", "MacroHard", "Cloud Copilot Summer Intern", "Rejected", 60, "Strong profile; cohort capacity reached."),
        ("1BY22AI021", "MacroHard", "Software Development Engineer (ML Systems)", "Rejected", 40, "Needs deeper systems design preparation."),
        ("1BY22AI024", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Rejected", 38, "Focused more on research than web stack."),
        ("1BY22AI030", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Rejected", 34, "Analytics case presentation lacked SQL depth."),
        ("1BY22AI033", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Rejected", 31, "Strong effort; selected higher-ranked cohort."),
        ("1BY22AI036", "Yadav Infotech", "Associate ML Engineer", "Rejected", 29, "Recommended for Junior Full-Stack role instead."),
        ("1BY22AI042", "New Udupi Group Of Hotels", "Hospitality Data & Revenue Analyst", "Rejected", 26, "Needs stronger statistics foundation."),
        ("1BY23AI003", "Zintel", "Silicon AI Intern", "Rejected", 28, "Strong AI background; preferred hardware track."),
        ("1BY23AI012", "Yadav Infotech", "Junior Full-Stack & Data Developer", "Rejected", 22, "Encourage re-applying after building full-stack projects."),
    ]

    for item in active_pipeline:
        add_app(*item)

    return applications, placements


APPLICATIONS, PLACEMENTS = _build_applications_and_placements()


def _has_legacy_dataset() -> bool:
    """Detect whether the database still holds the pre-BMSIT legacy demo dataset."""
    return (
        Company.query.filter_by(name="Technova Systems").first() is not None
        and Company.query.filter_by(name="MacroHard").first() is None
    )


def ensure_bmsit_dataset() -> str | None:
    """Ensure a fresh or legacy teammate database is populated with BMSIT AIML data.

    - Creates tables and seeds if the database is empty.
    - Automatically rebuilds if the old pre-BMSIT (Technova Systems) seed is detected.
    - Leaves existing BMSIT AIML data (and any user additions) untouched.
    """
    from sqlalchemy import inspect

    inspector = inspect(db.engine)
    if not inspector.has_table("users"):
        db.create_all()
        return seed_data(reset=False)

    if User.query.count() == 0:
        return seed_data(reset=False)

    if _has_legacy_dataset():
        return seed_data(reset=True)

    return None


def seed_data(reset: bool = False) -> str:
    """Seed the database with BMSIT AIML data. Returns a human-readable summary."""
    if not reset and _has_legacy_dataset():
        reset = True

    if reset:
        db.drop_all()
        db.create_all()

    if User.query.filter_by(email="admin@campushire.edu").first() and not reset:
        return "Database already contains BMSIT AIML demo data. Use `flask seed-reset` to rebuild it."

    created = {"students": 0, "companies": 0, "jobs": 0, "applications": 0, "placements": 0}

    # -- admin ------------------------------------------------------------
    admin = User.query.filter_by(email="admin@campushire.edu").first()
    if admin is None:
        admin = User(
            email="admin@campushire.edu",
            role="admin",
            full_name="Dr. Priya Raman",
            phone="+91 80 2856 1576",
        )
        admin.set_password(ADMIN_PASSWORD)
        db.session.add(admin)
        db.session.flush()

    # -- students (56 BMSIT AIML students) --------------------------------
    students = {}
    from flask import current_app

    upload_dir = Path(current_app.config["UPLOAD_FOLDER"])
    upload_dir.mkdir(parents=True, exist_ok=True)

    for index, spec in enumerate(STUDENTS):
        email = f"{_split_name(spec['name'])}@bmsit.in"
        user = User.query.filter_by(email=email).first()
        if user is None:
            user = User(
                email=email,
                role="student",
                full_name=spec["name"],
                phone=f"+91 9{800000000 + index * 137:09d}"[:16],
                is_active=True,
            )
            user.set_password(STUDENT_PASSWORD)
            db.session.add(user)
            db.session.flush()
        student = user.student
        if student is None:
            student = Student(
                user_id=user.id,
                enrollment_no=spec["enrollment_no"],
                department=spec["department"],
                cgpa=spec["cgpa"],
                backlogs=spec["backlogs"],
                graduation_year=spec["graduation_year"],
                skills=spec["skills"],
                bio=spec["bio"],
                linkedin_url=f"https://linkedin.com/in/{_split_name(spec['name'])}-bmsit",
            )
            db.session.add(student)
            db.session.flush()
            created["students"] += 1

        if not student.resume_path:
            pdf_path = upload_dir / f"seed-{spec['enrollment_no'].lower()}.pdf"
            if not pdf_path.exists():
                pdf_path.write_bytes(
                    _resume_pdf(
                        spec["name"],
                        spec["enrollment_no"],
                        spec["department"],
                        spec["graduation_year"],
                    )
                )
            student.resume_filename = f"{spec['name'].replace(' ', '_')}_BMSIT_Resume.pdf"
            student.resume_path = str(pdf_path)
            student.resume_uploaded_at = utcnow() - timedelta(days=max(1, 60 - index))
        students[spec["enrollment_no"]] = student

    # -- companies (MacroHard, Zintel, Yadav Infotech, New Udupi Group Of Hotels) --
    companies = {}
    for spec in COMPANIES:
        email = spec["contact_email"]
        user = User.query.filter_by(email=email).first()
        company = user.company if user else None
        if user is None:
            user = User(
                email=email,
                role="company",
                full_name=spec["contact_name"],
                phone=spec["contact_phone"],
                is_active=True,
            )
            user.set_password(COMPANY_PASSWORD)
            db.session.add(user)
            db.session.flush()
        if company is None:
            company = Company(
                user_id=user.id,
                name=spec["name"],
                industry=spec["industry"],
                description=spec["description"],
                website=spec["website"],
                location=spec["location"],
                contact_name=spec["contact_name"],
                contact_email=spec["contact_email"],
                contact_phone=spec["contact_phone"],
                recruitment_status=spec["recruitment_status"],
            )
            db.session.add(company)
            db.session.flush()
            created["companies"] += 1
        companies[spec["name"]] = company

    # -- jobs -------------------------------------------------------------
    jobs = {}
    now = utcnow()
    for spec in JOBS:
        company = companies[spec["company"]]
        existing = JobOpportunity.query.filter_by(
            company_id=company.id, title=spec["title"]
        ).first()
        if existing:
            jobs[(spec["company"], spec["title"])] = existing
            continue
        job = JobOpportunity(
            company_id=company.id,
            title=spec["title"],
            description=spec["description"],
            responsibilities=spec["responsibilities"],
            job_type=spec["job_type"],
            work_mode=spec["work_mode"],
            location=spec["location"],
            package_lpa=spec["package_lpa"],
            openings=spec["openings"],
            deadline=now + timedelta(days=spec["deadline_days"]),
            status=spec["status"],
            created_by=admin.id,
            created_at=now - timedelta(days=45),
        )
        rules = spec["eligibility"]
        job.eligibility = EligibilityCriteria(
            min_cgpa=rules["min_cgpa"],
            max_backlogs=rules["max_backlogs"],
            allowed_branches=rules["allowed_branches"],
            graduation_year=rules["graduation_year"],
            requires_resume=rules["requires_resume"],
            additional_requirements=rules["additional_requirements"],
        )
        db.session.add(job)
        db.session.flush()
        jobs[(spec["company"], spec["title"])] = job
        created["jobs"] += 1

    # -- applications -----------------------------------------------------
    for enrollment, company_name, title, status, days_ago, note in APPLICATIONS:
        student = students[enrollment]
        job = jobs[(company_name, title)]
        existing = Application.query.filter_by(job_id=job.id, student_id=student.id).first()
        if existing:
            continue
        applied_at = now - timedelta(days=days_ago)
        application = Application(
            job_id=job.id,
            student_id=student.id,
            status=status,
            applied_at=applied_at,
            status_updated_at=applied_at + timedelta(days=min(5, days_ago // 3)),
            cover_note=(
                f"I am a BMSIT {student.department} student ({student.enrollment_no}) excited "
                f"about the {title} role at {company_name}."
            ),
            recruiter_note=note,
        )
        db.session.add(application)
        db.session.flush()
        created["applications"] += 1

    # -- placements -------------------------------------------------------
    for enrollment, company_name, title, days_ago, notes in PLACEMENTS:
        student = students[enrollment]
        job = jobs[(company_name, title)]
        existing = PlacementResult.query.filter_by(
            student_id=student.id, job_id=job.id
        ).first()
        if existing:
            continue
        db.session.add(
            PlacementResult(
                student_id=student.id,
                company_id=job.company_id,
                job_id=job.id,
                role_title=job.title,
                package_lpa=job.package_lpa,
                location=job.location,
                offer_date=(now - timedelta(days=days_ago)).date(),
                is_published=True,
                notes=notes,
            )
        )
        created["placements"] += 1

    db.session.commit()

    return (
        f"CampusHire BMSIT AIML data ready ({COLLEGE_NAME}).\n"
        f"  Students: {Student.query.count()} (new: {created['students']})\n"
        f"  Companies: {Company.query.count()} (new: {created['companies']})\n"
        f"  Jobs: {JobOpportunity.query.count()} (new: {created['jobs']})\n"
        f"  Applications: {Application.query.count()} (new: {created['applications']})\n"
        f"  Placements: {PlacementResult.query.count()} (new: {created['placements']})\n"
        "\nDemo accounts:\n"
        f"  Admin    admin@campushire.edu / {ADMIN_PASSWORD}\n"
        f"  Student  aarav.kulkarni@bmsit.in / {STUDENT_PASSWORD}\n"
        f"  Company  talent@macrohard.com / {COMPANY_PASSWORD}\n"
        f"  Company  campus@zintel.com / {COMPANY_PASSWORD}\n"
        f"  Company  hr@yadavinfotech.in / {COMPANY_PASSWORD}\n"
        f"  Company  careers@newudupihotels.in / {COMPANY_PASSWORD}\n"
    )
