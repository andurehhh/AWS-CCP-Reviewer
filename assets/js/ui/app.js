// ==========================================================================
// UI LAYER
// The only layer allowed to touch the DOM. Pulls data from the data layer,
// turns it into markup via the business logic layer, and mounts it.
// Also owns interactive behavior (scrollspy nav highlighting, mobile menu).
// ==========================================================================

import { domains, navLinks, mockExam, aboutUs } from "../data/site-data.js";
import {
  renderNavLinks,
  renderReviewerCards,
  renderQuizCards,
  renderMockExamCard,
  renderAboutCard,
} from "../business/site-logic.js";

function mount(selector, html) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = html;
}

function initContent() {
  mount("#navbar-links", renderNavLinks(navLinks));
  mount("#reviewer-cards", renderReviewerCards(domains));
  mount("#quiz-cards", renderQuizCards(domains) + renderMockExamCard(mockExam));
  mount("#about-card", renderAboutCard(aboutUs));
}

// Highlights the nav link for the section currently in view.
function initScrollSpy() {
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const links = Array.from(document.querySelectorAll(".navbar-links a"));
  if (!sections.length || !links.length) return;

  const setActive = (id) => {
    links.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    },
    { rootMargin: "-45% 0px -45% 0px" }
  );

  sections.forEach((section) => observer.observe(section));
}

// Mobile hamburger menu: toggles the nav open/closed, and closes it again
// once a link is tapped so it doesn't stay open after navigating.
function initNavToggle() {
  const toggle = document.getElementById("navbar-toggle");
  const links = document.getElementById("navbar-links");
  if (!toggle || !links) return;

  const closeMenu = () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initContent();
  initScrollSpy();
  initNavToggle();
});
