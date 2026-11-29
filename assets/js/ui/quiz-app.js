// ==========================================================================
// QUIZ UI LAYER
// Mounts practice quiz questions, handles user selections, instant grading, explanation toggling,
// progress bar, and score results summary.
// Supports both regulated 4-option single-choice and 5-option "Choose TWO" multi-choice questions.
// ==========================================================================

import { domains, navLinks } from "../data/site-data.js";
import { renderNavLinks } from "../business/site-logic.js";
import { getAdjustedNavLinks, initNavToggle } from "./shared-nav.js";
import { fetchQuizQuestions } from "../data/quiz-data.js";
import {
  calculateQuizResults,
  shuffleArray,
  isMultiSelectQuestion,
  getRequiredSelectCount,
  isQuestionComplete,
} from "../business/quiz-logic.js";

let allRawQuestions = [];
let questions = [];
let currentIndex = 0;
let userAnswers = {};
let currentDomain = null;

const QUESTIONS_PER_QUIZ = 30;
const PREFIXES = ["A", "B", "C", "D", "E", "F"];

function mount(selector, html) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = html;
}

function updateProgressBar() {
  const total = questions.length;
  if (!total) return;

  mount("#progress-text", `Question ${currentIndex + 1} of ${total}`);
  const fillEl = document.querySelector("#progress-fill");
  if (fillEl) fillEl.style.width = `${((currentIndex + 1) / total) * 100}%`;
}

function renderQuestion() {
  if (!questions.length) return;
  const q = questions[currentIndex];
  const isMulti = isMultiSelectQuestion(q);
  const reqCount = getRequiredSelectCount(q);
  const userAns = userAnswers[currentIndex];
  const hasAnswered = isQuestionComplete(q, userAns);

  updateProgressBar();

  // Question header & text
  const multiBadge = isMulti
    ? ` &middot; <span style="color: var(--color-cobalt); font-weight: 700;">Select ${reqCount} options</span>`
    : "";
  mount(
    "#question-badge",
    `Question ${currentIndex + 1} of ${questions.length} &middot; ${q.topic || "Domain Practice"}${multiBadge}`
  );
  mount("#question-text", q.question);

  // Render options (4 options for single-choice; 5 options when Choose TWO is applicable)
  const correctIndices = isMulti ? q.answer : [q.answer];
  const selectedIndices = isMulti ? (Array.isArray(userAns) ? userAns : []) : (typeof userAns === "number" ? [userAns] : []);

  const optionsHtml = q.options
    .map((optionText, idx) => {
      let optionClass = "quiz-option-btn";
      const isSelected = selectedIndices.includes(idx);
      const isCorrectOpt = correctIndices.includes(idx);

      if (hasAnswered) {
        if (isCorrectOpt) {
          optionClass += " is-correct";
        } else if (isSelected) {
          optionClass += " is-wrong";
        }
      } else if (isSelected) {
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

  // Attach option click events
  const optionBtns = document.querySelectorAll("#options-list .quiz-option-btn");
  optionBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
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
          // Replace oldest selection if user clicks a different option after grading
          currentSelection = [currentSelection[currentSelection.length - 1], idx];
        }
        userAnswers[currentIndex] = currentSelection;
      }
      renderQuestion();
    });
  });

  // Explanation panel (shows once full required answer count is selected)
  const explanationEl = document.querySelector("#explanation-panel");
  if (explanationEl) {
    if (hasAnswered) {
      explanationEl.classList.add("is-visible");
      const formattedExp = (q.explanation || "").replace(/\n/g, "<br><br>");
      explanationEl.innerHTML = `
        <div class="explanation-title">&#128161; Explanation</div>
        <p>${formattedExp}</p>`;
    } else {
      explanationEl.classList.remove("is-visible");
      explanationEl.innerHTML = "";
    }
  }

  // Navigation button states (Disable Next & Submit until current question is answered)
  const prevBtn = document.querySelector("#prev-btn");
  const nextBtn = document.querySelector("#next-btn");
  const submitBtn = document.querySelector("#submit-btn");

  if (prevBtn) prevBtn.disabled = currentIndex === 0;

  if (nextBtn) {
    if (currentIndex === questions.length - 1) {
      nextBtn.style.display = "none";
      if (submitBtn) {
        submitBtn.style.display = "inline-flex";
        submitBtn.disabled = !hasAnswered;
        submitBtn.title = hasAnswered ? "" : "Select required answer(s) to submit your quiz";
      }
    } else {
      nextBtn.style.display = "inline-flex";
      nextBtn.disabled = !hasAnswered;
      nextBtn.title = hasAnswered ? "" : "Select required answer(s) to unlock Next";
      if (submitBtn) submitBtn.style.display = "none";
    }
  }
}

