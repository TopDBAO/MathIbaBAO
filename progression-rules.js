/* Small, testable rules shared by MathIbaBAO's progression and section-practice flows. */
(function (root) {
  'use strict';
  const REQUIRED_ATTEMPTS = 12;
  const REQUIRED_ACCURACY = 0.8;
  const ADAPTIVE_REQUIRED_STREAK = 5;

  function hasMastery(attempts, firstTryCorrect) {
    const attempted = Number(attempts) || 0;
    const correct = Number(firstTryCorrect) || 0;
    return attempted >= REQUIRED_ATTEMPTS && correct / Math.max(1, attempted) >= REQUIRED_ACCURACY;
  }

  function hasAdaptiveMastery(consecutiveFirstTryCorrect) {
    return (Number(consecutiveFirstTryCorrect) || 0) >= ADAPTIVE_REQUIRED_STREAK;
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

  // Select a level-matched ready topic, preferring the next topic after yesterday's.
  // If no topic covers the current level, use the closest available level rather than topic 1.
  function selectDailyTopic(topics, level, lastTopicId, dayNumber = 0) {
    const ready = (Array.isArray(topics) ? topics : []).filter(topic =>
      topic && topic.id && Array.isArray(topic.range) && topic.range.length >= 2
    );
    if (!ready.length) return null;

    const target = Number.isFinite(Number(level)) ? Number(level) : 1;
    const distance = topic => target < Number(topic.range[0])
      ? Number(topic.range[0]) - target
      : target > Number(topic.range[1]) ? target - Number(topic.range[1]) : 0;
    const nearestPool = candidates => {
      const nearest = Math.min(...candidates.map(distance));
      return candidates.filter(topic => distance(topic) === nearest);
    };

    let pool = nearestPool(ready);
    const previousIndex = pool.findIndex(topic => topic.id === lastTopicId);
    if (previousIndex >= 0 && pool.length > 1) {
      return pool[(previousIndex + 1) % pool.length].id;
    }

    // If the only level-matched choice was yesterday's topic, choose the closest
    // different ready topic. This is preferable to repeating it or dropping to Grade 1.
    if (pool.length === 1 && pool[0].id === lastTopicId && ready.length > 1) {
      pool = nearestPool(ready.filter(topic => topic.id !== lastTopicId));
    }

    const day = Math.abs(Math.floor(Number(dayNumber) || 0));
    return pool[day % pool.length].id;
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
    ADAPTIVE_REQUIRED_STREAK,
    hasMastery,
    hasAdaptiveMastery,
    nextTopicIndex,
    advanceIfMastered,
    selectDailyTopic,
    nextSectionTopic
  });
})(typeof window !== 'undefined' ? window : globalThis);
