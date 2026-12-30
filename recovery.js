function calendarDayNumber(date) {
  if (typeof date !== "string") {
    throw new TypeError("Workout date must be a YYYY-MM-DD string.");
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) {
    throw new RangeError("Workout date must be a valid YYYY-MM-DD date.");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [
    31,
    isLeapYear ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
  ];

  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) {
    throw new RangeError("Workout date must be a valid YYYY-MM-DD date.");
  }

  const daysBeforeYear =
    (year - 1) * 365 +
    Math.floor((year - 1) / 4) -
    Math.floor((year - 1) / 100) +
    Math.floor((year - 1) / 400);
  const daysBeforeMonth = daysInMonth
    .slice(0, month - 1)
    .reduce((total, days) => total + days, 0);

  return daysBeforeYear + daysBeforeMonth + day;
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
