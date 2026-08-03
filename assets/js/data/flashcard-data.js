// ==========================================================================
// FLASHCARD DATA LAYER
// Async fetchers for flashcard JSON banks.
// ==========================================================================

export async function fetchFlashcardsByDomain(domainId) {
  const response = await fetch(`../assets/data/flashcards/${domainId}.json`);
  if (!response.ok) {
    throw new Error(`Failed to load flashcards for ${domainId}: ${response.statusText}`);
  }
  return await response.json();
}

export async function fetchAllFlashcards() {
  const domains = ["domain-1", "domain-2", "domain-3", "domain-4"];
  const results = await Promise.all(
    domains.map((d) =>
      fetchFlashcardsByDomain(d).catch(() => [])
    )
  );
  return results.flat();
}
