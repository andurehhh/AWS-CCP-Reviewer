// ==========================================================================
// DATA LAYER
// Plain data only - no DOM code, no rendering logic. Business logic reads
// from here; UI code never reads this file directly.
// ==========================================================================

export const domains = [
  {
    id: "domain-1",
    number: 1,
    name: "Cloud Concepts",
    weight: "24%",
    description: "The why of cloud computing: value proposition, the Well-Architected Framework, and cloud economics.",
    reviewerHref: "domains/domain-1.html",
    quizHref: "quiz/domain-1.html",
  },
  {
    id: "domain-2",
    number: 2,
    name: "Security & Compliance",
    weight: "30%",
    description: "The shared responsibility model, IAM, and the core security and compliance services.",
    reviewerHref: "domains/domain-2.html",
    quizHref: "quiz/domain-2.html",
  },
  {
    id: "domain-3",
    number: 3,
    name: "Cloud Technology & Services",
    weight: "34%",
    description: "The what of AWS: compute, storage, networking, databases, and the rest of the service catalog.",
    reviewerHref: "domains/domain-3.html",
    quizHref: "quiz/domain-3.html",
  },
  {
    id: "domain-4",
    number: 4,
    name: "Billing, Pricing & Support",
    weight: "12%",
    description: "Pricing models, the Pricing Calculator, and AWS support plan tiers.",
    reviewerHref: "domains/domain-4.html",
    quizHref: "quiz/domain-4.html",
  },
];

export const navLinks = [
  { label: "Overview", href: "#overview" },
  {
    label: "Reviewers",
    href: "#reviewers",
    children: [
      { label: "Domain 1: Cloud Concepts", href: "domains/domain-1.html" },
      { label: "Domain 2: Security & Compliance", href: "domains/domain-2.html" },
      { label: "Domain 3: Cloud Technology & Services", href: "domains/domain-3.html" },
      { label: "Domain 4: Billing, Pricing & Support", href: "domains/domain-4.html" },
    ],
  },
  {
    label: "Quiz",
    href: "#quiz",
    children: [
      { label: "Domain 1 Practice Quiz", href: "quiz/domain-1.html" },
      { label: "Domain 2 Practice Quiz", href: "quiz/domain-2.html" },
      { label: "Domain 3 Practice Quiz", href: "quiz/domain-3.html" },
      { label: "Domain 4 Practice Quiz", href: "quiz/domain-4.html" },
      { label: "Full Mock Exam (65 Qs)", href: "quiz/mock-exam.html" },
    ],
  },
  { label: "Flashcards", href: "extras/flashcards.html" },
  { label: "Mind Map", href: "extras/mind-map.html" },
  { label: "About", href: "#about" },
];

export const mockExam = {
  title: "Full Mock Exam",
  description: "Simulates the real CLF-C02 exam: questions pulled and weighted from our 1,350-question bank the same way the actual test is scored.",
  questionCount: 65,
  timeLimit: "90 min",
  scope: "All domains",
  href: "quiz/mock-exam.html",
};

export const flashCards = {
  title: "Flash Cards (750+ Cards)",
  description: "Refresh on every AWS service, architecture pillar, exam trigger phrase, and scenario with 758 interactive flashcards!",
  href: "extras/flashcards.html",
};

export const mindMap = {
  title: "Interactive Mind Map",
  description: "Explore a zoomable, collapsible visual knowledge tree of all 20 core AWS CCP topics linked directly to the domain reviewers.",
  href: "extras/mind-map.html",
};

export const learningPlan = {
  title: "Learning Plan",
  description: "A comprehensive guide to help you prepare for the exam, including study tips, resources, and best practices.",
  href: "learning-plan.html",
};

export const openSourceCredits = [
  {
    project: "CloudCertPrep (CLF-C02 Question Bank)",
    author: "Nastaso",
    repoUrl: "https://github.com/nastaso/cloudcertprep",
    license: "MIT License",
    contribution: "1,050 verified CLF-C02 practice questions and detailed distractor explanations.",
  },
  {
    project: "AWS Certified Cloud Practitioner Notes",
    author: "Nirav Kanani",
    repoUrl: "https://github.com/kananinirav/AWS-Certified-Cloud-Practitioner-Notes",
    license: "MIT License",
    contribution: "Interactive Markmap mind-map structure outlining core AWS Cloud Practitioner topics.",
  },
];

export const aboutUs = {
  name: "Andre Almazora",
  title: "Aspiring Cloud Practitioner",
  blurb: "I made this site for all aspiring Cloud Practitioners like myself preparing for the CLF-C02 exam, hoping to be able to help my community one little step at a time.",
  github: "https://github.com/andurehhh",
  linkedin: "https://www.linkedin.com/in/jose-ryle-andre-almazora-034827276/",
  instagram: "https://www.instagram.com/andurehhh/",
  portfolio: "",
};
