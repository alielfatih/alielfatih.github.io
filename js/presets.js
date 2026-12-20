/**
 * Profession-agnostic CV Presets & Modular Section Templates
 * Supports Medical CVs, Software/HealthTech CVs, Academic CVs, and custom sections.
 */

export function uid(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export const SECTION_TEMPLATES = [
  {
    key: "clinical-rotations",
    label: "Clinical Rotations",
    group: "Medical",
    type: "entries",
    title: "CLINICAL ROTATIONS",
    category: "clinical",
    sampleEntry: () => ({
      id: uid("rot"),
      title: "Internal Medicine Clerkship",
      organization: "Teaching Hospital Name",
      location: "City, Country",
      startDate: "Jan 2026",
      endDate: "Mar 2026",
      subtitle: "Medical Student",
      url: "",
      bullets: [
        "Performed history taking, physical examinations, and structured case presentations during daily ward rounds.",
        "Collaborated with multidisciplinary teams to track diagnostic results and discharge planning."
      ],
      tags: ["Inpatient", "Clinical"]
    })
  },
  {
    key: "medical-licenses",
    label: "Medical Licenses",
    group: "Medical",
    type: "entries",
    title: "MEDICAL LICENSES & REGISTRATIONS",
    category: "licenses",
    sampleEntry: () => ({
      id: uid("lic"),
      title: "Provisional Medical Registration",
      organization: "Medical Council / Licensing Body",
      location: "Country / State",
      startDate: "2026",
      endDate: "Active",
      subtitle: "License #: [Number]",
      url: "",
      bullets: ["In good standing; eligible for supervised clinical practice."],
      tags: ["Active"]
    })
  },
  {
    key: "board-certifications",
    label: "Board Certifications",
    group: "Medical",
    type: "entries",
    title: "BOARD CERTIFICATIONS & EXAMS",
    category: "certifications",
    sampleEntry: () => ({
      id: uid("cert"),
      title: "Certification / Licensing Exam Name (e.g. BLS, ACLS, USMLE Step 1)",
      organization: "Issuing Board / Organization",
      location: "",
      startDate: "2026",
      endDate: "2028",
      subtitle: "Status: Certified / Passed",
      url: "",
      bullets: [],
      tags: ["Verified"]
    })
  },
  {
    key: "publications",
    label: "Research & Publications",
    group: "Medical",
    type: "entries",
    title: "RESEARCH & PUBLICATIONS",
    category: "publications",
    sampleEntry: () => ({
      id: uid("pub"),
      title: "Manuscript or Study Title",
      organization: "Journal Name / Conference",
      location: "DOI / URL",
      startDate: "2026",
      endDate: "",
      subtitle: "Authors: Elfatih A., et al. — Role: First / Co-Author",
      url: "",
      bullets: [
        "Summarize study objective, methodology, and key finding in 1–2 concise lines."
      ],
      tags: ["Peer-Reviewed"]
    })
  },
  {
    key: "experience",
    label: "Experience",
    group: "General",
    type: "entries",
    title: "EXPERIENCE",
    category: "experience",
    sampleEntry: () => ({
      id: uid("exp"),
      title: "Role / Job Title",
      organization: "Organization / Company",
      location: "City, Country / Remote",
      startDate: "2025",
      endDate: "Present",
      subtitle: "Full-time / Part-time",
      url: "",
      bullets: [
        "Lead with a strong action verb and describe measurable impact.",
        "Highlight tools, methods, or cross-functional collaboration."
      ],
      tags: []
    })
  },
  {
    key: "education",
    label: "Education",
    group: "General",
    type: "entries",
    title: "EDUCATION",
    category: "education",
    sampleEntry: () => ({
      id: uid("edu"),
      title: "Degree / Program Name",
      organization: "University / Institution",
      location: "City, Country",
      startDate: "2021",
      endDate: "Present",
      subtitle: "Honors / GPA (optional)",
      url: "",
      bullets: ["Relevant coursework or thesis focus."],
      tags: []
    })
  },
  {
    key: "projects",
    label: "Projects",
    group: "General",
    type: "entries",
    title: "PROJECTS",
    category: "projects",
    sampleEntry: () => ({
      id: uid("proj"),
      title: "Project Name",
      organization: "Open Source / Personal",
      location: "Remote",
      startDate: "2026",
      endDate: "Present",
      subtitle: "Creator / Maintainer",
      url: "",
      bullets: ["Built [feature/solution] using [technologies] to solve [problem]."],
      tags: []
    })
  },
  {
    key: "skills",
    label: "Skills Group",
    group: "General",
    type: "skills",
    title: "SKILLS",
    category: "skills",
    sampleEntry: () => ({
      id: uid("sk"),
      title: "Category",
      items: ["Skill 1", "Skill 2", "Skill 3"]
    })
  },
  {
    key: "volunteering",
    label: "Volunteering & Leadership",
    group: "General",
    type: "entries",
    title: "VOLUNTEERING & LEADERSHIP",
    category: "volunteering",
    sampleEntry: () => ({
      id: uid("vol"),
      title: "Community Health Volunteer / Coordinator",
      organization: "Organization Name",
      location: "City, Country",
      startDate: "2024",
      endDate: "Present",
      subtitle: "Volunteer",
      url: "",
      bullets: ["Organized outreach clinics, workshops, or educational sessions."],
      tags: []
    })
  },
  {
    key: "awards",
    label: "Honors & Awards",
    group: "General",
    type: "entries",
    title: "HONORS & AWARDS",
    category: "awards",
    sampleEntry: () => ({
      id: uid("awd"),
      title: "Award or Scholarship Title",
      organization: "Granting Institution",
      location: "",
      startDate: "2025",
      endDate: "",
      subtitle: "",
      url: "",
      bullets: ["Recognized for academic excellence or community contribution."],
      tags: []
    })
  },
  {
    key: "references",
    label: "References",
    group: "General",
    type: "text",
    title: "REFERENCES",
    category: "references",
    sampleText: "Available upon request."
  },
  {
    key: "custom-list",
    label: "Custom Bullet List",
    group: "Custom",
    type: "list",
    title: "ADDITIONAL INFORMATION",
    category: "custom",
    sampleItems: ["Add a concise bullet item here."]
  },
  {
    key: "custom-text",
    label: "Custom Text Block",
    group: "Custom",
    type: "text",
    title: "STATEMENT",
    category: "custom",
    sampleText: "Enter a concise paragraph for this custom section."
  }
];

export function createSectionFromTemplate(templateKey) {
  const tpl = SECTION_TEMPLATES.find((t) => t.key === templateKey);
  if (!tpl) {
    return {
      id: uid("sec"),
      type: "entries",
      title: "CUSTOM SECTION",
      category: "custom",
      visible: true,
      entries: []
    };
  }
  const base = {
    id: uid("sec"),
    type: tpl.type,
    title: tpl.title,
    category: tpl.category,
    visible: true
  };
  if (tpl.type === "entries" || tpl.type === "skills") {
    base.entries = [tpl.sampleEntry()];
  } else if (tpl.type === "list") {
    base.items = [...(tpl.sampleItems || [])];
  } else if (tpl.type === "text") {
    base.text = tpl.sampleText || "";
  }
  return base;
}

export const CV_PRESETS = [
  {
    id: "medical-cv",
    name: "Medical / Clinical CV",
    tag: "Healthcare",
    description: "Structured for medical students, interns, and physicians: Education, Clinical Rotations, Licenses, Board Certifications, Research & Publications, Skills.",
    build(currentData) {
      const p = currentData?.profile || {};
      return {
        meta: { ...(currentData?.meta || {}), presetId: "medical-cv", updatedAt: new Date().toISOString().slice(0, 10) },
        profile: {
          ...p,
          headline: p.headline || "Medical Student / Clinician",
          cvSummary: "Dedicated medical trainee focused on evidence-based patient care, clinical reasoning, and continuous learning. Experienced in multidisciplinary environments with additional strength in digital health and medical education tools."
        },
        sections: [
          {
            id: uid("sec"),
            type: "entries",
            title: "EDUCATION",
            category: "education",
            visible: true,
            entries: [
              {
                id: uid("edu"),
                title: "Bachelor of Medicine, Bachelor of Surgery (MBBS) / MD",
                organization: "[Medical School / University Name]",
                location: "[City, Country]",
                startDate: "[Start Year]",
                endDate: "[Expected Year]",
                subtitle: "Medical Student",
                url: "",
                bullets: [
                  "Core preclinical and clinical coursework covering internal medicine, surgery, pediatrics, and obstetrics & gynecology."
                ],
                tags: []
              }
            ]
          },
          createSectionFromTemplate("clinical-rotations"),
          createSectionFromTemplate("medical-licenses"),
          createSectionFromTemplate("board-certifications"),
          createSectionFromTemplate("publications"),
          {
            id: uid("sec"),
            type: "skills",
            title: "CLINICAL & TECHNICAL SKILLS",
            category: "skills",
            visible: true,
            entries: [
              { id: uid("sk"), title: "Clinical Competencies", items: ["History Taking", "Physical Examination", "Patient Education", "Clinical Documentation"] },
              { id: uid("sk"), title: "Research & Digital Health", items: ["Literature Review", "Python", "Django", "Medical Education Tools"] }
            ]
          },
          createSectionFromTemplate("volunteering"),
          createSectionFromTemplate("references")
        ]
      };
    }
  },
  {
    id: "software-cv",
    name: "Software / HealthTech CV",
    tag: "Engineering",
    description: "Tailored for Python/Django developers and HealthTech engineers: Experience, Selected Projects, Technical Skills, Education.",
    build(currentData) {
      const p = currentData?.profile || {};
      return {
        meta: { ...(currentData?.meta || {}), presetId: "software-cv", updatedAt: new Date().toISOString().slice(0, 10) },
        profile: {
          ...p,
          headline: "Software Developer & Medical Student",
          cvSummary: "Software developer specializing in clean, modular Python and Django web applications with a strong foundation in healthcare workflows. Committed to open-source engineering, accessible user interfaces, and reliable data-driven tools."
        },
        sections: [
          {
            id: uid("sec"),
            type: "entries",
            title: "EXPERIENCE",
            category: "experience",
            visible: true,
            entries: [
              {
                id: uid("exp"),
                title: "Open-Source Software Developer",
                organization: "Independent / GitHub",
                location: "Remote",
                startDate: "[Start Year]",
                endDate: "Present",
                subtitle: "Python & Django Developer",
                url: p.contact?.github || "",
                bullets: [
                  "Built modular, maintainable web applications focused on educational and healthcare-adjacent workflows.",
                  "Designed clean frontend interfaces using semantic HTML5, responsive CSS3, and modern JavaScript."
                ],
                tags: ["Python", "Django", "JavaScript"]
              }
            ]
          },
          {
            id: "sec-projects",
            type: "entries",
            title: "SELECTED PROJECTS",
            category: "projects",
            visible: true,
            entries: [
              {
                id: uid("proj"),
                title: "McQuiz — Interactive Study Platform",
                organization: "Open Source / GitHub Pages",
                location: "Remote",
                startDate: "Active",
                endDate: "Present",
                subtitle: "Creator & Developer",
                url: "https://alielfatih.github.io/McQuiz/",
                bullets: [
                  "Built and deployed an interactive MCQ study tool for active recall and rapid exam preparation.",
                  "Optimized for mobile and desktop usability with zero server overhead."
                ],
                tags: ["JavaScript", "HTML5", "CSS3"]
              },
              {
                id: uid("proj"),
                title: "Portfolio & Dynamic ATS CV Studio",
                organization: "Open Source / GitHub Pages",
                location: "Remote",
                startDate: "2026",
                endDate: "Present",
                subtitle: "Creator & Developer",
                url: "https://alielfatih.github.io/cv/",
                bullets: [
                  "Architected a single-source JSON portfolio and ATS-compliant CV builder with client-side PDF export and round-trip import."
                ],
                tags: ["JavaScript", "JSON Schema", "PDF 1.4"]
              }
            ]
          },
          {
            id: uid("sec"),
            type: "skills",
            title: "TECHNICAL SKILLS",
            category: "skills",
            visible: true,
            entries: [
              { id: uid("sk"), title: "Web Frameworks", items: ["Python", "Django"] },
              { id: uid("sk"), title: "Core Languages", items: ["JavaScript", "HTML5", "CSS3", "SQL"] },
              { id: uid("sk"), title: "Tools & Practices", items: ["Git", "GitHub Pages", "REST APIs", "Modular Architecture", "JSON Schema"] }
            ]
          },
          createSectionFromTemplate("education")
        ]
      };
    }
  },
  {
    id: "academic-cv",
    name: "Academic / Research CV",
    tag: "Academia",
    description: "Built for fellowships, research labs, and graduate applications: Education, Research & Publications, Teaching/Projects, Awards, Skills.",
    build(currentData) {
      const p = currentData?.profile || {};
      return {
        meta: { ...(currentData?.meta || {}), presetId: "academic-cv", updatedAt: new Date().toISOString().slice(0, 10) },
        profile: {
          ...p,
          cvSummary: "Academic researcher and medical student interested in evidence synthesis, digital health interventions, and reproducible open-source tooling."
        },
        sections: [
          createSectionFromTemplate("education"),
          createSectionFromTemplate("publications"),
          createSectionFromTemplate("projects"),
          createSectionFromTemplate("awards"),
          {
            id: uid("sec"),
            type: "skills",
            title: "RESEARCH & TECHNICAL SKILLS",
            category: "skills",
            visible: true,
            entries: [
              { id: uid("sk"), title: "Methods", items: ["Literature Synthesis", "Study Design", "Data Cleaning"] },
              { id: uid("sk"), title: "Software", items: ["Python", "Django", "SQL", "Git"] }
            ]
          },
          createSectionFromTemplate("references")
        ]
      };
    }
  },
  {
    id: "blank-cv",
    name: "Blank / Custom CV",
    tag: "Flexible",
    description: "Start from a minimal ATS-friendly skeleton and add only the sections your profession requires.",
    build(currentData) {
      const p = currentData?.profile || {};
      return {
        meta: { ...(currentData?.meta || {}), presetId: "blank-cv", updatedAt: new Date().toISOString().slice(0, 10) },
        profile: {
          ...p,
          cvSummary: "Write a focused 2–4 sentence professional summary tailored to your target role."
        },
        sections: [
          createSectionFromTemplate("experience"),
          createSectionFromTemplate("education"),
          createSectionFromTemplate("skills")
        ]
      };
    }
  }
];
