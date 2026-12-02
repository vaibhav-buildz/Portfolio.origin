/* Copyright (c) 2026 Vaibhav Yadav - All Rights Reserved */
const portfolioProjects = [
  {
    title: "Techmon",
    repo: "https://github.com/vaibhav-buildz/techmon",
    subtitle: "Social platform for tech students",
    period: "2026",
    description: "Built and deployed a social platform with profiles, posts, stories, and content discovery. Added real-time messaging and notifications with Supabase Realtime, plus search, a job board, and reporting tools.",
    technologies: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS"],
    url: "https://techmon-beta.vercel.app/",
  },
  {
    title: "FormSetu",
    repo: "https://github.com/vaibhav-buildz/formsetu",
    subtitle: "AI-powered form builder",
    period: "2026 – Present",
    description: "Building a platform to create, manage, validate, and distribute forms. Integrated the Gemini API into form workflows and used Supabase to store application data.",
    technologies: ["Next.js", "React", "Supabase", "Gemini API"],
    url: "https://formsetu-tau.vercel.app/",
  },
  {
    title: "CloudPilot",
    repo: "https://github.com/vaibhav-buildz/cloudpilot",
    subtitle: "Predictive Resource Allocation in Cloud Computing",
    url: "https://cloudpilot-orcin.vercel.app/",
    period: "2026 – Present",
    description: "Developing a system that forecasts CPU and memory demand from historical workloads to inform scaling decisions for cloud servers, virtual machines, and containers.",
    technologies: ["Machine Learning", "Cloud Computing"],
  },
  {
    title: "Blazion",
    repo: "https://github.com/vaibhav-buildz/Blazion_io",
    subtitle: "Product ecosystem website",
    period: "2025",
    description: "Built a multi-page product website with responsive navigation, canvas particles, parallax, and reusable scroll effects. Used a lightweight Node.js static server and automated theme tooling.",
    technologies: ["HTML5", "CSS3", "JavaScript", "Node.js"],
    url: "https://blazion-io.vercel.app/",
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
    "I’m a full-stack developer and final-year B.Tech Information Technology student at IEC College of Engineering & Technology in Greater Noida. I build end-to-end web applications, working from the interface and API through to the database. My main stack includes Next.js, React, TypeScript, Node.js, Python/FastAPI, and PostgreSQL.",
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
    "Tools & Cloud": ["Git", "GitHub", "Docker", "AWS", "Vercel"],
    "Cybersecurity Fundamentals": [
      "Ethical Hacking Fundamentals", "Web Application Security", "OWASP Top 10",
      "Networking Fundamentals", "Kali Linux", "Nmap", "Bash", "Security Scripting",
    ],
    "Secure Development": ["JWT", "OAuth 2.0", "RBAC", "Secure Coding", "Input Validation"],
  },
  journey: [
    { period: "2022–2023", title: "12th Standard", detail: "St Francis School · Kaushambi, India" },
    { period: "September 2023–Present", title: "B.Tech in Information Technology", detail: "IEC College of Engineering & Technology · Greater Noida, India" },
    ...["Blazion", "Techmon", "FormSetu", "CloudPilot"].map(title => {
      const project = portfolioProjects.find(project => project.title === title);
      return { period: project.period, title, detail: project.subtitle };
    }),
    { period: "July 2026", title: "Learn Ethical Hacking From Scratch", detail: "Completed Udemy coursework in ethical hacking fundamentals" },
  ],
  links: [
    ["GitHub", "https://github.com/vaibhav-buildz", "fab fa-github"],
    ["LinkedIn", "https://www.linkedin.com/in/vaibhav9935", "fab fa-linkedin"],
    ["LeetCode", "https://leetcode.com/u/vaibhav-buildz/", "fas fa-code"],
    ["Email", "mailto:vaibhav993548@gmail.com", "fas fa-envelope"],
    ["Portfolio", "https://my-storytelling-portfolio.vercel.app/", "fas fa-globe"],
  ],
};

function projectLinks(project, className) {
  return [[project.url, "Live site"], [project.repo, "GitHub repository"]]
    .filter(([url]) => url)
    .map(([url, label]) => '<a class="' + className + '" href="' + url +
      '" target="_blank" rel="noopener noreferrer" aria-label="' + label + ' for ' +
      project.title + '">' + label + '</a>').join("");
}
