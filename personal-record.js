function normalizeExerciseName(exercise) {
  if (typeof exercise !== "string") {
    throw new TypeError("Exercise name must be a string.");
  }

  return exercise.trim().replace(/ +/g, " ").toLowerCase();
}

function findPersonalRecordIds(workouts) {
  if (!Array.isArray(workouts)) {
    throw new TypeError("Workouts must be an array.");
  }

  const orderedWorkouts = workouts.map((workout) => {
    if (workout === null || typeof workout !== "object" || Array.isArray(workout)) {
      throw new TypeError("Each workout must be an object.");
    }

    const { id, exercise, weight, date, savedOrder } = workout;

    if (id === undefined || id === null) {
      throw new TypeError("Each workout must have an id.");
    }
    if (typeof exercise !== "string") {
      throw new TypeError("Each workout must have an exercise name.");
    }
    if (!Number.isFinite(weight) || weight <= 0) {
      throw new RangeError("Each workout must have a positive weight.");
    }
    if (typeof date !== "string" || !Number.isFinite(Date.parse(date))) {
      throw new RangeError("Each workout must have a valid date.");
    }
    if (!Number.isFinite(savedOrder)) {
      throw new RangeError("Each workout must have a numeric savedOrder.");
    }

    const exerciseKey = normalizeExerciseName(exercise);

    return { id, exerciseKey, weight, date: Date.parse(date), savedOrder };
  });

  orderedWorkouts.sort((first, second) => {
    return first.date - second.date || first.savedOrder - second.savedOrder;
  });

  const bestWeights = new Map();
  const personalRecordIds = [];

  for (const workout of orderedWorkouts) {
    const previousBest = bestWeights.get(workout.exerciseKey);

    if (previousBest === undefined || workout.weight > previousBest) {
      personalRecordIds.push(workout.id);
      bestWeights.set(workout.exerciseKey, workout.weight);
    }
  }

  return personalRecordIds;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { findPersonalRecordIds, normalizeExerciseName };
} else {
  globalThis.findPersonalRecordIds = findPersonalRecordIds;
  globalThis.normalizeExerciseName = normalizeExerciseName;
}
