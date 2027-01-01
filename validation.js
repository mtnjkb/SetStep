const VALID_MUSCLE_GROUPS = new Set([
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Arms",
  "Core",
]);
const MAX_WORKOUT_SETS = 20;
const MAX_WORKOUT_WEIGHT = 1000;

const validationCalendarDate =
  typeof module !== "undefined" && module.exports
    ? require("./calendar-date.js")
    : globalThis.SetStepCalendarDate;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function addError(errors, field, message) {
  if (!errors[field]) {
    errors[field] = [];
  }

  errors[field].push(message);
}

function trimmedText(value) {
  return typeof value === "string" ? value.trim() : null;
}

function parsePositiveInteger(value) {
  const text = trimmedText(value);
  if (text === null || !/^\d+$/.test(text)) {
    return null;
  }

  const number = Number(text);
  return Number.isSafeInteger(number) && number >= 1 ? number : null;
}

function validateWorkout(rawValues) {
  if (!isRecord(rawValues)) {
    return { ok: false, errors: { form: ["Enter workout details."] } };
  }

  const errors = {};

  const date = trimmedText(rawValues.date);
  if (!date) {
    addError(errors, "date", "Enter a workout date.");
  } else if (validationCalendarDate.getCalendarDayNumber(date) === null) {
    addError(errors, "date", "Enter a valid date in YYYY-MM-DD format.");
  }

  const exercise = trimmedText(rawValues.exercise);
  if (!exercise) {
    addError(errors, "exercise", "Enter an exercise name.");
  }

  const muscleGroup = trimmedText(rawValues.muscleGroup);
  if (!muscleGroup) {
    addError(errors, "muscleGroup", "Choose a muscle group.");
  } else if (!VALID_MUSCLE_GROUPS.has(muscleGroup)) {
    addError(errors, "muscleGroup", "Choose one of the listed muscle groups.");
  }

  let weight = null;
  const weightText = trimmedText(rawValues.weight);
  if (!weightText) {
    addError(errors, "weight", "Enter a workout weight.");
  } else {
    const weightMatch = /^(-?)(\d+)(?:([.,])(\d+))?$/.exec(weightText);
    if (!weightMatch) {
      addError(errors, "weight", "Enter a valid decimal weight using a dot or comma.");
    } else if (weightMatch[4] && weightMatch[4].length > 2) {
      addError(errors, "weight", "Use no more than two decimal places for weight.");
    } else {
      weight = Number(weightText.replace(",", "."));
      if (!Number.isFinite(weight)) {
        addError(errors, "weight", "Enter a valid decimal weight using a dot or comma.");
      } else if (weight <= 0) {
        addError(errors, "weight", "Weight must be greater than zero.");
      } else if (weight > MAX_WORKOUT_WEIGHT) {
        addError(errors, "weight", `Weight must not exceed ${MAX_WORKOUT_WEIGHT} kg.`);
      }
    }
  }

  let sets = null;
  const setsText = trimmedText(rawValues.sets);
  if (!setsText) {
    addError(errors, "sets", "Enter the number of sets.");
  } else {
    sets = parsePositiveInteger(setsText);
    if (sets === null) {
      addError(errors, "sets", "Sets must be a positive whole number.");
    } else if (sets > MAX_WORKOUT_SETS) {
      addError(errors, "sets", `A workout may have no more than ${MAX_WORKOUT_SETS} sets.`);
    }
  }

  let reps = null;
  if (!Array.isArray(rawValues.reps)) {
    addError(errors, "reps", "Enter one rep value for each set.");
  } else if (rawValues.reps.length === 0) {
    addError(errors, "reps", "Enter at least one rep value.");
    reps = [];
  } else {
    reps = [];
    rawValues.reps.forEach((rawRep, index) => {
      const rep = parsePositiveInteger(rawRep);
      if (rep === null) {
        addError(
          errors,
          "reps",
          `Reps for set ${index + 1} must be a positive whole number.`,
        );
      } else {
        reps.push(rep);
      }
    });

    if (sets !== null && rawValues.reps.length !== sets) {
      addError(errors, "reps", "The number of rep values must match the set count.");
    }
  }

  let repRange = null;
  const rawRepRange = rawValues.repRange;
  if (rawRepRange !== undefined && rawRepRange !== null) {
    if (!isRecord(rawRepRange)) {
      addError(errors, "repRange", "Enter both rep-range bounds or leave both blank.");
    } else {
      const minIsBlank =
        rawRepRange.min === undefined ||
        rawRepRange.min === null ||
        (typeof rawRepRange.min === "string" && rawRepRange.min.trim() === "");
      const maxIsBlank =
        rawRepRange.max === undefined ||
        rawRepRange.max === null ||
        (typeof rawRepRange.max === "string" && rawRepRange.max.trim() === "");
      const minText = trimmedText(rawRepRange.min);
      const maxText = trimmedText(rawRepRange.max);

      if (minIsBlank && maxIsBlank) {
        repRange = null;
      } else if (minIsBlank || maxIsBlank) {
        addError(errors, "repRange", "Enter both rep-range bounds or leave both blank.");
      } else {
        const min = parsePositiveInteger(minText);
        const max = parsePositiveInteger(maxText);

        if (min === null || max === null) {
          addError(errors, "repRange", "Rep-range bounds must be positive whole numbers.");
        } else if (min > max) {
          addError(errors, "repRange", "The minimum rep range may not exceed the maximum.");
        } else {
          repRange = { min, max };
        }
      }
    }
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    workout: { date, exercise, muscleGroup, weight, reps, repRange },
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { validateWorkout, MAX_WORKOUT_SETS, MAX_WORKOUT_WEIGHT };
} else {
  globalThis.validateWorkout = validateWorkout;
  globalThis.MAX_WORKOUT_SETS = MAX_WORKOUT_SETS;
  globalThis.MAX_WORKOUT_WEIGHT = MAX_WORKOUT_WEIGHT;
}
