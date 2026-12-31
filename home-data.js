const HOME_QUOTES = [
  "Small steps still move you forward.",
  "Show up, then build from there.",
  "Every steady set is progress.",
  "Today’s effort becomes tomorrow’s strength.",
  "One good rep at a time.",
];
const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;

const homeDataRules =
  typeof module !== "undefined" && module.exports
    ? {
        findPersonalRecordIds: require("./personal-record.js").findPersonalRecordIds,
        normalizeExerciseName: require("./personal-record.js").normalizeExerciseName,
        suggestProgression: require("./progression.js").suggestProgression,
      }
    : globalThis;

function parseHomeDate(date, label) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new RangeError(`${label} must be a valid YYYY-MM-DD date.`);
  }

  const timestamp = Date.parse(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== date) {
    throw new RangeError(`${label} must be a valid YYYY-MM-DD date.`);
  }

  return timestamp;
}

function compareNewestFirst(first, second) {
  return second.date.localeCompare(first.date) || second.savedOrder - first.savedOrder;
}

function getDailyMotivationalQuote(date) {
  const timestamp = parseHomeDate(date, "Quote date");
  const dayNumber = Math.floor(timestamp / MILLISECONDS_PER_DAY);
  const quoteIndex = ((dayNumber % HOME_QUOTES.length) + HOME_QUOTES.length) % HOME_QUOTES.length;
  return HOME_QUOTES[quoteIndex];
}

function calculateHomeSummary(workouts, today) {
  if (!Array.isArray(workouts)) {
    throw new TypeError("Workouts must be an array.");
  }

  const todayTimestamp = parseHomeDate(today, "Today");
  const dayOfWeek = new Date(todayTimestamp).getUTCDay();
  const mondayOffset = (dayOfWeek + 6) % 7;
  const monday = new Date(todayTimestamp - mondayOffset * MILLISECONDS_PER_DAY)
    .toISOString()
    .slice(0, 10);
  const personalRecordIds = new Set(homeDataRules.findPersonalRecordIds(workouts));

  const personalRecords = workouts
    .filter((workout) => personalRecordIds.has(workout.id))
    .sort(compareNewestFirst)
    .slice(0, 3);

  const latestWorkoutByExercise = new Map();
  workouts.forEach((workout) => {
    const exerciseKey = homeDataRules.normalizeExerciseName(workout.exercise);
    const latestWorkout = latestWorkoutByExercise.get(exerciseKey);
    if (!latestWorkout || compareNewestFirst(latestWorkout, workout) > 0) {
      latestWorkoutByExercise.set(exerciseKey, workout);
    }
  });

  const progressionSuggestions = Array.from(latestWorkoutByExercise.values())
    .sort(compareNewestFirst)
    .flatMap((workout) => {
      const suggestedWeight = homeDataRules.suggestProgression(workout);
      return suggestedWeight === null ? [] : [{ exercise: workout.exercise, suggestedWeight }];
    });

  const workoutCountThisWeek = workouts.filter(
    (workout) => workout.date >= monday && workout.date <= today,
  ).length;

  return { workoutCountThisWeek, personalRecords, progressionSuggestions };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { calculateHomeSummary, getDailyMotivationalQuote };
} else {
  globalThis.calculateHomeSummary = calculateHomeSummary;
  globalThis.getDailyMotivationalQuote = getDailyMotivationalQuote;
}
