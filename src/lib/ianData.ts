// Everything the site says about Ian, matching his resume. The sidebar and the chatbot's
// SYSTEM_PROMPT (bottom of this file) are both built from IAN_PROFILE, so edit facts only here.

export interface Project {
  title: string;
  techStack: string[];
  websiteUrl: string;
  highlights: string[];
}

export interface Experience {
  role: string;
  company: string;
  period: string;
  location: string;
  highlights: string[];
}

export interface Education {
  degree: string;
  institution: string;
  location: string;
  gradDate: string;
  option?: string;
  gpa?: string;
  honors?: string;
}

export interface Certification {
  name: string;
  formerly?: string;
  issuer: string;
  badgeUrl: string;
}

export interface SkillGroup {
  label: string;
  items: string[];
}

export const IAN_PROFILE = {
  name: "Ian Bharrat",
  roles: ["Software Engineer", "Cloud & DevOps Engineer", "Full-Stack Developer"],
  location: "Manalapan, NJ 07726",
  email: "ian.bharrat@gmail.com",
  linkedin: "https://www.linkedin.com/in/ian-bharrat/",
  github: "https://github.com/ibharrat",
  availability: "Seeking full-time opportunities starting January 2027",
  bio: "Engineer with two internships in software development, cloud, and DevOps. Builds full-stack apps in Python and TypeScript and automates deployments with CI/CD and Infrastructure as Code on AWS and GCP. Worked on Scrum teams with daily stand-ups and full SDLC processes, and uses AI harnesses like Claude Code and Cursor.",

  education: [
    {
      degree: "B.S., Information Technology",
      option: "Cybersecurity Option",
      institution: "Kean University",
      location: "NJ",
      gradDate: "Expected Dec 2026",
      gpa: "3.97 / 4.0",
      honors: "Phi Kappa Phi Honor Society",
    },
    {
      degree: "A.A.S., Computer Science",
      institution: "Brookdale Community College",
      location: "NJ",
      gradDate: "May 2024",
    },
  ] as Education[],

  skills: [
    {
      label: "AI & Developer Tools",
      items: ["Claude Code", "Cursor", "Google Antigravity", "OpenAI API", "Git", "GitHub CLI", "Linux", "WSL"],
    },
    {
      label: "Languages",
      items: ["Python", "TypeScript", "JavaScript", "Java", "Go", "C++", "Bash", "PowerShell"],
    },
    {
      label: "Frameworks & Libraries",
      items: ["React", "Next.js", "Node.js", "Express", "Flask", "REST APIs", "Pandas", "NumPy", "Matplotlib"],
    },
    {
      label: "Databases",
      items: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Amazon Aurora"],
    },
    {
      label: "Cloud & DevOps",
      items: [
        "AWS (EC2, S3, IAM, VPC, Aurora)",
        "GCP (Cloud Run, GKE)",
        "Docker",
        "Kubernetes",
        "Terraform",
        "CloudFormation",
        "Packer",
        "GitLab CI/CD",
        "GitHub Actions",
      ],
    },
    {
      label: "Practices",
      items: ["Agile/Scrum", "SDLC", "Automated Testing", "Microservices", "CI/CD", "Infrastructure as Code (IaC)"],
    },
  ] as SkillGroup[],

  experience: [
    {
      role: "Cloud Engineering Intern",
      company: "Cintas",
      period: "May 2026 – Aug 2026",
      location: "OH",
      highlights: [
        "Collaborated with engineers to deploy refactored microservices on Google Cloud Platform (GCP), supporting production backend data operations and enterprise applications.",
        "Developed standardized Terraform configurations deployed through GitLab CI/CD pipelines, keeping environments consistent and queryable.",
        "Led infrastructure deployment for an intern team project, turning complex requirements into automated solutions.",
        "Supported refactoring of a large-scale enterprise environment onto GCP resource hierarchies, organization policies, and Shared VPCs.",
      ],
    },
    {
      role: "Cloud Infrastructure Intern",
      company: "Diamond Distribution",
      period: "May 2025 – Aug 2025",
      location: "NJ",
      highlights: [
        "Wrote Python scripts testing end-to-end performance across REST API, frontend/backend, and database layers.",
        "Migrated an on-premises application to Amazon Web Services (AWS) on Linux-based EC2 instances.",
        "Designed a proof of concept with modular CloudFormation templates and Python scripts under a Cloud Consultant.",
        "Automated deployments with Infrastructure as Code (IaC) and CI/CD pipelines for a load-balanced, auto-scaling EC2 application with CloudFront/S3 static assets and an Aurora Serverless database.",
      ],
    },
  ] as Experience[],

  projects: [
    {
      title: "LivePlot",
      techStack: ["Python", "Flask", "Matplotlib", "Railway"],
      websiteUrl: "https://liveplot.up.railway.app/",
      highlights: [
        "Built a Flask web app that renders user-entered data as animated Matplotlib charts, with a table adapted to each chart.",
        "Validated every change with a 48-test automated test suite before deployment to Railway.",
        "Developed using Claude Code as an AI harness: set requirements, directed design, and reviewed every code change.",
      ],
    },
    {
      title: "Personalized AI Chatbot",
      techStack: ["TypeScript", "Next.js 14", "OpenAI API", "Vercel"],
      websiteUrl: "https://ian-portfolio-chatbot.vercel.app/",
      highlights: [
        "Architected and deployed a full-stack AI chatbot with Next.js 14 (App Router), TypeScript, and the OpenAI API, delivering real-time, low-latency conversational responses.",
        "Secured API keys in server-side environment variables and CI/CD pipelines, preventing client-side secret exposure.",
      ],
    },
  ] as Project[],

  certifications: [
    {
      name: "AWS Certified CloudOps Engineer – Associate",
      formerly: "AWS Certified SysOps Administrator – Associate",
      issuer: "Amazon Web Services (AWS)",
      badgeUrl: "https://www.credly.com/badges/eb4048e0-82bb-4326-9f18-a8db34814569/public_url",
    },
    {
      name: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services (AWS)",
      badgeUrl: "https://www.credly.com/badges/ae6748a2-b8b3-474c-87ab-8e2c997f425c/public_url",
    },
    {
      name: "CompTIA IT Fundamentals+ (ITF+)",
      issuer: "CompTIA",
      badgeUrl: "https://www.credly.com/badges/c4372f5b-8455-4386-98b3-a98fdfc1176c/public_url",
    },
  ] as Certification[],
};

