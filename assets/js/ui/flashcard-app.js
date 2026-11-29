// ==========================================================================
// FLASHCARD UI LAYER
// Interactive 3D card flipper, deck navigation, filtering, and keyboard shortcuts.
// ==========================================================================

import { domains, navLinks } from "../data/site-data.js";
import { renderNavLinks } from "../business/site-logic.js";
import { getAdjustedNavLinks, initNavToggle } from "./shared-nav.js";
import { fetchAllFlashcards } from "../data/flashcard-data.js";
import {
  shuffleDeck,
  filterDeck,
  extractCategories,
  getNextIndex,
  getPrevIndex,
} from "../business/flashcard-logic.js";

let allCards = [];
let activeDeck = [];
let currentIndex = 0;
let isFlipped = false;

function mount(selector, html) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = html;
}

function updateCategoryDropdown() {
  const categorySelect = document.querySelector("#category-select");
  if (!categorySelect) return;

  const currentDomainFilter = document.querySelector("#domain-select")?.value || "all";
  const domainFilteredCards = filterDeck(allCards, { domainFilter: currentDomainFilter, categoryFilter: "all" });
  const categories = extractCategories(domainFilteredCards);

  const selectedCategory = categorySelect.value || "all";

  let optionsHtml = `<option value="all">All Categories (${domainFilteredCards.length})</option>`;
  categories.forEach((cat) => {
    const count = domainFilteredCards.filter((c) => c.category === cat).length;
    optionsHtml += `<option value="${cat}">${cat} (${count})</option>`;
  });

  categorySelect.innerHTML = optionsHtml;
  if (categories.includes(selectedCategory)) {
    categorySelect.value = selectedCategory;
  } else {
    categorySelect.value = "all";
  }
}

function applyFilters() {
  const domainFilter = document.querySelector("#domain-select")?.value || "all";
  const categoryFilter = document.querySelector("#category-select")?.value || "all";

  activeDeck = filterDeck(allCards, { domainFilter, categoryFilter });
  currentIndex = 0;
  isFlipped = false;
  renderCard();
}

function renderCard() {
  const cardElement = document.querySelector("#flashcard-card");
  const counterElement = document.querySelector("#deck-counter");
  const prevBtn = document.querySelector("#prev-card-btn");
  const nextBtn = document.querySelector("#next-card-btn");

  if (!cardElement) return;

  // Unflip card when rendering new index
  cardElement.classList.toggle("is-flipped", isFlipped);

  if (!activeDeck || !activeDeck.length) {
    cardElement.innerHTML = `
      <div class="card-face card-face--front" style="justify-content: center; text-align: center;">
        <p style="font-size: 1.2rem; color: var(--color-fg-muted);">No flashcards match the selected filters.</p>
        <p style="font-size: 0.9rem; color: var(--color-accent); margin-top: 0.5rem;">Try changing your domain or category selection.</p>
      </div>`;
    if (counterElement) counterElement.textContent = "0 of 0";
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    return;
  }

  const card = activeDeck[currentIndex];
  const domainObj = domains.find((d) => d.number === card.domain);
  const domainLabel = domainObj ? `Domain ${card.domain}: ${domainObj.name}` : `Domain ${card.domain}`;
  const showMode = document.querySelector("#mode-select")?.value || "term";

  const isScenarioTerm = (card.term || "").length > 75;
  const termFontSize = isScenarioTerm ? " style=\"font-size: 1.35rem; line-height: 1.45;\"" : "";
  const formattedDef = (card.definition || "").replace(/\n\n/g, "<br><br>");
  const termMarkup = `<div class="card-body-front"><div class="card-term"${termFontSize}>${card.term}</div></div>`;
  const definitionMarkup = `
    <div style="overflow-y: auto; max-height: 280px; padding-right: 0.25rem;">
      <p class="card-definition" style="font-size: 1.05rem;">${formattedDef}</p>
      ${
        card.keyTakeaway
          ? `<div class="card-takeaway">
              <strong>&#9889; High-Yield Exam Takeaway</strong>
              ${card.keyTakeaway}
            </div>`
          : ""
      }
    </div>`;

  const isTermFirst = showMode === "term";
  const frontContent = isTermFirst ? termMarkup : definitionMarkup;
  const backContent = isTermFirst ? definitionMarkup : termMarkup;

  const frontHint = isTermFirst
    ? `Click or press <span class="key-pill">Space</span> to reveal definition`
    : `Click or press <span class="key-pill">Space</span> to reveal term`;

  const backHint = isTermFirst
    ? `Click or press <span class="key-pill">Space</span> to reveal term`
    : `Click or press <span class="key-pill">Space</span> to reveal definition`;

  cardElement.innerHTML = `
    <!-- Front Face -->
    <div class="card-face card-face--front" data-domain="${card.domain}">
      <div class="card-meta">
        <span class="card-domain-badge">Domain ${card.domain}</span>
        <span class="card-category-badge">${card.category || "General"}</span>
      </div>
      ${frontContent}
      <div class="card-flip-hint">
        <span class="hint-icon">&#8635;</span> ${frontHint}
      </div>
    </div>

    <!-- Back Face -->
    <div class="card-face card-face--back" data-domain="${card.domain}">
      <div class="card-meta">
        <span class="card-domain-badge">${domainLabel}</span>
        <span class="card-category-badge">${card.category || "General"}</span>
      </div>
      ${backContent}
      <div class="card-flip-hint">
        <span class="hint-icon">&#8634;</span> ${backHint}
      </div>
    </div>`;

  if (counterElement) {
    counterElement.textContent = `${currentIndex + 1} of ${activeDeck.length}`;
  }

  if (prevBtn) prevBtn.disabled = activeDeck.length <= 1;
  if (nextBtn) nextBtn.disabled = activeDeck.length <= 1;
}

