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

export function renderAboutCard(aboutUs) {
  const initial = aboutUs.name.charAt(0).toUpperCase();
  return `
    <div class="about-card">
      <div class="about-avatar" aria-hidden="true">${initial}</div>
      <div>
        <p class="about-name">${aboutUs.name}</p>
        <p class="about-title">${aboutUs.title}</p>
        <p class="about-blurb">${aboutUs.blurb}</p>
      </div>
    </div>`;
}
