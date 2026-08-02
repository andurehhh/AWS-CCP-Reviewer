// ==========================================================================
// REVIEWER DATA LAYER
// Fetches raw markdown reviewer files for a given domain.
// Knows nothing about DOM or formatting.
// ==========================================================================

export async function fetchReviewerMarkdown(domainId) {
  const response = await fetch(`../content/reviewers/${domainId}.md`);
  if (!response.ok) {
    throw new Error(`Failed to load reviewer content for ${domainId}: ${response.statusText}`);
  }
  return await response.text();
}
