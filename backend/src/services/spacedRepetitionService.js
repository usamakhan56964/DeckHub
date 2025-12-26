function calculateNextReview(intervalLevel, result) {
  let newInterval = intervalLevel;
  let daysUntilNext;

  if (result === 'correct') {
    newInterval += 1;
  } else {
    newInterval = Math.max(1, intervalLevel - 1);
  }

  // Simple interval curve (can be tuned later)
  switch (newInterval) {
    case 1: daysUntilNext = 1; break;
    case 2: daysUntilNext = 3; break;
    case 3: daysUntilNext = 7; break;
    case 4: daysUntilNext = 14; break;
    default: daysUntilNext = 30;
  }

  return {
    newInterval,
    nextReviewDate: new Date(Date.now() + daysUntilNext * 86400000)
  };
}

function calculateSuccessRate(currentRate, result) {
  const delta = result === 'correct' ? 0.1 : -0.1;
  return Math.min(1, Math.max(0, currentRate + delta));
}

module.exports = {
  calculateNextReview,
  calculateSuccessRate
};
