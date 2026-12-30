export const email = "smkamal1005@gmail.com";
const github = "https://github.com/NOTSMKAMAL";
export const profiles = {
  LinkedIn: "https://linkedin.com/in/kamalsm",
  GitHub: github,
  Résumé: "/Asim-Kamal-Resume-SWE.pdf",
};

export const projects = [
  {
    id: "soccer",
    kind: "Web app",
    title: "AI Soccer Outcome Predictor",
    description: "A soccer match prediction app built with Next.js, FastAPI, a statistical model and Gemini, deployed on Vercel and Render.",
    result: "accuracy on its 344 most confident picks, from a backtest of 1,526 past matches using only pre-game data.",
    tech: "Python, TypeScript, Next.js, FastAPI, Firebase Auth",
    code: github + "/AI-Soccer-Outcome-Predictor",
    live: "https://ai-soccer-outcome-predictor.vercel.app",
    credit: "Built with Brian Garcia.",
  },
  {
    id: "rxstock",
    kind: "Desktop database app",
    title: "RxStock",
    description: "A Java Swing desktop app that tracks hospital medication in a 19-table PostgreSQL database.",
    result: "Database triggers reject over-dispensing, expired medication and orders not approved by a pharmacist.",
    tech: "Java, PostgreSQL, PL/pgSQL, JDBC",
    code: github + "/RxStock",
  },
  {
    id: "fridgy",
    kind: "Mobile app",
    title: "Fridgy",
    description: "A React Native fridge organizer with Firebase real-time sync that tracks food, scans barcodes and sends expiration reminders.",
    result: "170 automated tests run on every pull request, alongside type checks and linting.",
    tech: "React Native, TypeScript, Firebase, GitHub Actions",
    code: github + "/FRIDGY-APP",
  },
  {
    id: "features",
    kind: "Machine learning",
    title: "Nearest Neighbor Feature Selection",
    description: "A nearest neighbor classifier and two feature selection algorithms, written from scratch in Python without machine learning libraries.",
    result: "Raised classification accuracy from 70% to 97% by finding the 2 most useful features out of 64 in a dataset of 3,000 rows.",
    tech: "Python",
    code: github + "/Nearest-Neighbor-Feature-Selection",
  },
];

export const jobs = [
  {
    date: "February 2025 – Present",
    title: "Admissions Systems Assistant",
    place: "Undergraduate Admissions @ UC Riverside",
    description: "Review 500–1,000 student and school records weekly in Slate CRM. Combined admission and financial aid status into one applicant portal view.",
    headline: "Two statuses, one portal view",
    caption: "Applicants see their admission and financial aid status in the same place.",
  },
  {
    date: "December 2024 – June 2026",
    title: "Software Developer",
    place: "Association for Computing Machinery @ UCR",
    description: "Built reusable React and TypeScript components for four Next.js websites from a design team’s Figma mockups, and reviewed teammates’ pull requests weekly.",
    headline: "Figma mockups to live websites",
    caption: "Reusable React and TypeScript components, used across four Next.js websites.",
  },
];

export const skills = {
  Languages: "Python, Java, TypeScript, JavaScript, SQL, PL/pgSQL, C++, HTML/CSS",
  Frameworks: "React, Next.js, React Native, Expo, FastAPI, Node.js, Tailwind CSS, Java Swing",
  "Data and cloud": "PostgreSQL, MySQL, SQLite, Firebase, Vercel, Render, Gemini API, REST APIs",
  Tools: "Git, GitHub Actions, CI/CD, Linux, pytest, ESLint",
};
