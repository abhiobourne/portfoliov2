export const SUMMARY =
  "Subject is a highly capable full-stack developer focused on building scalable, high-performance web applications. Known to prioritize system efficiency over standard practices.";

export const BACKGROUND = {
  work: {
    org: "Walkwel Technology (P) Limited",
    role: "Software Engineering Intern",
    period: "Jan 2026 - Present",
    detail:
      "Deployed to build and integrate secure authentication, payment systems, and RESTful APIs in a Level-4 NestJS secure environment. Also implemented responsive frontend components.",
  },
  education: [
    { org: "Chandigarh University, Punjab", detail: "B.E. Computer Science [2022-2026]" },
    { org: "St. Fidelis Sr. Sec. School, Aligarh", detail: "Senior Sec. [2022] / Secondary [2020]" },
  ],
};

export const SKILLS = {
  Frontend: ["React.js", "Next.js", "Tailwind CSS"],
  Backend: ["Node.js", "NestJS", "Express.js"],
  Database: ["MongoDB", "PostgreSQL"],
  Tools: ["Git", "Docker", "Firebase", "OpenAI", "Vercel"],
};

export type Project = {
  title: string;
  date: string;
  link: string;
  stack: string;
  points: string[];
  imgPath: string;
};

export const PROJECTS: Project[] = [
  {
    title: "CoursifyYT",
    date: "03/2026 - Present",
    link: "coursify-eta.vercel.app",
    stack: "Next.js, NestJS, Tailwind CSS, MongoDB, Firebase, Vercel",
    imgPath: "/coursifyThumbnail.png",
    points: [
      "Built a full-stack platform transforming YouTube media into trackable learning courses.",
      "Developed progress tracking/course management flows.",
      "Structured 50+ videos into organized courses.",
    ],
  },
  {
    title: "CyberSafe",
    date: "04/2025 - 07/2025",
    link: "cyber-safe-plum.vercel.app",
    stack: "Next.js, Tailwind CSS, OpenAI, Firebase, PostgreSQL, Vercel",
    imgPath: "/cybersafe.png",
    points: [
      "Developed a cybersecurity awareness platform with practical learning experiences.",
      "Implemented Firebase authentication and an adaptive quiz system.",
      "Integrated an AI chatbot using the OpenAI API to simulate real-time social engineering defense.",
    ],
  },
  {
    title: "On The Way Transport",
    date: "11/2024 - 03/2025 | Freelance",
    link: "onthewaytransportptyltd.com",
    stack: "Next.js, Tailwind CSS, Google Forms, Vercel",
    imgPath: "/ontheway.png",
    points: [
      "Deployed a full-stack platform managing active cargo requests and dealer connections.",
      "Digitized manual logistics processes.",
      "Boosted transport traffic by 40%.",
    ],
  },
  {
    title: "Dento",
    date: "05/2024 - 07/2024 | India",
    link: "dento-bkpn.vercel.app",
    stack: "React.js, Node.js, Tailwind CSS, Firebase, OpenAI, Vercel",
    imgPath: "/dento.png",
    points: [
      "Created a digital storefront for clinical services including appointment booking.",
      "Built an AI-powered diagnostic tool analyzing medical files to suggest checks/precautions.",
    ],
  },
  {
    title: "Advanced Auth System",
    date: "01/2024 - 04/2024",
    link: "next14-auth-one.vercel.app",
    stack: "Next.js, Tailwind CSS, Node.js, Express.js, JWT, Vercel",
    imgPath: "/advanceauth.png",
    points: [
      "Designed a secure authentication system with OAuth and RBAC (Role-Based Access).",
      "Integrated password hashing, token-based verification, and encrypted session tracking.",
    ],
  },
];

export const CONTACT = {
  email: "jatinjadonjj@gmail.com",
  phone: "+91 8979398373",
  linkedin: { label: "Jatin Jadon", href: "https://www.linkedin.com/in/jatin-j-8a54b8207/" },
  github: { label: "abhiobourne", href: "https://github.com/abhiobourne" },
  instagram: { label: "@abhiobourne", href: "https://www.instagram.com/abhiobourne/" },
};
