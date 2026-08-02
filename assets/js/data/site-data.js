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
  { label: "Reviewers", href: "#reviewers" },
  { label: "Quiz", href: "#quiz" },
  { label: "About", href: "#about" },
  { label: "Flashcards", href: "extras/flashcards.html" },
  { label: "Learning Plan", href: "learning-plan.html" },
];

export const mockExam = {
  title: "Full Mock Exam",
  description: "Simulates the real CLF-C02 exam: questions pulled and weighted the same way the actual test is scored.",
  questionCount: 65,
  timeLimit: "90 min",
  scope: "All domains",
  href: "quiz/mock-exam.html",
};

export const aboutUs = {
  name: "Andre",
  // Placeholder - swap this out with the real story whenever ready.
  blurb: "Placeholder: a short note about why this site exists and who it's for goes here.",
};
