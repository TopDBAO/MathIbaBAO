/* Small, testable rules shared by MathIbaBAO's progression and section-practice flows. */
(function (root) {
  'use strict';
  const REQUIRED_ATTEMPTS = 12;
  const REQUIRED_ACCURACY = 0.8;

  function hasMastery(attempts, firstTryCorrect) {
    const attempted = Number(attempts) || 0;
    const correct = Number(firstTryCorrect) || 0;
    return attempted >= REQUIRED_ATTEMPTS && correct / Math.max(1, attempted) >= REQUIRED_ACCURACY;
  }

  // Progression can only move by one topic. It never searches ahead for a ready pack.
  function nextTopicIndex(currentIndex, topicCount) {
    const current = Math.max(0, Math.floor(Number(currentIndex) || 0));
    const total = Math.max(0, Math.floor(Number(topicCount) || 0));
    return Math.min(current + 1, total);
  }

  function advanceIfMastered(currentIndex, topicCount, attempts, firstTryCorrect) {
    const current = Math.max(0, Math.floor(Number(currentIndex) || 0));
    if (!hasMastery(attempts, firstTryCorrect)) return current;
    return nextTopicIndex(current, topicCount);
  }

  // Section practice rotates through exactly the selected topics, without altering curriculum position.
  function nextSectionTopic(topicIds, cursor) {
    if (!Array.isArray(topicIds) || topicIds.length === 0) return null;
    const index = Math.max(0, Math.floor(Number(cursor) || 0)) % topicIds.length;
    return topicIds[index];
  }

  root.MathIbaBAOProgression = Object.freeze({
    REQUIRED_ATTEMPTS,
    REQUIRED_ACCURACY,
    hasMastery,
    nextTopicIndex,
    advanceIfMastered,
    nextSectionTopic
  });
})(typeof window !== 'undefined' ? window : globalThis);
