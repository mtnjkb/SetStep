function suggestProgression(input) {
  if (input === null || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("Progression input must be an object.");
  }

  const { reps, weight, repRange } = input;

  if (!Array.isArray(reps) || reps.length === 0) {
    throw new TypeError("Reps must be a non-empty array.");
  }
  if (!reps.every((rep) => Number.isInteger(rep) && rep >= 1)) {
    throw new RangeError("Each set must have at least one whole rep.");
  }
  if (!Number.isFinite(weight) || weight <= 0) {
    throw new RangeError("Weight must be a positive number.");
  }
  if (Number(weight.toFixed(2)) !== weight) {
    throw new RangeError("Weight must have at most two decimal places.");
  }

  if (repRange === undefined || repRange === null) {
    return null;
  }
  if (
    typeof repRange !== "object" ||
    Array.isArray(repRange) ||
    !Number.isInteger(repRange.min) ||
    !Number.isInteger(repRange.max) ||
    repRange.min < 1 ||
    repRange.max < repRange.min
  ) {
    throw new RangeError("Rep range must have valid minimum and maximum values.");
  }

  if (!reps.every((rep) => rep >= repRange.max)) {
    return null;
  }

  return Math.round((weight + 2.5) * 100) / 100;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { suggestProgression };
} else {
  globalThis.suggestProgression = suggestProgression;
}
