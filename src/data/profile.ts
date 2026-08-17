// Single source of truth for portfolio content, mirrored from resume_master_bank.yaml.
// Keep this file honest — nothing here should say anything the CV/cover letters wouldn't.

export const profile = {
  name: "Muhammad Tayyab Mehboob",
  title: "Software & Audio Engineer | Business Analytics",
  location: "Ilmenau, Germany",
  email: "febialdo@gmail.com",
  linkedin: "https://www.linkedin.com/in/muhammad-tayyab-mehboob-b65473128/",
  tagline:
    "B.Sc. Computer Science and M.Sc. Media Technology graduate working across full-stack software engineering and business analytics, forecasting, dashboards, and data-driven decision tools alongside spatial audio and VR research, with agentic AI tools like Claude Code as a genuine daily part of how I build all of it.",
  bio: [
    "I'm a B.Sc. Computer Science graduate with an M.Sc. in Media Technology from TU Ilmenau, currently based in Ilmenau, Germany and open to relocating anywhere in the country.",
    "My background spans full stack web development, spatial audio and VR research, and hands-on sensor quality assurance work. Agentic AI development (Claude Code) is a daily part of how I build things, not an occasional experiment.",
    "Three of the projects below are live demos I built myself: Ledgerline is a CRM/ERP/BI tool showing the business analytics and inventory forecasting work I did professionally at Supreme Pharma; the ATS Score Checker grew out of my own frustration navigating the German junior job market's systems; and Spatial Lab is a full interactive web app built around the core idea behind my Master's thesis.",
  ],
  languages: [
    { name: "English", level: "Full Professional Proficiency (C1)" },
    { name: "German", level: "Intermediate, used daily at work" },
    { name: "Urdu", level: "Native" },
  ],
  skills: [
    {
      category: "AI & Agentic Tooling",
      items: [
        "Agentic AI assisted development (Claude Code), daily workflow",
        "Generative AI API integration",
        "Prompt engineering",
      ],
    },
    {
      category: "Programming Languages",
      items: ["Python", "TypeScript", "JavaScript", "C#", "C++", "SQL", "R"],
    },
    {
      category: "Full Stack & Cloud",
      items: ["React", "REST APIs", "Firebase", "Firestore (NoSQL)", "Docker (learning)", "Kubernetes (learning)"],
    },
    {
      category: "XR & Audio",
      items: ["Unity", "Meta XR Acoustics SDK", "Binaural Audio", "HRTF", "Geometric Acoustics"],
    },
    {
      category: "Tools & Practices",
      items: ["Git / GitHub / GitLab", "GitLab CI/CD", "Software Architecture", "Experimental Design", "Quantitative Research (R)"],
    },
  ],
  education: [
    {
      degree: "M.Sc. Media Technology",
      school: "TU Ilmenau, Germany",
      dates: "March 2021 – April 2026",
      detail: "Thesis on spatial audio and 3D orientation, graded 1.3 (German scale), completed in 6 months.",
    },
    {
      degree: "B.Sc. Computer Science",
      school: "Forman Christian College, Lahore, Pakistan",
      dates: "September 2014 – September 2018",
      detail: "Software Engineering, OOP & Analysis, Data Structures & Algorithms, Database Systems.",
    },
  ],
  experience: [
    {
      title: "Sensor Quality Assurance (Student Job)",
      company: "Umwelt Sensor Technik GmbH, Germany",
      dates: "September 2022 – June 2026",
    },
    {
      title: "Operations & IT Manager",
      company: "Supreme Pharma, Pakistan",
      dates: "January 2020 – March 2021",
    },
    {
      title: "Software Developer and Tester",
      company: "Anata Digital, Pakistan",
      dates: "November 2018 – December 2019",
    },
  ],
  featuredProjects: [
    {
      slug: "ledgerline",
      kind: "demo",
      name: "Ledgerline",
      year: "2026",
      stack: ["Next.js", "TypeScript", "FastAPI", "PostgreSQL", "SQLAlchemy", "Recharts"],
      summary:
        "A combined CRM, ERP, and BI tool with two role-gated demo logins to try live. It mirrors the inventory forecasting and BI dashboard system I built as one part of my Operations & IT Manager role at Supreme Pharma, which raised inventory management efficiency by roughly 70% after it went live. This version adds forecast-driven inventory management, RFM customer segmentation with lifetime value, a statistical comparison tool for testing whether a metric genuinely differs between two groups, and a price/margin what-if calculator. Rebuilt from scratch on a fictional company and fully synthetic data since I can't share the original. Happy to put recruiters in touch with references at Supreme Pharma directly.",
      href: "https://ledgerline-coral.vercel.app",
      cta: "Try Ledgerline",
    },
    {
      slug: "spatial-lab",
      kind: "demo",
      name: "Spatial Lab",
      year: "2026",
      stack: ["Next.js", "TypeScript", "Three.js", "Web Audio API (HRTF)", "FastAPI", "PostgreSQL"],
      summary:
        "A full interactive spatial audio lab, built around the core question behind my Master's thesis: place a sound anywhere in a 3D room, hear how walls and distance reshape it, then test how accurately you can point back to it by ear alone. Its own Next.js and Three.js frontend, plus a FastAPI and PostgreSQL backend, not just a client-side toy.",
      href: "https://spatial-lab-pi.vercel.app",
      cta: "Try Spatial Lab",
    },
    {
      slug: "ats-checker",
      kind: "demo",
      name: "ATS Resume Score Checker",
      year: "2026",
      stack: ["TypeScript", "React", "keyword-overlap heuristic"],
      summary:
        "Paste a CV and a job description, get back an honest, transparent keyword/skill-overlap score with a breakdown of what matched and what's missing. Built after doing this scoring by hand, over and over, during my own job search.",
      href: "/projects/ats-checker",
      cta: "Try the tool",
    },
    {
      slug: "thesis",
      kind: "research",
      name: "Spatial Audio VR Orientation System (M.Sc. Thesis)",
      year: "2025 – 2026",
      stack: ["Unity", "Meta XR Acoustics SDK", "C#", "R", "Claude Code"],
      summary:
        "Built a full experimental VR platform in Unity with head-tracked binaural rendering and acoustic ray tracing. Participants had to reorient themselves in 3D space using spatial audio alone, no visual cues. Ran a controlled study with 24 participants: they recovered orientation with 63% accuracy from audio cues alone, well above chance. Used Claude Code daily to accelerate debugging and iteration. Graded 1.3, completed in 6 months.",
      href: null,
      cta: null,
    },
    {
      slug: "persona-management-tool",
      kind: "project",
      name: "Persona Management Tool",
      year: "2024",
      stack: ["TypeScript", "React", "Firebase", "Firestore", "Generative AI APIs"],
      summary:
        "A full stack collaborative web application for live, concurrent multi-user data management. Built the React/TypeScript frontend and a Firestore-backed data layer end to end, with a REST API-first integration layer for extensibility. Connected Generative AI APIs to automate roughly 40% of the content generation workflow.",
      href: null,
      cta: null,
    },
    {
      slug: "blood-bud",
      kind: "project",
      name: "Blood Bud",
      year: "2018",
      stack: ["Android Studio", "Firebase"],
      summary:
        "A live blood donor matching mobile app with a Firebase real-time database backend. My first real app, built purely out of curiosity years before it was ever coursework, and awarded 3rd place in a university-wide competition.",
      href: null,
      cta: null,
    },
  ],
};

export type Profile = typeof profile;