function handleQuizSubmission(e) {
  if (e) e.preventDefault();
  if (!questions || !questions.length) return;

  const answeredCount = questions.filter((q, idx) => isQuestionComplete(q, userAnswers[idx])).length;
  const total = questions.length;
  const unansweredCount = total - answeredCount;

  let msg = `Are you sure you want to submit your practice quiz?`;
  if (unansweredCount > 0) {
    msg = `You have ${unansweredCount} unanswered questions out of ${total}.\nAre you sure you want to submit and view your score?`;
  }

  if (confirm(msg)) {
    renderResults();
  }
}

function renderResults() {
  const results = calculateQuizResults(questions, userAnswers);

  const quizContainer = document.querySelector("#quiz-main-container");
  const resultsContainer = document.querySelector("#results-container");

  if (quizContainer) quizContainer.style.display = "none";

  if (resultsContainer) {
    resultsContainer.classList.add("is-visible");
    resultsContainer.style.display = "block";

    const badgeClass = results.isPass ? "is-pass" : "is-fail";
    const statusText = results.isPass ? "PASSED! &#127881;" : "KEEP PRACTICING &#127919;";

    resultsContainer.innerHTML = `
      <div class="results-badge ${badgeClass}">${results.scorePercentage}%</div>
      <h2>${statusText}</h2>
      <p>Passing score benchmark is 70% for the CLF-C02 practice exam.</p>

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

      <div style="margin-top: 2rem; display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap;">
        <button class="quiz-btn quiz-btn--primary" id="retake-btn">&#8634; Retake Practice Quiz</button>
        <a class="quiz-btn" href="${currentDomain ? currentDomain.reviewerHref : '../index.html'}">&larr; Back to Domain Reviewer</a>
      </div>`;

    document.querySelector("#retake-btn")?.addEventListener("click", () => {
      userAnswers = {};
      currentIndex = 0;
      const shuffled = shuffleArray(allRawQuestions);
      questions = shuffled.slice(0, Math.min(QUESTIONS_PER_QUIZ, shuffled.length));
      if (resultsContainer) resultsContainer.style.display = "none";
      if (quizContainer) quizContainer.style.display = "block";
      renderQuestion();
    });
  }
}

async function initQuiz() {
  const domainId = window.DOMAIN_ID || "domain-1";
  currentDomain = domains.find((d) => d.id === domainId);

  if (currentDomain) {
    document.title = `${currentDomain.name} Practice Quiz - AWS CCP Reviewer`;
    document.documentElement.style.setProperty(
      "--domain-accent-color",
      `var(--color-domain-${currentDomain.number})`
    );
    mount("#quiz-title", `${currentDomain.name} Practice Quiz`);
    mount("#quiz-subtitle", `30 Randomized Practice Questions for Domain ${currentDomain.number}.`);
  }

  // Mount navbar
  const adjustedNav = getAdjustedNavLinks(navLinks, true);
  mount("#navbar-links", renderNavLinks(adjustedNav));
  initNavToggle();

  // Attach control listeners
  document.querySelector("#prev-btn")?.addEventListener("click", () => {
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  });

  document.querySelector("#next-btn")?.addEventListener("click", () => {
    if (
      currentIndex < questions.length - 1 &&
      isQuestionComplete(questions[currentIndex], userAnswers[currentIndex])
    ) {
      currentIndex++;
      renderQuestion();
    }
  });

  document.querySelector("#submit-btn")?.addEventListener("click", handleQuizSubmission);

  // Fetch JSON question bank & sample 30 questions
  try {
    allRawQuestions = await fetchQuizQuestions(domainId);
    if (currentDomain) {
      mount(
        "#quiz-subtitle",
        `30 Randomized Practice Questions sampled from ${allRawQuestions.length} verified Domain ${currentDomain.number} questions.`
      );
    }
    const shuffled = shuffleArray(allRawQuestions);
    questions = shuffled.slice(0, Math.min(QUESTIONS_PER_QUIZ, shuffled.length));
    renderQuestion();
  } catch (error) {
    console.error("Error loading quiz questions:", error);
    mount(
      "#quiz-main-container",
      `<div class="exam-tip"><p>Failed to load quiz questions. Please ensure the website is served via a local web server (e.g. Live Server or Python HTTP server).</p></div>`
    );
  }
}

document.addEventListener("DOMContentLoaded", initQuiz);
