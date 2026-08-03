// ==========================================================================
// FLASHCARD BUSINESS LOGIC LAYER
// Pure functions for shuffling, filtering, and deck navigation.
// ==========================================================================

export function shuffleDeck(cards) {
  const arr = [...cards];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function filterDeck(cards, { domainFilter, categoryFilter }) {
  return cards.filter((card) => {
    const matchesDomain =
      !domainFilter || domainFilter === "all"
        ? true
        : String(card.domain) === String(domainFilter);

    const matchesCategory =
      !categoryFilter || categoryFilter === "all"
        ? true
        : card.category === categoryFilter;

    return matchesDomain && matchesCategory;
  });
}

export function extractCategories(cards) {
  const categories = new Set();
  cards.forEach((card) => {
    if (card.category) categories.add(card.category);
  });
  return Array.from(categories).sort();
}

export function getNextIndex(current, total) {
  if (!total) return 0;
  return (current + 1) % total;
}

export function getPrevIndex(current, total) {
  if (!total) return 0;
  return (current - 1 + total) % total;
}
