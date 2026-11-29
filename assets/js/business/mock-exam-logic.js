// ==========================================================================
// MOCK EXAM BUSINESS LOGIC LAYER
// Weighted domain sampling, time formatting, and diagnostic score reports.
// ==========================================================================

import { shuffleArray, isQuestionComplete, isAnswerCorrect } from "./quiz-logic.js";

export function sampleDomainQuestions(bank, count, domainNumber) {
  if (!bank || !bank.length) return [];
  const taggedBank = bank.map((q) => ({ ...q, domain: domainNumber }));
  const shuffled = shuffleArray(taggedBank);
  return shuffled.slice(0, Math.min(count, shuffled.length));
}

export function buildWeightedMockExam({ d1Bank = [], d2Bank = [], d3Bank = [], d4Bank = [] }) {
  // CLF-C02 Domain Weightings: D1=24% (16 Qs), D2=30% (19 Qs), D3=34% (22 Qs), D4=12% (8 Qs)
  const d1Qs = sampleDomainQuestions(d1Bank, 16, 1);
  const d2Qs = sampleDomainQuestions(d2Bank, 19, 2);
  const d3Qs = sampleDomainQuestions(d3Bank, 22, 3);
  const d4Qs = sampleDomainQuestions(d4Bank, 8, 4);

  const combined = [...d1Qs, ...d2Qs, ...d3Qs, ...d4Qs];
  return shuffleArray(combined);
}

export function formatTimeRemaining(totalSeconds) {
  if (totalSeconds <= 0) return "00:00";
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const formattedMins = String(mins).padStart(2, "0");
  const formattedSecs = String(secs).padStart(2, "0");
  return `${formattedMins}:${formattedSecs}`;
}

export function calculateMockExamResults(questions, userAnswers) {
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;

  const domainNames = {
    1: "Cloud Concepts",
    2: "Security & Compliance",
    3: "Cloud Technology",
    4: "Billing & Support",
  };

  const domainStats = {
    1: { name: domainNames[1], total: 0, correct: 0, percentage: 0 },
    2: { name: domainNames[2], total: 0, correct: 0, percentage: 0 },
    3: { name: domainNames[3], total: 0, correct: 0, percentage: 0 },
    4: { name: domainNames[4], total: 0, correct: 0, percentage: 0 },
  };

  questions.forEach((q, index) => {
    const selected = userAnswers[index];
    const domainNum = q.domain || 1;

    if (!domainStats[domainNum]) {
      domainStats[domainNum] = { name: `Domain ${domainNum}`, total: 0, correct: 0, percentage: 0 };
    }

    domainStats[domainNum].total += 1;

    if (!isQuestionComplete(q, selected)) {
      unattemptedCount += 1;
    } else if (isAnswerCorrect(q, selected)) {
      correctCount += 1;
      domainStats[domainNum].correct += 1;
    } else {
      wrongCount += 1;
    }
  });

  // Calculate domain percentages
  Object.keys(domainStats).forEach((key) => {
    const stat = domainStats[key];
    stat.percentage = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
  });

  const totalQuestions = questions.length;
  const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
  const isPass = scorePercentage >= 70; // Standard AWS 70% (700/1000) passing score

  return {
    totalQuestions,
    correctCount,
    wrongCount,
    unattemptedCount,
    scorePercentage,
    isPass,
    domainStats,
  };
}
