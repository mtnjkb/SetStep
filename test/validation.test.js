const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const test = require("node:test");
const { validateWorkout } = require("../validation.js");

function rawWorkout(overrides = {}) {
  return {
    date: "2026-12-31",
    exercise: "Overhead Press",
    muscleGroup: "Shoulders",
    weight: "40",
    sets: "3",
    reps: ["8", "8", "7"],
    repRange: { min: "6", max: "10" },
    ...overrides,
  };
}

function assertInvalid(input, field) {
  const result = validateWorkout(input);

  assert.equal(result.ok, false);
  assert.ok(result.errors[field]?.length, `Expected an error for ${field}`);
  return result.errors[field];
}

test("converts valid raw form values to the workouts.js shape", () => {
  const result = validateWorkout(
    rawWorkout({
      date: " 2024-02-29 ",
      exercise: "  Bench Press  ",
      muscleGroup: " Chest ",
      weight: " 60,25 ",
      sets: " 2 ",
      reps: [" 8 ", "12"],
      repRange: { min: " 8 ", max: " 12 " },
    }),
  );

  assert.deepEqual(result, {
    ok: true,
    workout: {
      date: "2024-02-29",
      exercise: "Bench Press",
      muscleGroup: "Chest",
      weight: 60.25,
      reps: [8, 12],
      repRange: { min: 8, max: 12 },
    },
  });
});

test("reports empty required fields", () => {
  const emptyRequiredValues = [
    ["date", { date: "  " }],
    ["exercise", { exercise: "  " }],
    ["muscleGroup", { muscleGroup: "" }],
    ["weight", { weight: "" }],
    ["sets", { sets: " " }],
    ["reps", { reps: ["8", "", "7"] }],
  ];

  for (const [field, override] of emptyRequiredValues) {
    assertInvalid(rawWorkout(override), field);
  }
});

test("validates real YYYY-MM-DD dates without restricting past or future dates", () => {
  for (const date of ["2024-02-29", "2026-12-31", "9999-12-31"]) {
    assert.equal(validateWorkout(rawWorkout({ date })).ok, true, date);
  }

  for (const date of ["2026-02-30", "2025-02-29", "2026-13-01", "2026-1-01", "not-a-date"]) {
    assertInvalid(rawWorkout({ date }), "date");
  }
});

test("accepts only a listed muscle group after trimming", () => {
  for (const muscleGroup of ["Chest", "Back", "Legs", "Shoulders", "Arms", "Core"]) {
    assert.equal(validateWorkout(rawWorkout({ muscleGroup })).ok, true, muscleGroup);
  }

  assertInvalid(rawWorkout({ muscleGroup: "chest" }), "muscleGroup");
  assertInvalid(rawWorkout({ muscleGroup: "Chest and Back" }), "muscleGroup");
});

test("requires a positive weight and accepts dot or comma decimals up to two places", () => {
  for (const [value, expected] of [
    ["0.01", 0.01],
    ["60.12", 60.12],
    ["60,12", 60.12],
    ["1000", 1000],
  ]) {
    const result = validateWorkout(rawWorkout({ weight: value }));
    assert.equal(result.ok, true, value);
    assert.equal(result.workout.weight, expected);
  }

  for (const value of ["0", "-0.01"]) {
    assert.match(assertInvalid(rawWorkout({ weight: value }), "weight").join(" "), /greater than zero/);
  }
});

test("rejects weights above 1000 kg", () => {
  assert.match(
    assertInvalid(rawWorkout({ weight: "1000.01" }), "weight").join(" "),
    /1000 kg/,
  );
});

test("rejects non-decimal, exponent, and over-precision weights including trailing zeroes", () => {
  for (const value of ["abc", "1e2", "60.125", "60.120", "60,125", "60."]) {
    assertInvalid(rawWorkout({ weight: value }), "weight");
  }

  for (const value of ["60.125", "60.120", "60,125"]) {
    assert.match(
      assertInvalid(rawWorkout({ weight: value }), "weight").join(" "),
      /two decimal places/,
    );
  }
});

test("sets must be positive whole numbers", () => {
  for (const sets of ["1", "3"]) {
    assert.equal(validateWorkout(rawWorkout({ sets, reps: Array(Number(sets)).fill("1") })).ok, true);
  }

  for (const sets of ["0", "-1", "1.5", "1e2"]) {
    assertInvalid(rawWorkout({ sets }), "sets");
  }
});

test("allows up to 20 sets and rejects more", () => {
  const twentySetWorkout = rawWorkout({
    sets: "20",
    reps: Array(20).fill("1"),
  });
  assert.equal(validateWorkout(twentySetWorkout).ok, true);

  assert.match(
    assertInvalid(
      { ...twentySetWorkout, sets: "21", reps: Array(21).fill("1") },
      "sets",
    ).join(" "),
    /no more than 20 sets/,
  );
});

test("each set requires positive whole reps and the reps count must match sets", () => {
  assert.equal(
    validateWorkout(rawWorkout({ sets: "1", reps: ["1"] })).ok,
    true,
  );

  for (const rep of ["0", "-1", "1.5", ""]) {
    assertInvalid(rawWorkout({ reps: ["8", rep, "7"] }), "reps");
  }

  assert.match(
    assertInvalid(rawWorkout({ sets: "2" }), "reps").join(" "),
    /must match the set count/,
  );
});

test("blank rep ranges become null; supplied bounds must be valid and ordered", () => {
  for (const repRange of [undefined, null, { min: "", max: "" }]) {
    const result = validateWorkout(rawWorkout({ repRange }));
    assert.equal(result.ok, true);
    assert.equal(result.workout.repRange, null);
  }

  for (const repRange of [{ min: "6", max: "" }, { min: "", max: "10" }]) {
    assertInvalid(rawWorkout({ repRange }), "repRange");
  }

  for (const repRange of [
    { min: "0", max: "10" },
    { min: "6.5", max: "10" },
    { min: "11", max: "10" },
  ]) {
    assertInvalid(rawWorkout({ repRange }), "repRange");
  }

  assert.deepEqual(
    validateWorkout(rawWorkout({ repRange: { min: "8", max: "8" } })).workout.repRange,
    { min: 8, max: 8 },
  );
});

test("rejects malformed rep and rep-range input shapes without throwing", () => {
  assertInvalid(rawWorkout({ reps: "8" }), "reps");
  assertInvalid(rawWorkout({ repRange: [] }), "repRange");
  assertInvalid(rawWorkout({ repRange: { min: 6, max: 10 } }), "repRange");
});

test("returns validation errors rather than throwing for malformed top-level input", () => {
  for (const input of [undefined, null, "workout", 42, []]) {
    assert.doesNotThrow(() => validateWorkout(input));
    assert.equal(validateWorkout(input).ok, false);
  }
});

test("exposes the validator as a browser global without requiring the DOM", () => {
  const browserContext = {};
  const calendarDateSource = readFileSync(join(__dirname, "..", "calendar-date.js"), "utf8");
  const source = readFileSync(join(__dirname, "..", "validation.js"), "utf8");

  runInNewContext(calendarDateSource, browserContext);
  runInNewContext(source, browserContext);

  assert.equal(typeof browserContext.validateWorkout, "function");
  const result = browserContext.validateWorkout(rawWorkout());
  assert.equal(result.ok, true);
  assert.equal(result.workout.weight, 40);
  assert.equal(browserContext.document, undefined);
});
