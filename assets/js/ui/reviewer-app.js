// ==========================================================================
// REVIEWER UI LAYER
// Mounts reviewer content, handles TOC rendering, and manages TOC scrollspy.
// ==========================================================================

import { domains, navLinks } from "../data/site-data.js";
import { renderNavLinks } from "../business/site-logic.js";
import { getAdjustedNavLinks, initNavToggle } from "./shared-nav.js";
import { fetchReviewerMarkdown } from "../data/reviewer-data.js";
import {
  extractTOC,
  renderTOCMarkup,
  parseMarkdownToHTML,
} from "../business/reviewer-logic.js";

function mount(selector, html) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = html;
}

function initBanner(domain) {
  if (!domain) return;
  const bannerEl = document.querySelector("#reviewer-banner");
  if (!bannerEl) return;

  bannerEl.style.setProperty("--domain-accent-color", `var(--color-domain-${domain.number})`);
  bannerEl.innerHTML = `
    <div class="reviewer-banner-header">
      <span class="reviewer-domain-badge">Domain ${domain.number}</span>
      <span class="reviewer-weight-badge">${domain.weight} of CLF-C02 Exam</span>
    </div>
    <h1>${domain.name}</h1>
    <p>${domain.description}</p>`;
}

function initTOCScrollSpy() {
  const headings = Array.from(document.querySelectorAll("#reviewer-content h2[id]"));
  const links = Array.from(document.querySelectorAll("#toc-list .toc-link"));
  if (!headings.length || !links.length) return;

  const setActive = (id) => {
    links.forEach((link) => {
      const href = link.getAttribute("href");
      const isMatch = href === `#${id}`;
      link.classList.toggle("is-active", isMatch);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: "-100px 0px -60% 0px" }
  );

  headings.forEach((heading) => observer.observe(heading));
}

async function initPage() {
  const domainId = window.DOMAIN_ID || "domain-1";
  const domain = domains.find((d) => d.id === domainId);

  // Set page title
  if (domain) {
    document.title = `${domain.name} (Domain ${domain.number}) - AWS CCP Reviewer`;
    document.documentElement.style.setProperty(
      "--domain-accent-color",
      `var(--color-domain-${domain.number})`
    );
  }

  // 1. Mount navbar
  const adjustedNav = getAdjustedNavLinks(navLinks, true);
  mount("#navbar-links", renderNavLinks(adjustedNav));
  initNavToggle();

  // 2. Render domain banner
  initBanner(domain);

  // 3. Fetch & Render Markdown content
  try {
    const rawMarkdown = await fetchReviewerMarkdown(domainId);
    const tocItems = extractTOC(rawMarkdown);
    const htmlContent = parseMarkdownToHTML(rawMarkdown);

    mount("#toc-list", renderTOCMarkup(tocItems));
    mount("#reviewer-content", htmlContent);

    // 4. Init TOC ScrollSpy
    initTOCScrollSpy();
  } catch (error) {
    console.error("Error loading reviewer content:", error);
    mount(
      "#reviewer-content",
      `<div class="exam-tip"><p>Failed to load reviewer notes. Please ensure the website is served via a local server (e.g. Live Server or GitHub Pages).</p></div>`
    );
  }
}

document.addEventListener("DOMContentLoaded", initPage);
