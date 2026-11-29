// ==========================================================================
// MOCK EXAM UI LAYER
// 65-question weighted exam sampler, 90-minute timer, 65-pill navigator grid,
// auto-submit on timeout, and diagnostic score report by domain.
// Supports both regulated 4-option single-choice and 5-option "Choose TWO" multi-choice questions.
// ==========================================================================

import { domains, navLinks, mockExam } from "../data/site-data.js";
import { renderNavLinks } from "../business/site-logic.js";
import { getAdjustedNavLinks, initNavToggle } from "./shared-nav.js";
import { fetchQuizQuestions } from "../data/quiz-data.js";
import {
  isMultiSelectQuestion,
  getRequiredSelectCount,
  isQuestionComplete,
  isAnswerCorrect,
} from "../business/quiz-logic.js";
import {
  buildWeightedMockExam,
  formatTimeRemaining,
  calculateMockExamResults,
} from "../business/mock-exam-logic.js";

let questions = [];
let currentIndex = 0;
let userAnswers = {};
let flaggedQuestions = new Set();
let timerInterval = null;
let secondsRemaining = 90 * 60; // 90 Minutes
let isExamSubmitted = false;

const PREFIXES = ["A", "B", "C", "D", "E", "F"];

function mount(selector, html) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = html;
}

function updateTimerDisplay() {
  const timerEl = document.querySelector("#exam-timer");
  if (!timerEl) return;

  timerEl.textContent = `⏱️ ${formatTimeRemaining(secondsRemaining)}`;

  if (secondsRemaining <= 300) {
    timerEl.classList.add("is-warning");
  } else {
    timerEl.classList.remove("is-warning");
  }
}

function startExamTimer() {
  clearInterval(timerInterval);
  updateTimerDisplay();

  timerInterval = setInterval(() => {
    if (secondsRemaining <= 0) {
      clearInterval(timerInterval);
      handleMockExamSubmission(true); // Auto-submit on timeout
    } else {
      secondsRemaining--;
      updateTimerDisplay();
    }
  }, 1000);
}

function renderNavigatorGrid() {
  const navGridEl = document.querySelector("#navigator-grid");
  if (!navGridEl) return;

  let gridHtml = "";
  questions.forEach((q, idx) => {
    const isCurrent = idx === currentIndex;
    const isAnswered = isQuestionComplete(q, userAnswers[idx]);
    const isFlagged = flaggedQuestions.has(idx);

    let classes = "nav-pill";
    if (isCurrent) classes += " is-current";
    if (isAnswered) classes += " is-answered";
    if (isFlagged) classes += " is-flagged";

    gridHtml += `<button class="${classes}" data-index="${idx}">${idx + 1}</button>`;
  });

  navGridEl.innerHTML = gridHtml;

  navGridEl.querySelectorAll(".nav-pill").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const idx = parseInt(e.currentTarget.getAttribute("data-index"), 10);
      currentIndex = idx;
      renderQuestion();
    });
  });
}

function renderQuestion() {
  if (!questions.length) return;
  const q = questions[currentIndex];
  const isMulti = isMultiSelectQuestion(q);
  const reqCount = getRequiredSelectCount(q);
  const userAns = userAnswers[currentIndex];
  const isFlagged = flaggedQuestions.has(currentIndex);

  // Update header progress text
  mount("#exam-progress-text", `Question ${currentIndex + 1} of ${questions.length}`);

  // Flag button state
  const flagBtn = document.querySelector("#flag-btn");
  if (flagBtn) {
    flagBtn.classList.toggle("is-flagged", isFlagged);
    flagBtn.innerHTML = isFlagged ? "&#9873; Flagged" : "&#9872; Flag for Review";
  }

  // Question header & text
  const domainObj = domains.find((d) => d.number === q.domain);
  const domainTitle = domainObj ? `Domain ${q.domain}: ${domainObj.name}` : `Domain ${q.domain}`;
  const multiBadge = isMulti
    ? ` &middot; <span style="color: var(--color-cobalt); font-weight: 700;">Select ${reqCount} options</span>`
    : "";
  mount("#question-badge", `Question ${currentIndex + 1} of ${questions.length} &middot; ${domainTitle}${multiBadge}`);
  mount("#question-text", q.question);

  // Options (4 options for single-choice; 5 options when Choose TWO is applicable)
  const selectedIndices = isMulti ? (Array.isArray(userAns) ? userAns : []) : (typeof userAns === "number" ? [userAns] : []);

  const optionsHtml = q.options
    .map((optionText, idx) => {
      let optionClass = "quiz-option-btn";
      if (selectedIndices.includes(idx)) {
        optionClass += " is-selected";
      }

      return `
      <button class="${optionClass}" data-index="${idx}">
        <span class="option-prefix">${PREFIXES[idx] || idx + 1}</span>
        <span>${optionText}</span>
      </button>`;
    })
    .join("");

  mount("#options-list", optionsHtml);

  // Option selection clicks
  const optionBtns = document.querySelectorAll("#options-list .quiz-option-btn");
  optionBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (isExamSubmitted) return;
      const idx = parseInt(e.currentTarget.getAttribute("data-index"), 10);

      if (!isMulti) {
        userAnswers[currentIndex] = idx;
      } else {
        let currentSelection = Array.isArray(userAnswers[currentIndex]) ? [...userAnswers[currentIndex]] : [];
        if (currentSelection.includes(idx)) {
          currentSelection = currentSelection.filter((i) => i !== idx);
        } else if (currentSelection.length < reqCount) {
          currentSelection.push(idx);
        } else {
          currentSelection = [currentSelection[currentSelection.length - 1], idx];
        }
        userAnswers[currentIndex] = currentSelection;
      }

      renderQuestion();
      renderNavigatorGrid();
    });
  });

  // Navigation button states
  const prevBtn = document.querySelector("#prev-btn");
  const nextBtn = document.querySelector("#next-btn");
  const submitBtn = document.querySelector("#submit-btn");

  if (prevBtn) prevBtn.disabled = currentIndex === 0;

  if (nextBtn) {
    if (currentIndex === questions.length - 1) {
      nextBtn.style.display = "none";
      if (submitBtn) {
        submitBtn.style.display = "inline-flex";
      }
    } else {
      nextBtn.style.display = "inline-flex";
      if (submitBtn) submitBtn.style.display = "none";
    }
  }

  renderNavigatorGrid();
}

