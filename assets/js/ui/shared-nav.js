// ==========================================================================
// SHARED NAV UI LOGIC
// Reusable navigation logic for multi-page support (root and nested pages).
// ==========================================================================

import { initTheme } from "./theme.js";

export function getAdjustedNavLinks(navLinks, isSubpage = false) {
  const prefix = isSubpage ? "../" : "";
  return navLinks.map((link) => {
    let href = link.href;
    if (isSubpage) {
      if (href.startsWith("#")) {
        href = `../index.html${href}`;
      } else {
        href = `${prefix}${href}`;
      }
    }

    let children = link.children;
    if (isSubpage && children && children.length > 0) {
      children = children.map((child) => {
        let childHref = child.href;
        if (!childHref.startsWith("http")) {
          childHref = `${prefix}${childHref}`;
        }
        return { ...child, href: childHref };
      });
    }

    return { ...link, href, children };
  });
}

export function initNavToggle() {
  initTheme();
  const toggle = document.getElementById("navbar-toggle");
  const links = document.getElementById("navbar-links");
  if (!toggle || !links) return;

  const closeMenu = () => {
    links.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    // Close any open dropdowns
    document.querySelectorAll(".nav-item--dropdown").forEach((el) => {
      el.classList.remove("is-dropdown-open");
    });
  };

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  links.addEventListener("click", (event) => {
    const dropdownToggle = event.target.closest(".dropdown-toggle");
    if (dropdownToggle) {
      const isMobile = window.innerWidth <= 768 || (toggle && toggle.offsetWidth > 0);
      if (isMobile) {
        event.preventDefault();
        // On mobile or keyboard click, toggle dropdown
        const parent = dropdownToggle.closest(".nav-item--dropdown");
        if (parent) {
          // Close other dropdowns
          document.querySelectorAll(".nav-item--dropdown").forEach((other) => {
            if (other !== parent) other.classList.remove("is-dropdown-open");
          });
          const isOpen = parent.classList.toggle("is-dropdown-open");
          dropdownToggle.setAttribute("aria-expanded", String(isOpen));
        }
      }
    } else if (event.target.closest("a")) {
      closeMenu();
    }
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", (event) => {
    if (!event.target.closest(".navbar")) {
      document.querySelectorAll(".nav-item--dropdown").forEach((el) => {
        el.classList.remove("is-dropdown-open");
      });
    }
  });
}
