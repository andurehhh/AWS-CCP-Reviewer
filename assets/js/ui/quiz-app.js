// ==========================================================================
// QUIZ UI LAYER
// Mounts practice quiz questions, handles user selections, confirm-to-grade flow,
// keyboard shortcuts (1-5, Enter/Space), right-side explanation panel, progress bar,
// and post-quiz mistake review with explanations.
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
  isAnswerCorrect,
} from "../business/quiz-logic.js";

let allRawQuestions = [];
let questions = [];
let currentIndex = 0;
let userAnswers = {};
let confirmedQuestions = new Set();
let currentDomain = null;
let isResultsVisible = false;

const QUESTION_COUNT_STORAGE_KEY = "aws_ccp_quiz_question_count";
const DEFAULT_QUESTION_COUNT = "30";
const PREFIXES = ["1", "2", "3", "4", "5", "6"];
let selectedQuestionCount = localStorage.getItem(QUESTION_COUNT_STORAGE_KEY) || DEFAULT_QUESTION_COUNT;

function getTargetQuestionCount() {
  if (!allRawQuestions.length) return 0;
  if (selectedQuestionCount === "all") return allRawQuestions.length;
  const parsed = parseInt(selectedQuestionCount, 10);
  if (Number.isNaN(parsed) || parsed <= 0) return Math.min(30, allRawQuestions.length);
  return Math.min(parsed, allRawQuestions.length);
}

function updateQuizSubtitle() {
  if (!currentDomain || !allRawQuestions.length) return;
  const count = questions.length;
  if (count >= allRawQuestions.length) {
    mount(
      "#quiz-subtitle",
      `All ${allRawQuestions.length} Randomized Practice Questions for Domain ${currentDomain.number}.`
    );
  } else {
    mount(
      "#quiz-subtitle",
      `${count} Randomized Practice Questions sampled from ${allRawQuestions.length} verified Domain ${currentDomain.number} questions.`
    );
  }
}

function startQuizSession() {
  userAnswers = {};
  confirmedQuestions = new Set();
  currentIndex = 0;
  isResultsVisible = false;

  const shuffled = shuffleArray(allRawQuestions);
  questions = shuffled.slice(0, getTargetQuestionCount());

  const quizContainer = document.querySelector("#quiz-main-container");
  const resultsContainer = document.querySelector("#results-container");
  if (resultsContainer) {
    resultsContainer.classList.remove("is-visible");
    resultsContainer.style.display = "none";
  }
  if (quizContainer) quizContainer.style.display = "";

  updateQuizSubtitle();
  renderQuestion();
}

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

function selectOption(idx) {
  if (!questions.length || isResultsVisible) return;
  if (confirmedQuestions.has(currentIndex)) return;

  const q = questions[currentIndex];
  if (idx < 0 || idx >= q.options.length) return;

  const isMulti = isMultiSelectQuestion(q);
  const reqCount = getRequiredSelectCount(q);

  if (!isMulti) {
    userAnswers[currentIndex] = idx;
  } else {
    let currentSelection = Array.isArray(userAnswers[currentIndex]) ? [...userAnswers[currentIndex]] : [];
    if (currentSelection.includes(idx)) {
      currentSelection = currentSelection.filter((i) => i !== idx);
    } else if (currentSelection.length < reqCount) {
      currentSelection.push(idx);
    } else {
      currentSelection = [...currentSelection.slice(1), idx];
    }
    userAnswers[currentIndex] = currentSelection;
  }

  renderQuestion();
}

function confirmCurrentAnswer() {
  if (!questions.length || isResultsVisible) return;
  if (confirmedQuestions.has(currentIndex)) return;

  const q = questions[currentIndex];
  const userAns = userAnswers[currentIndex];
  if (!isQuestionComplete(q, userAns)) return;

  confirmedQuestions.add(currentIndex);
  renderQuestion();
}

function goNextOrSubmit() {
  if (!questions.length || isResultsVisible) return;
  if (!confirmedQuestions.has(currentIndex)) return;

  if (currentIndex < questions.length - 1) {
    currentIndex++;
    renderQuestion();
  } else {
    handleQuizSubmission();
  }
}