function handleMockExamSubmission(isTimeout = false) {
  if (isExamSubmitted) return;

  const answeredCount = questions.filter((q, idx) => isQuestionComplete(q, userAnswers[idx])).length;
  const total = questions.length;
  const unansweredCount = total - answeredCount;

  if (!isTimeout) {
    let msg = `Are you sure you want to submit your Full Mock Exam?`;
    if (unansweredCount > 0) {
      msg = `You have ${unansweredCount} unanswered or incomplete questions out of ${total}.\nAre you sure you want to submit and generate your final score report?`;
    }
    if (!confirm(msg)) return;
  }

  isExamSubmitted = true;
  clearInterval(timerInterval);
  renderResults(isTimeout);
}

function formatAnswerIndices(q, ansValue) {
  if (ansValue === undefined || ansValue === null) return "Unanswered";
  const indices = Array.isArray(ansValue) ? [...ansValue].sort((a, b) => a - b) : [ansValue];
  if (!indices.length) return "Unanswered";
  return indices
    .map((i) => `${PREFIXES[i] || i + 1}. ${q.options[i] || ""}`)
    .join(" | ");
}

function renderResults(isTimeout) {
  const results = calculateMockExamResults(questions, userAnswers);

  const mainContainer = document.querySelector("#mock-exam-main-container");
  const resultsContainer = document.querySelector("#results-container");

  if (mainContainer) mainContainer.style.display = "none";

  if (resultsContainer) {
    resultsContainer.style.display = "block";

    const badgeClass = results.isPass ? "is-pass" : "is-fail";
    const statusText = results.isPass ? "CONGRATULATIONS! EXAM PASSED! &#127881;" : "KEEP PRACTICING &#127919;";
    const timeSpentSecs = 90 * 60 - secondsRemaining;
    const formattedTimeSpent = formatTimeRemaining(timeSpentSecs);

    // Build Domain Diagnostics HTML
    let domainDiagHtml = "";
    Object.keys(results.domainStats).forEach((domNum) => {
      const stat = results.domainStats[domNum];
      domainDiagHtml += `
        <div class="domain-stat-item">
          <div class="domain-stat-label">
            <span>Domain ${domNum}: ${stat.name}</span>
            <span>${stat.correct} / ${stat.total} (${stat.percentage}%)</span>
          </div>
          <div class="domain-progress-track">
            <div class="domain-progress-fill d-${domNum}" style="width: ${stat.percentage}%;"></div>
          </div>
        </div>`;
    });

    // Build Detailed Review List HTML
    let reviewListHtml = "";
    questions.forEach((q, idx) => {
      const selected = userAnswers[idx];
      const isCorrect = isAnswerCorrect(q, selected);
      const userSelectedText = formatAnswerIndices(q, selected);
      const correctAnswerText = formatAnswerIndices(q, q.answer);
      const formattedExp = (q.explanation || "").replace(/\n/g, "<br><br>");

      reviewListHtml += `
        <div class="review-item">
          <div class="review-item-header">
            <strong>Q${idx + 1}. Domain ${q.domain} &middot; ${q.topic || "Exam Topic"}</strong>
            <span class="review-status-pill ${isCorrect ? "correct" : "wrong"}">${isCorrect ? "Correct" : "Incorrect"}</span>
          </div>
          <p style="margin: 0.5rem 0; font-weight: 700;">${q.question}</p>
          <p style="margin: 0.25rem 0; color: ${isCorrect ? "#107C41" : "var(--color-red)"}; font-size: 0.95rem;">Your Answer: ${userSelectedText}</p>
          ${!isCorrect ? `<p style="margin: 0.25rem 0; color: #107C41; font-weight: 700; font-size: 0.95rem;">Correct Answer: ${correctAnswerText}</p>` : ""}
          <div class="card-takeaway" style="margin-top: 0.5rem;">
            <strong>Explanation</strong><br>
            ${formattedExp}
          </div>
        </div>`;
    });

    resultsContainer.innerHTML = `
      <div class="results-header-box">
        <div class="results-score-badge ${badgeClass}">${results.scorePercentage}%</div>
        <h2>${statusText}</h2>
        <p>${isTimeout ? "⏰ Time expired! Your exam was automatically submitted." : "Full 65-question AWS Certified Cloud Practitioner diagnostic score report."}</p>
        <p style="font-size: 0.95rem; color: var(--color-slate-soft); margin-top: 0.5rem;">Time Spent: ${formattedTimeSpent} &middot; Passing Score Benchmark: 70%</p>
      </div>

      <div class="results-stats-grid">
        <div class="stat-card">
          <div class="stat-val" style="color: #107C41;">${results.correctCount}</div>
          <div class="stat-lbl">Correct</div>
        </div>
        <div class="stat-card">
          <div class="stat-val" style="color: var(--color-red);">${results.wrongCount}</div>
          <div class="stat-lbl">Incorrect</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${results.unattemptedCount}</div>
          <div class="stat-lbl">Unattempted</div>
        </div>
        <div class="stat-card">
          <div class="stat-val">${results.totalQuestions}</div>
          <div class="stat-lbl">Total Questions</div>
        </div>
      </div>

      <div class="domain-diagnostics">
        <h3>Domain Breakdown & Performance Analysis</h3>
        ${domainDiagHtml}
      </div>

      <div style="margin: 2rem 0; display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
        <button class="quiz-btn quiz-btn--primary" id="retake-mock-btn">&#8634; Take Another Mock Exam</button>
        <a class="quiz-btn" href="../index.html">&larr; Return to Dashboard</a>
      </div>

      <div class="exam-review-list">
        <h3 style="font-family: var(--font-display); text-transform: uppercase; margin-bottom: 1rem;">Detailed Question Review & Explanations</h3>
        ${reviewListHtml}
      </div>`;

    document.querySelector("#retake-mock-btn")?.addEventListener("click", () => {
      window.location.reload();
    });
  }
}

