// ==========================================================================
// THEME MANAGER (DARK / LIGHT MODE)
// Maintains dark/light state, syncs localStorage, updates aria-labels,
// and auto-mounts the Sun/Moon toggle button into .navbar-right across all pages.
// ==========================================================================

const STORAGE_KEY = "aws_ccp_theme_preference";

export function getSystemTheme() {
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function getCurrentTheme() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === "dark" || saved === "light") {
    return saved;
  }
  return getSystemTheme();
}

export function setTheme(theme) {
  const nextTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", nextTheme);
  localStorage.setItem(STORAGE_KEY, nextTheme);

  // Update button accessibility labels
  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    const label = nextTheme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    toggleBtn.setAttribute("aria-label", label);
    toggleBtn.setAttribute("title", label);
  }
}

export function toggleTheme() {
  const current = getCurrentTheme();
  const next = current === "dark" ? "light" : "dark";
  setTheme(next);
}

export function initTheme() {
  // Apply saved/system theme immediately
  const activeTheme = getCurrentTheme();
  setTheme(activeTheme);

  // Auto-mount toggle button if navbar exists and button is missing
  let toggleBtn = document.getElementById("theme-toggle");
  const navbarRight = document.querySelector(".navbar-right");

  if (!toggleBtn && navbarRight) {
    toggleBtn = document.createElement("button");
    toggleBtn.id = "theme-toggle";
    toggleBtn.className = "theme-toggle-btn";
    toggleBtn.type = "button";
    const label = activeTheme === "dark" ? "Switch to light theme" : "Switch to dark theme";
    toggleBtn.setAttribute("aria-label", label);
    toggleBtn.setAttribute("title", label);
    toggleBtn.innerHTML = `
      <svg class="sun-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <circle cx="12" cy="12" r="5"></circle>
        <line x1="12" y1="1" x2="12" y2="3"></line>
        <line x1="12" y1="21" x2="12" y2="23"></line>
        <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
        <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
        <line x1="1" y1="12" x2="3" y2="12"></line>
        <line x1="21" y1="12" x2="23" y2="12"></line>
        <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
        <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
      </svg>
      <svg class="moon-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
      </svg>
    `;

    const hamburger = document.getElementById("navbar-toggle");
    if (hamburger) {
      navbarRight.insertBefore(toggleBtn, hamburger);
    } else {
      navbarRight.appendChild(toggleBtn);
    }
  }

  if (toggleBtn && !toggleBtn.dataset.themeBound) {
    toggleBtn.dataset.themeBound = "true";
    toggleBtn.addEventListener("click", toggleTheme);
  }
}

// Run theme initialization on load
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTheme);
} else {
  initTheme();
}