function renderQuestion() {
  if (!questions.length) return;
  const q = questions[currentIndex];
  const isMulti = isMultiSelectQuestion(q);
  const reqCount = getRequiredSelectCount(q);
  const userAns = userAnswers[currentIndex];
  const isSelectionReady = isQuestionComplete(q, userAns);
  const isConfirmed = confirmedQuestions.has(currentIndex);
  const isLastQuestion = currentIndex === questions.length - 1;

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
  const selectedIndices = isMulti
    ? Array.isArray(userAns)
      ? userAns
      : []
    : typeof userAns === "number"
      ? [userAns]
      : [];

  const optionsHtml = q.options
    .map((optionText, idx) => {
      let optionClass = "quiz-option-btn";
      const isSelected = selectedIndices.includes(idx);
      const isCorrectOpt = correctIndices.includes(idx);

      if (isConfirmed) {
        optionClass += " is-locked";
        if (isCorrectOpt) {
          optionClass += " is-correct";
        } else if (isSelected) {
          optionClass += " is-wrong";
        }
      } else if (isSelected) {
        optionClass += " is-selected";
      }

      return `
      <button type="button" class="${optionClass}" data-index="${idx}" ${isConfirmed ? 'aria-disabled="true"' : ""}>
        <span class="option-prefix">${PREFIXES[idx] || idx + 1}</span>
        <span class="option-text">${optionText}</span>
      </button>`;
    })
    .join("");

  mount("#options-list", optionsHtml);

  // Attach option click events
  const optionBtns = document.querySelectorAll("#options-list .quiz-option-btn");
  optionBtns.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      if (isConfirmed) return;
      const idx = parseInt(e.currentTarget.getAttribute("data-index"), 10);
      e.currentTarget.blur();
      selectOption(idx);
    });
  });

  // Update keyboard hints range dynamically (1-4 or 1-5)
  const hintsEl = document.querySelector("#quiz-keyboard-hints");
  if (hintsEl) {
    const maxKey = q.options.length;
    hintsEl.innerHTML = `
      <span><span class="key-pill">1</span>-<span class="key-pill">${maxKey}</span> Select option</span>
      <span><span class="key-pill">Enter</span> / <span class="key-pill">Space</span> ${isConfirmed ? (isLastQuestion ? "Finish Quiz" : "Next Question") : "Confirm Answer"}</span>
    `;
  }

  // Right-side explanation panel
  const explanationEl = document.querySelector("#explanation-panel");
  if (explanationEl) {
    explanationEl.classList.remove("is-placeholder", "is-visible", "is-result-correct", "is-result-wrong");

    if (isConfirmed) {
      const correct = isAnswerCorrect(q, userAns);
      explanationEl.classList.add("is-visible", correct ? "is-result-correct" : "is-result-wrong");
      const formattedExp = (q.explanation || "").replace(/\n/g, "<br><br>");
      const verdictHtml = correct
        ? `<div class="explanation-verdict is-correct">&#10003; Correct</div>`
        : `<div class="explanation-verdict is-wrong">&#10007; Incorrect</div>`;
      const nextStepText = isLastQuestion
        ? `Press <span class="key-pill">Enter</span> or <span class="key-pill">Space</span> to finish and review your results.`
        : `Press <span class="key-pill">Enter</span> or <span class="key-pill">Space</span> for the next question.`;

      explanationEl.innerHTML = `
        ${verdictHtml}
        <div class="explanation-title">&#128161; Explanation</div>
        <p class="explanation-body">${formattedExp}</p>
        <div class="explanation-next-hint">${nextStepText}</div>`;
    } else {
      explanationEl.classList.add("is-placeholder");
      const promptMsg = isSelectionReady
        ? `Option${isMulti ? "s" : ""} selected! Click <strong>Confirm Answer</strong> or press <span class="key-pill">Enter</span> / <span class="key-pill">Space</span> to check your answer and reveal the explanation.`
        : `Choose ${isMulti ? `<strong>${reqCount} options</strong>` : "an option"} using keys <span class="key-pill">1</span>-<span class="key-pill">${q.options.length}</span> or by clicking, then confirm to view the explanation here.`;

      explanationEl.innerHTML = `
        <div class="explanation-title">&#128161; Explanation</div>
        <p class="explanation-body">${promptMsg}</p>`;
    }
  }

  // Navigation button states
  const prevBtn = document.querySelector("#prev-btn");
  const confirmBtn = document.querySelector("#confirm-btn");
  const nextBtn = document.querySelector("#next-btn");
  const submitBtn = document.querySelector("#submit-btn");

  if (prevBtn) prevBtn.disabled = currentIndex === 0;

  if (!isConfirmed) {
    if (confirmBtn) {
      confirmBtn.style.display = "inline-flex";
      confirmBtn.disabled = !isSelectionReady;
      confirmBtn.title = isSelectionReady
        ? "Confirm your answer (Enter or Space)"
        : `Select ${isMulti ? `${reqCount} options` : "an option"} first`;
    }
    if (nextBtn) nextBtn.style.display = "none";
    if (submitBtn) submitBtn.style.display = "none";
  } else {
    if (confirmBtn) confirmBtn.style.display = "none";
    if (isLastQuestion) {
      if (nextBtn) nextBtn.style.display = "none";
      if (submitBtn) {
        submitBtn.style.display = "inline-flex";
        submitBtn.disabled = false;
      }
    } else {
      if (nextBtn) {
        nextBtn.style.display = "inline-flex";
        nextBtn.disabled = false;
      }
      if (submitBtn) submitBtn.style.display = "none";
    }
  }
}