async function initMockExam() {
  // Mount navbar
  const adjustedNav = getAdjustedNavLinks(navLinks, true);
  mount("#navbar-links", renderNavLinks(adjustedNav));
  initNavToggle();

  // Controls
  document.querySelector("#prev-btn")?.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  });

  document.querySelector("#next-btn")?.addEventListener("click", () => {
    if (currentIndex < questions.length - 1) {
      currentIndex++;
      renderQuestion();
    }
  });

  document.querySelector("#flag-btn")?.addEventListener("click", () => {
    if (flaggedQuestions.has(currentIndex)) {
      flaggedQuestions.delete(currentIndex);
    } else {
      flaggedQuestions.add(currentIndex);
    }
    renderQuestion();
  });

  document.querySelector("#submit-btn")?.addEventListener("click", () => handleMockExamSubmission(false));

  // Fetch all 4 domain banks in parallel
  try {
    const [d1Bank, d2Bank, d3Bank, d4Bank] = await Promise.all([
      fetchQuizQuestions("domain-1").catch(() => []),
      fetchQuizQuestions("domain-2").catch(() => []),
      fetchQuizQuestions("domain-3").catch(() => []),
      fetchQuizQuestions("domain-4").catch(() => []),
    ]);

    questions = buildWeightedMockExam({ d1Bank, d2Bank, d3Bank, d4Bank });
    startExamTimer();
    renderQuestion();
  } catch (error) {
    console.error("Error loading mock exam questions:", error);
    mount(
      "#mock-exam-main-container",
      `<div class="exam-tip"><p>Failed to build mock exam. Please ensure the website is served via a local web server (e.g. Live Server or GitHub Pages).</p></div>`
    );
  }
}

document.addEventListener("DOMContentLoaded", initMockExam);
