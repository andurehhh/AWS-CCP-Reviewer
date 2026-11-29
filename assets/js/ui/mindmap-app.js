// ==========================================================================
// MIND MAP UI LAYER
// Mounts the interactive Markmap SVG tree, zoom/pan controls, and collapse/expand depth handlers.
// ==========================================================================

import { navLinks } from "../data/site-data.js";
import { mindMapRoot } from "../data/mindmap-data.js";
import { renderNavLinks } from "../business/site-logic.js";
import { getAdjustedNavLinks, initNavToggle } from "./shared-nav.js";

function mount(selector, html) {
  const el = document.querySelector(selector);
  if (el) el.innerHTML = html;
}

function cloneTreeWithFold(node, maxOpenDepth, currentDepth = 0) {
  const copy = {
    ...node,
    payload: { ...(node.payload || {}), fold: currentDepth >= maxOpenDepth ? 1 : 0 },
  };
  if (node.children && node.children.length) {
    copy.children = node.children.map((child) =>
      cloneTreeWithFold(child, maxOpenDepth, currentDepth + 1)
    );
  }
  return copy;
}

function initMindMap() {
  // 1. Mount navbar
  const adjustedNav = getAdjustedNavLinks(navLinks, true);
  mount("#navbar-links", renderNavLinks(adjustedNav));
  initNavToggle();

  if (!window.markmap || !window.markmap.Markmap) {
    console.error("Markmap library failed to load.");
    return;
  }

  const { Markmap, deriveOptions } = window.markmap;
  const svgEl = document.querySelector("#mindmap-svg");
  if (!svgEl) return;

  // Start with top 2 levels expanded so the initial view is clean and readable
  const initialData = cloneTreeWithFold(mindMapRoot, 2);
  const options = deriveOptions({
    colorFreezeLevel: 2,
    duration: 280,
    maxWidth: 280,
    initialExpandLevel: 2,
  });

  const mm = Markmap.create(svgEl, options, initialData);

  // Toolbar controls
  document.querySelector("#mm-fit-btn")?.addEventListener("click", () => {
    mm.fit();
  });

  document.querySelector("#mm-zoom-in-btn")?.addEventListener("click", () => {
    mm.rescale(1.25);
  });

  document.querySelector("#mm-zoom-out-btn")?.addEventListener("click", () => {
    mm.rescale(0.8);
  });

  document.querySelector("#mm-expand-all-btn")?.addEventListener("click", () => {
    const expandedData = cloneTreeWithFold(mindMapRoot, 99);
    mm.setData(expandedData);
    mm.fit();
  });

  document.querySelector("#mm-collapse-btn")?.addEventListener("click", () => {
    const collapsedData = cloneTreeWithFold(mindMapRoot, 1);
    mm.setData(collapsedData);
    mm.fit();
  });
}

document.addEventListener("DOMContentLoaded", initMindMap);
