/* Copyright (c) 2026 Vaibhav Yadav - All Rights Reserved */
const portfolioProjects = [
  {
    title: "CloudPilot",
    layout: "featured",
    repo: "https://github.com/vaibhav-buildz/cloudpilot",
    subtitle: "Final-year project · Predictive resource allocation",
    url: "https://cloudpilot-orcin.vercel.app/",
    period: "2026 – Present",
    status: "In development",
    description: "A research workspace for comparing CPU and memory allocation policies on simulated cloud workloads and uploaded datasets.",
    technologies: ["Python", "FastAPI", "Supabase", "Machine Learning", "Cloud Computing"],
    preview: { file: "cloudpilot.jpg", width: 1440, height: 900, alt: "CloudPilot research overview with benchmark metrics and an allocation performance chart" },
  },
  {
    title: "Techmon",
    layout: "vertical",
    repo: "https://github.com/vaibhav-buildz/techmon",
    subtitle: "Social platform for tech students",
    period: "2026",
    status: "Live",
    description: "A social platform for tech students to share projects, discover posts, and connect through real-time messaging.",
    technologies: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    url: "https://techmon-beta.vercel.app/",
    preview: { file: "techmon.jpg", width: 860, height: 680, alt: "Techmon’s public landing page with its sign-up and log-in options" },
  },
  {
    title: "FormSetu",
    layout: "horizontal",
    repo: "https://github.com/vaibhav-buildz/formsetu",
    subtitle: "AI-powered form builder",
    period: "2026 – Present",
    status: "In development",
    description: "An AI-powered workspace for creating, validating, and distributing forms, built with Gemini and Supabase.",
    technologies: ["Next.js", "React", "Supabase", "Gemini API"],
    url: "https://formsetu-tau.vercel.app/",
    preview: { file: "formsetu.jpg", width: 740, height: 495, alt: "FormSetu’s form editor with a question-type palette and editable question cards" },
  },
  {
    title: "Blazion",
    layout: "horizontal",
    repo: "https://github.com/vaibhav-buildz/Blazion_io",
    subtitle: "Product ecosystem website",
    period: "2025",
    status: "Live",
    description: "An interactive product website with responsive navigation, canvas particles, parallax, and reusable scroll effects.",
    technologies: ["HTML5", "CSS3", "JavaScript", "Node.js"],
    url: "https://blazion-io.vercel.app/",
    preview: { file: "blazion.jpg", width: 600, height: 680, alt: "Blazion’s public product ecosystem website" },
  },
];

const portfolioCertificates = [
  { title: "Complete React and NextJS Course with AI Powered Projects", issuer: "Udemy", date: "Sep 2026" },
  { title: "SQL and PostgreSQL for Beginners: Become a SQL Expert", issuer: "Udemy", date: "Aug 2026", pdf: "sql-and-postgresql.pdf" },
  { title: "Learn Ethical Hacking From Scratch", issuer: "Udemy", date: "Jul 2026", pdf: "learn-ethical-hacking.pdf" },
  { title: "Introduction to Agent Skills", issuer: "Anthropic", date: "Jun 2026", pdf: "introduction-to-agent-skills.pdf" },
  { title: "Claude with the Anthropic API", issuer: "Anthropic", date: "May 2026", pdf: "claude-with-the-anthropic-api.pdf" },
  { title: "Claude Code in Action", issuer: "Anthropic", date: "May 2026", pdf: "claude-code-in-action.pdf" },
  { title: "DevOps Skill Up", issuer: "GeeksforGeeks × NationSkillUp", date: "Nov 2025" },
  { title: "Linux Skill Up", issuer: "GeeksforGeeks × NationSkillUp", date: "Jul 2025", pdf: "linux-skill-up.pdf" },
  { title: "Claude 101", issuer: "Anthropic", date: "Jun 2025", pdf: "claude-101.pdf" },
  { title: "Python Skill Up", issuer: "GeeksforGeeks × NationSkillUp", date: "Mar 2025", pdf: "python-skill-up.pdf" },
];

const portfolioProfile = {
  about: [
    "I’m a full-stack developer and final-year B.Tech Information Technology student at IEC College of Engineering & Technology in Greater Noida, where I enrolled in September 2023. I completed 12th Standard at St Francis School in Kaushambi in 2023. I build end-to-end web applications, working from the interface and API through to the database. My main stack includes Next.js, React, TypeScript, Node.js, Python/FastAPI, and PostgreSQL.",
    "I built Techmon as a social platform for students in technology, with real-time messaging, notifications, and content discovery. I’m also building FormSetu, which uses the Gemini API and Supabase to help users create and distribute forms. For CloudPilot, I’m exploring how historical workload data can inform CPU and memory allocation in cloud environments.",
    "Cybersecurity is a secondary interest, with a focus on web application security and secure development. I study the OWASP Top 10 and how practices like input validation, authentication, and role-based access control fit into everyday application development.",
  ],
  skills: {
    "Full Stack": [
      "Next.js", "React", "Tailwind CSS",
      "Node.js", "Express.js", "FastAPI", "REST APIs",
      "PostgreSQL", "MongoDB", "Supabase",
    ],
    Languages: ["TypeScript", "JavaScript", "Python", "SQL"],
    "Core CS": ["DSA", "OOP", "DBMS", "Operating Systems", "Computer Networks"],
    "Tools & Cloud": ["Git", "GitHub", "Docker", "AWS", "Vercel", "VS Code", "Antigravity", "Codex", "Ollama"],
    "Cybersecurity Fundamentals": [
      "Ethical Hacking Fundamentals", "Web Application Security", "OWASP Top 10",
      "Networking Fundamentals", "Kali Linux", "Nmap", "Bash", "Security Scripting",
    ],
    "Secure Development": ["JWT", "OAuth 2.0", "RBAC", "Secure Coding", "Input Validation"],
  },
  links: [
    ["GitHub", "https://github.com/vaibhav-buildz", "fab fa-github"],
    ["LinkedIn", "https://www.linkedin.com/in/vaibhav9935", "fab fa-linkedin"],
    ["LeetCode", "https://leetcode.com/u/vaibhav-buildz/", "fas fa-code"],
    ["Email", "mailto:vaibhav993548@gmail.com", "fas fa-envelope"],
  ],
};

function projectLinks(project, className, [demoLabel, repoLabel] = ["Live site", "GitHub repository"]) {
  return [[project.url, demoLabel], [project.repo, repoLabel]]
    .filter(([url]) => url)
    .map(([url, label]) => '<a class="' + className + '" href="' + url +
      '" target="_blank" rel="noopener noreferrer" aria-label="' + label + ' for ' +
      project.title + '">' + label + '</a>').join("");
}