let isAnimating = false;

function flipCard() {
  if (isAnimating) return;
  const cardElement = document.querySelector("#flashcard-card");
  if (!cardElement || !activeDeck.length) return;
  isFlipped = !isFlipped;
  cardElement.classList.toggle("is-flipped", isFlipped);
}

function animateCardTransition(direction) {
  if (isAnimating || !activeDeck.length || activeDeck.length <= 1) return;
  const cardElement = document.querySelector("#flashcard-card");
  if (!cardElement) return;

  isAnimating = true;
  const isNext = direction === "next";

  // 1. Slide current card out horizontally
  cardElement.classList.add(isNext ? "slide-out-left" : "slide-out-right");

  setTimeout(() => {
    // 2. Update index and content off-screen
    isFlipped = false;
    if (isNext) {
      currentIndex = getNextIndex(currentIndex, activeDeck.length);
    } else {
      currentIndex = getPrevIndex(currentIndex, activeDeck.length);
    }

    cardElement.classList.remove("slide-out-left", "slide-out-right");
    cardElement.classList.add(isNext ? "slide-in-right" : "slide-in-left");
    renderCard();

    // 3. Force reflow and animate incoming card to center
    void cardElement.offsetWidth;

    requestAnimationFrame(() => {
      cardElement.classList.remove("slide-in-right", "slide-in-left");
      setTimeout(() => {
        isAnimating = false;
      }, 250);
    });
  }, 200);
}

function nextCard() {
  animateCardTransition("next");
}

function prevCard() {
  animateCardTransition("prev");
}

function handleShuffle() {
  if (!activeDeck.length) return;
  activeDeck = shuffleDeck(activeDeck);
  currentIndex = 0;
  isFlipped = false;
  renderCard();
}

function initKeyboardShortcuts() {
  document.addEventListener("keydown", (e) => {
    // Ignore when typing inside input or select fields
    if (["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement.tagName)) return;

    switch (e.code) {
      case "Space":
        e.preventDefault();
        flipCard();
        break;
      case "ArrowRight":
      case "KeyD":
        e.preventDefault();
        nextCard();
        break;
      case "ArrowLeft":
      case "KeyA":
        e.preventDefault();
        prevCard();
        break;
      case "KeyS":
        e.preventDefault();
        handleShuffle();
        break;
    }
  });
}

async function initFlashcards() {
  // Mount navbar
  const adjustedNav = getAdjustedNavLinks(navLinks, true);
  mount("#navbar-links", renderNavLinks(adjustedNav));
  initNavToggle();

  // Attach controls & event listeners
  const cardElement = document.querySelector("#flashcard-card");
  cardElement?.addEventListener("click", flipCard);

  document.querySelector("#prev-card-btn")?.addEventListener("click", prevCard);
  document.querySelector("#next-card-btn")?.addEventListener("click", nextCard);
  document.querySelector("#shuffle-btn")?.addEventListener("click", handleShuffle);

  document.querySelector("#domain-select")?.addEventListener("change", () => {
    updateCategoryDropdown();
    applyFilters();
  });

  document.querySelector("#category-select")?.addEventListener("change", applyFilters);
  document.querySelector("#mode-select")?.addEventListener("change", () => {
    isFlipped = false;
    renderCard();
  });

  initKeyboardShortcuts();

  // Fetch all flashcard banks
  try {
    allCards = await fetchAllFlashcards();
    updateCategoryDropdown();
    activeDeck = shuffleDeck([...allCards]);
    renderCard();
  } catch (error) {
    console.error("Error loading flashcards:", error);
    mount(
      "#flashcard-stage",
      `<div class="exam-tip"><p>Failed to load flashcards. Please ensure the website is served via a local web server (e.g. Live Server or GitHub Pages).</p></div>`
    );
  }
}

document.addEventListener("DOMContentLoaded", initFlashcards);
