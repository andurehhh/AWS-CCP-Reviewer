// ==========================================================================
// BUSINESS LOGIC LAYER
// Takes plain data (from data/site-data.js) and turns it into markup.
// Knows nothing about *where* things get mounted in the page - that's the
// UI layer's job.
// ==========================================================================

export function renderNavLinks(navLinks, currentPath = "") {
  return navLinks
    .map((link) => {
      const isActive = link.href === currentPath;
      if (link.children && link.children.length > 0) {
        const childrenMarkup = link.children
          .map(
            (child) => `
          <li>
            <a href="${child.href}" class="dropdown-item">${child.label}</a>
          </li>`
          )
          .join("");

        return `
        <li class="nav-item nav-item--dropdown">
          <a href="${link.href}" class="dropdown-toggle${isActive ? " is-active" : ""}" aria-expanded="false">
            ${link.label} <span class="dropdown-arrow" aria-hidden="true">&#9662;</span>
          </a>
          <ul class="dropdown-menu">
            ${childrenMarkup}
          </ul>
        </li>`;
      }

      return `
      <li class="nav-item">
        <a href="${link.href}"${isActive ? ' class="is-active" aria-current="page"' : ""}>${link.label}</a>
      </li>`;
    })
    .join("");
}

export function renderReviewerCards(domains) {
  return domains
    .map(
      (domain) => `
      <a class="card card--${domain.id}" href="${domain.reviewerHref}">
        <span class="card-badge">${domain.number}</span>
        <h3 class="card-title">${domain.name}</h3>
        <p class="card-desc">${domain.description}</p>
        <span class="card-link">Read the reviewer &rarr;</span>
      </a>`
    )
    .join("");
}

export function renderQuizCards(domains) {
  return domains
    .map(
      (domain) => `
      <a class="card card--${domain.id}" href="${domain.quizHref}">
        <span class="card-badge">${domain.number}</span>
        <h3 class="card-title">${domain.name}</h3>
        <p class="card-desc">30 randomized practice questions per session.</p>
        <span class="card-link">Start practicing &rarr;</span>
      </a>`
    )
    .join("");
}

export function renderMockExamCard(mockExam) {
  return `
    <a class="card card--mock-exam" href="${mockExam.href}">
      <div>
        <span class="card-badge">&#9889;</span>
        <h3 class="card-title">${mockExam.title}</h3>
        <p class="card-desc">${mockExam.description}</p>
        <div class="mock-exam-meta">
          <span>${mockExam.questionCount} Questions</span>
          <span>${mockExam.timeLimit}</span>
          <span>${mockExam.scope}</span>
        </div>
      </div>
      <span class="cta">Take the mock exam</span>
    </a>`;
}

export function renderFlashCards(flashcards) {
  return `
    <a class="card card--flashcards" href="${flashcards.href}">
      <div>
        <h3 class="card-title">${flashcards.title}</h3>
        <p class="card-desc">${flashcards.description}</p>
      </div>
      <span class="cta">Study the flashcards</span>
    </a>`;
}

export function renderMindMapCard(mindMap) {
  if (!mindMap) return "";
  return `
    <a class="card card--learning-plan" href="${mindMap.href}" style="margin-top: var(--space-md);">
      <div>
        <h3 class="card-title">${mindMap.title}</h3>
        <p class="card-desc">${mindMap.description}</p>
      </div>
      <span class="cta">Explore the mind map</span>
    </a>`;
}

export function renderLearningPlan(learningPlan) {
  return `
    <a class="card card--learning-plan" href="${learningPlan.href}">
      <div>
        <h3 class="card-title">${learningPlan.title}</h3>
        <p class="card-desc">${learningPlan.description}</p>
      </div>
      <span class="cta">Follow the learning plan</span>
    </a>`;
}

export function renderAboutCard(aboutUs, credits = []) {
  const initial = aboutUs.name.charAt(0).toUpperCase();
  const githubSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"></path><path d="M9 18c-4.51 2-5-2-7-2"></path></svg>`;

  const linkedinSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>`;

  const instagramSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>`;

  const githubLink = aboutUs.github ? `<a href="${aboutUs.github}" target="_blank" rel="noopener" aria-label="GitHub" class="social-icon-btn">${githubSvg}</a>` : "";
  const linkedinLink = aboutUs.linkedin ? `<a href="${aboutUs.linkedin}" target="_blank" rel="noopener" aria-label="LinkedIn" class="social-icon-btn">${linkedinSvg}</a>` : "";
  const instagramLink = aboutUs.instagram ? `<a href="${aboutUs.instagram}" target="_blank" rel="noopener" aria-label="Instagram" class="social-icon-btn">${instagramSvg}</a>` : "";

  const creditsMarkup =
    credits && credits.length
      ? `
      <div style="margin-top: 2rem; padding-top: 1.5rem; border-top: 2px solid var(--color-ink);">
        <h3 style="font-family: var(--font-display); font-size: 1.05rem; text-transform: uppercase; margin: 0 0 0.75rem 0;">
          Open-Source Acknowledgments (MIT License)
        </h3>
        <ul style="margin: 0; padding-left: 1.25rem; font-size: 0.95rem; line-height: 1.6;">
          ${credits
            .map(
              (c) => `
            <li style="margin-bottom: 0.5rem;">
              <strong><a href="${c.repoUrl}" target="_blank" rel="noopener">${c.project}</a></strong> by <strong>${c.author}</strong> (${c.license}) &mdash; ${c.contribution}
            </li>`
            )
            .join("")}
        </ul>
      </div>`
      : "";

  return `
    <div class="about-card">
      <div class="about-avatar" aria-hidden="true">${initial}</div>
      <div class="about-content" style="flex: 1;">
        <p class="about-name">${aboutUs.name}</p>
        <p class="about-title">${aboutUs.title}</p>
        <div class="about-socials">
          ${githubLink}
          ${linkedinLink}
          ${instagramLink}
        </div>
        <p class="about-blurb">${aboutUs.blurb}</p>
        ${creditsMarkup}
      </div>
    </div>`;
}
