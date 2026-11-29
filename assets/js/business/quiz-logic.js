// ==========================================================================
// QUIZ BUSINESS LOGIC LAYER
// Pure functions for grading, score calculation, option shuffling, and summary statistics.
// Supports both regulated 4-option single-answer questions and 5-option "Choose TWO" multi-answer questions.
// ==========================================================================

export function shuffleArray(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function isMultiSelectQuestion(questionObj) {
  return Boolean(questionObj.isMultiAnswer) || Array.isArray(questionObj.answer);
}

export function getRequiredSelectCount(questionObj) {
  if (questionObj.selectCount && questionObj.selectCount > 1) {
    return questionObj.selectCount;
  }
  if (Array.isArray(questionObj.answer)) {
    return questionObj.answer.length;
  }
  return 1;
}

export function isQuestionComplete(questionObj, userAnswer) {
  if (userAnswer === undefined || userAnswer === null) return false;
  if (isMultiSelectQuestion(questionObj)) {
    const req = getRequiredSelectCount(questionObj);
    return Array.isArray(userAnswer) && userAnswer.length === req;
  }
  return typeof userAnswer === "number";
}

export function isAnswerCorrect(questionObj, userAnswer) {
  if (!isQuestionComplete(questionObj, userAnswer)) return false;

  if (isMultiSelectQuestion(questionObj)) {
    const expected = [...questionObj.answer].sort((a, b) => a - b);
    const actual = [...userAnswer].sort((a, b) => a - b);
    if (expected.length !== actual.length) return false;
    return expected.every((val, idx) => val === actual[idx]);
  }

  return userAnswer === questionObj.answer;
}

export function gradeQuestion(questionObj, selectedOption) {
  const isCorrect = isAnswerCorrect(questionObj, selectedOption);
  return {
    questionId: questionObj.id,
    selected: selectedOption,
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

    if (!isQuestionComplete(q, answer)) {
      unattemptedCount += 1;
    } else if (isAnswerCorrect(q, answer)) {
      correctCount += 1;
      topicStats[topic].correct += 1;
    } else {
      wrongCount += 1;
    }
  });

  const totalQuestions = questions.length;
  const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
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