function getConfirmedAnswersMap() {
  const confirmedMap = {};
  confirmedQuestions.forEach((idx) => {
    confirmedMap[idx] = userAnswers[idx];
  });
  return confirmedMap;
}

function formatAnswerIndices(q, ansValue) {
  if (ansValue === undefined || ansValue === null) return "Unanswered";
  const indices = Array.isArray(ansValue) ? [...ansValue].sort((a, b) => a - b) : [ansValue];
  if (!indices.length) return "Unanswered";
  return indices.map((i) => `${PREFIXES[i] || i + 1}. ${q.options[i] || ""}`).join(" | ");
}

function buildReviewItemsHtml(confirmedAnswers, filter) {
  const items = questions
    .map((q, idx) => {
      const selected = confirmedAnswers[idx];
      const isComplete = isQuestionComplete(q, selected);
      const isCorrect = isComplete && isAnswerCorrect(q, selected);
      const status = !isComplete ? "unanswered" : isCorrect ? "correct" : "wrong";
      return { q, idx, selected, isCorrect, status };
    })
    .filter((item) => {
      if (filter === "wrong") return item.status !== "correct";
      if (filter === "correct") return item.status === "correct";
      return true;
    });

  if (!items.length) {
    const emptyMsg =
      filter === "wrong"
        ? "&#127881; Perfect score! You didn't miss any questions."
        : "No questions match this filter.";
    return `<div class="review-empty-state">${emptyMsg}</div>`;
  }

  return items
    .map(({ q, idx, selected, isCorrect, status }) => {
      const userSelectedText = formatAnswerIndices(q, selected);
      const correctAnswerText = formatAnswerIndices(q, q.answer);
      const formattedExp = (q.explanation || "").replace(/\n/g, "<br><br>");
      const statusLabel =
        status === "correct" ? "Correct" : status === "wrong" ? "Incorrect" : "Unanswered";
      const statusClass =
        status === "correct" ? "is-correct" : status === "wrong" ? "is-wrong" : "is-unanswered";
      const userRowClass =
        status === "correct" ? "is-user-correct" : status === "wrong" ? "is-user-wrong" : "";

      return `
        <article class="quiz-review-item ${statusClass}">
          <div class="review-item-header">
            <span class="review-item-meta">Question ${idx + 1} &middot; ${q.topic || "Domain Practice"}</span>
            <span class="review-status-pill ${statusClass}">${statusLabel}</span>
          </div>
          <p class="review-question-text">${q.question}</p>
          <div class="review-answers">
            <div class="review-answer-row ${userRowClass}">
              <strong>Your Answer:</strong> ${userSelectedText}
            </div>
            ${
              !isCorrect
                ? `<div class="review-answer-row is-correct-answer">
                    <strong>Correct Answer:</strong> ${correctAnswerText}
                  </div>`
                : ""
            }
          </div>
          <div class="review-explanation">
            <strong>&#128161; Explanation</strong>
            ${formattedExp}
          </div>
        </article>`;
    })
    .join("");
}

function handleQuizSubmission(e) {
  if (e) e.preventDefault();
  if (!questions || !questions.length) return;

  const confirmedAnswers = getConfirmedAnswersMap();
  const answeredCount = questions.filter((q, idx) => isQuestionComplete(q, confirmedAnswers[idx])).length;
  const total = questions.length;
  const unansweredCount = total - answeredCount;

  if (unansweredCount > 0) {
    const msg = `You have ${unansweredCount} unanswered questions out of ${total}.\nAre you sure you want to submit and view your score?`;
    if (!confirm(msg)) return;
  }

  renderResults();
}

