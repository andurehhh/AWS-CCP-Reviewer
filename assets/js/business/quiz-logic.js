// ==========================================================================
// QUIZ BUSINESS LOGIC LAYER
// Pure functions for grading, score calculation, option shuffling, and summary statistics.
// ==========================================================================

export function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function gradeQuestion(questionObj, selectedOptionIndex) {
  const isCorrect = selectedOptionIndex === questionObj.answer;
  return {
    questionId: questionObj.id,
    selected: selectedOptionIndex,
    correct: questionObj.answer,
    isCorrect,
    explanation: questionObj.explanation,
    topic: questionObj.topic,
  };
}

export function calculateQuizResults(questions, userAnswers) {
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;
  const topicStats = {};

  questions.forEach((q, index) => {
    const answer = userAnswers[index];
    const topic = q.topic || "General";

    if (!topicStats[topic]) {
      topicStats[topic] = { total: 0, correct: 0 };
    }
    topicStats[topic].total += 1;

    if (answer === undefined || answer === null) {
      unattemptedCount += 1;
    } else if (answer === q.answer) {
      correctCount += 1;
      topicStats[topic].correct += 1;
    } else {
      wrongCount += 1;
    }
  });

  const totalQuestions = questions.length;
  const scorePercentage = Math.round((correctCount / totalQuestions) * 100);
  const isPass = scorePercentage >= 70; // Standard AWS 70% pass boundary

  return {
    totalQuestions,
    correctCount,
    wrongCount,
    unattemptedCount,
    scorePercentage,
    isPass,
    topicStats,
  };
}
