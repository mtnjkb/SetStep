const recoveryCalendarDate =
  typeof module !== "undefined" && module.exports
    ? require("./calendar-date.js")
    : globalThis.SetStepCalendarDate;

function calendarDayNumber(date) {
  if (typeof date !== "string") {
    throw new TypeError("Workout date must be a YYYY-MM-DD string.");
  }

  const dayNumber = recoveryCalendarDate.getCalendarDayNumber(date);
  if (dayNumber === null) {
    throw new RangeError("Workout date must be a valid YYYY-MM-DD date.");
  }

  return dayNumber;
}

function getRecoveryWorkout(workout) {
  if (workout === null || typeof workout !== "object" || Array.isArray(workout)) {
    throw new TypeError("Each workout must be an object.");
  }

  const { id, muscleGroup, date } = workout;

  if (id === undefined || id === null) {
    throw new TypeError("Each workout must have an id.");
  }
  if (typeof muscleGroup !== "string") {
    throw new TypeError("Each workout must have a muscle group.");
  }

  return { id, muscleGroup, dayNumber: calendarDayNumber(date) };
}

function shouldShowRecoveryWarning(workouts, candidate) {
  if (!Array.isArray(workouts)) {
    throw new TypeError("Workouts must be an array.");
  }

  const checkedWorkout = getRecoveryWorkout(candidate);
  const existingWorkouts = workouts.map(getRecoveryWorkout);

  return existingWorkouts.some((workout) => {
    return (
      workout.id !== checkedWorkout.id &&
      workout.muscleGroup === checkedWorkout.muscleGroup &&
      Math.abs(workout.dayNumber - checkedWorkout.dayNumber) <= 1
    );
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { shouldShowRecoveryWarning };
} else {
  globalThis.shouldShowRecoveryWarning = shouldShowRecoveryWarning;
}