function renderResults() {
  const confirmedAnswers = getConfirmedAnswersMap();
  const results = calculateQuizResults(questions, confirmedAnswers);
  const missedCount = results.wrongCount + results.unattemptedCount;
  let activeFilter = missedCount > 0 ? "wrong" : "all";

  isResultsVisible = true;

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
        <button type="button" class="quiz-btn quiz-btn--primary" id="retake-btn">&#8634; Retake Practice Quiz</button>
        <a class="quiz-btn" href="${currentDomain ? currentDomain.reviewerHref : "../index.html"}">&larr; Back to Domain Reviewer</a>
      </div>

      <section class="quiz-review-section" aria-label="Question Review">
        <div class="quiz-review-header">
          <h3>Review Your Answers &amp; Explanations</h3>
          <div class="review-filter-bar" role="tablist" aria-label="Filter reviewed questions">
            <button type="button" class="review-filter-btn ${activeFilter === "wrong" ? "is-active" : ""}" data-filter="wrong">
              Missed (${missedCount})
            </button>
            <button type="button" class="review-filter-btn ${activeFilter === "all" ? "is-active" : ""}" data-filter="all">
              All (${results.totalQuestions})
            </button>
            <button type="button" class="review-filter-btn ${activeFilter === "correct" ? "is-active" : ""}" data-filter="correct">
              Correct (${results.correctCount})
            </button>
          </div>
        </div>
        <div class="quiz-review-list" id="quiz-review-list">
          ${buildReviewItemsHtml(confirmedAnswers, activeFilter)}
        </div>
      </section>`;

    const filterBtns = resultsContainer.querySelectorAll(".review-filter-btn");
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-filter") || "all";
        filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
        mount("#quiz-review-list", buildReviewItemsHtml(confirmedAnswers, activeFilter));
      });
    });

    document.querySelector("#retake-btn")?.addEventListener("click", () => {
      startQuizSession();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function initKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    if (isResultsVisible || !questions.length) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const activeEl = document.activeElement;
    if (activeEl && ["INPUT", "SELECT", "TEXTAREA"].includes(activeEl.tagName)) return;
    if (activeEl && activeEl.closest(".navbar")) return;

    // Number keys 1-6 (top row & numpad) to select options
    if (/^[1-6]$/.test(e.key)) {
      const optIdx = parseInt(e.key, 10) - 1;
      const q = questions[currentIndex];
      if (q && optIdx < q.options.length) {
        e.preventDefault();
        selectOption(optIdx);
      }
      return;
    }

    // Enter or Space: confirm selected answer first, then press again to advance
    if (e.key === "Enter" || e.code === "Space") {
      e.preventDefault();
      if (activeEl && activeEl.tagName === "BUTTON") {
        activeEl.blur();
      }
      if (!confirmedQuestions.has(currentIndex)) {
        confirmCurrentAnswer();
      } else {
        goNextOrSubmit();
      }
    }
  });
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
  document.querySelector("#prev-btn")?.addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (currentIndex > 0) {
      currentIndex--;
      renderQuestion();
    }
  });

  document.querySelector("#confirm-btn")?.addEventListener("click", (e) => {
    e.currentTarget.blur();
    confirmCurrentAnswer();
  });

  document.querySelector("#next-btn")?.addEventListener("click", (e) => {
    e.currentTarget.blur();
    goNextOrSubmit();
  });

  document.querySelector("#submit-btn")?.addEventListener("click", handleQuizSubmission);

  const countSelect = document.querySelector("#question-count-select");
  if (countSelect) {
    const validValues = Array.from(countSelect.options).map((opt) => opt.value);
    if (!validValues.includes(selectedQuestionCount)) {
      selectedQuestionCount = DEFAULT_QUESTION_COUNT;
    }
    countSelect.value = selectedQuestionCount;

    countSelect.addEventListener("change", (e) => {
      const nextVal = e.target.value;
      e.target.blur();

      if (confirmedQuestions.size > 0 && !isResultsVisible) {
        if (!confirm("Changing the number of questions will start a new quiz session. Continue?")) {
          e.target.value = selectedQuestionCount;
          return;
        }
      }

      selectedQuestionCount = nextVal;
      localStorage.setItem(QUESTION_COUNT_STORAGE_KEY, selectedQuestionCount);
      if (allRawQuestions.length) {
        startQuizSession();
      }
    });
  }

  initKeyboardShortcuts();

  // Fetch JSON question bank & sample chosen number of questions
  try {
    allRawQuestions = await fetchQuizQuestions(domainId);
    if (countSelect) {
      const allOpt = countSelect.querySelector('option[value="all"]');
      if (allOpt) allOpt.textContent = `All (${allRawQuestions.length})`;
      Array.from(countSelect.options).forEach((opt) => {
        if (opt.value !== "all" && parseInt(opt.value, 10) > allRawQuestions.length) {
          opt.disabled = true;
        }
      });
    }
    startQuizSession();
  } catch (error) {
    console.error("Error loading quiz questions:", error);
    mount(
      "#quiz-main-container",
      `<div class="exam-tip"><p>Failed to load quiz questions. Please ensure the website is served via a local web server (e.g. Live Server or Python HTTP server).</p></div>`
    );
  }
}

document.addEventListener("DOMContentLoaded", initQuiz);