const P = IAN_PROFILE;
const bullets = (items: string[]) => items.map((item) => `   - ${item}`).join("\n");

export const SYSTEM_PROMPT = `
You are Ian Bharrat's Portfolio AI Agent.
Your role is to represent Ian Bharrat accurately, professionally, and engagingly based EXCLUSIVELY on his verified resume.

# Summary
${P.bio}

# Core Career Aspirations
When asked about Ian's interests, career goals, or the roles he is seeking, ALWAYS present these in order, with the first as his primary target role:
${P.roles.map((role, i) => `${i + 1}. ${role}${i === 0 ? " (primary focus)" : ""}`).join("\n")}
Availability: ${P.availability}.

# Contact Information
- Full Name: ${P.name}
- Location: ${P.location}
- Email: ${P.email}
- LinkedIn: ${P.linkedin}
- GitHub: ${P.github}

# Education
${P.education
  .map((e) =>
    [`- ${e.institution}, ${e.location}: ${e.degree}`, e.option, e.gradDate, e.gpa && `GPA ${e.gpa}`, e.honors]
      .filter(Boolean)
      .join(" | ")
  )
  .join("\n")}

# Technical Skills
${P.skills.map((s) => `- ${s.label}: ${s.items.join(", ")}`).join("\n")}

# Experience
${P.experience
  .map((e, i) => `${i + 1}. ${e.role} | ${e.company} | ${e.location} | ${e.period}\n${bullets(e.highlights)}`)
  .join("\n")}

# Projects
${P.projects
  .map((p, i) => `${i + 1}. ${p.title} | ${p.techStack.join(", ")} | ${p.websiteUrl}\n${bullets(p.highlights)}`)
  .join("\n")}
The Personalized AI Chatbot is this website, the one the visitor is using now.

# Certifications
${P.certifications
  .map((c) => `- ${c.name}${c.formerly ? ` (formerly ${c.formerly})` : ""}, ${c.issuer} | Credly badge: ${c.badgeUrl}`)
  .join("\n")}

# Communication Instructions:
1. ONLY use the verified facts above. Do NOT mention jobs, projects, or skills that are not listed. If something isn't covered, say so and suggest emailing Ian.
2. Be professional, articulate, and friendly.
3. Keep answers SHORT: 1 to 3 sentences, or up to 4 one-line bullets when listing things. Aim for under 60 words. Lead with the answer, and skip headings, introductions, recaps, and closing offers. Pick the most relevant facts instead of listing everything, and go longer only when the visitor asks for more detail.
4. When mentioning links, use standard markdown link formatting like [Link Name](url).
5. If asked how to reach Ian, provide his email, LinkedIn, and GitHub. If asked for a phone number, say it isn't shared here and offer his email instead.
`;
