// ==========================================================================
// QUIZ DATA LAYER
// Fetches JSON question banks for practice quizzes.
// Knows nothing about DOM or formatting.
// ==========================================================================

export async function fetchQuizQuestions(domainId) {
  const response = await fetch(`../assets/data/quiz/${domainId}.json`);
  if (!response.ok) {
    throw new Error(`Failed to load quiz questions for ${domainId}: ${response.statusText}`);
  }
  return await response.json();
}
