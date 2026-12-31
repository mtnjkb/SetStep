const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const test = require("node:test");
const { calculateHomeSummary, getDailyMotivationalQuote } = require("../home-data.js");

function workout(id, overrides = {}) {
  const savedOrder = Number(id.replace(/\D/g, "")) || 1;
  return {
    id,
    savedOrder,
    date: "2026-12-28",
    exercise: "Bench Press",
    muscleGroup: "Chest",
    weight: 60,
    reps: [12, 12, 12],
    repRange: { min: 8, max: 12 },
    ...overrides,
  };
}

test("counts Monday through Sunday and excludes dates after Sunday", () => {
  const workouts = [
    workout("monday", { date: "2026-12-21" }),
    workout("sunday", { date: "2026-12-27" }),
    workout("next-monday", { date: "2026-12-28" }),
  ];

  assert.equal(calculateHomeSummary(workouts, "2026-12-27").workoutCountThisWeek, 2);
});

test("starts a new week on Monday and excludes future dates within that week", () => {
  const workouts = [
    workout("previous-sunday", { date: "2026-12-27" }),
    workout("monday", { date: "2026-12-28" }),
    workout("future-tuesday", { date: "2026-12-29" }),
    workout("future-thursday", { date: "2026-12-31" }),
  ];

  assert.equal(calculateHomeSummary(workouts, "2026-12-28").workoutCountThisWeek, 1);
});

test("returns the three latest personal records and only latest-exercise progression suggestions", () => {
  const workouts = [
    workout("bench-old", {
      date: "2026-12-25",
      savedOrder: 1,
      weight: 60,
    }),
    workout("bench-latest", {
      date: "2026-12-26",
      savedOrder: 2,
      exercise: "  bench   press ",
      weight: 62.5,
      reps: [10, 10, 10],
    }),
    workout("squat", {
      date: "2026-12-27",
      savedOrder: 3,
      exercise: "Squat",
      weight: 80,
    }),
    workout("row", {
      date: "2026-12-27",
      savedOrder: 4,
      exercise: "Barbell Row",
      weight: 40,
    }),
    workout("press", {
      date: "2026-12-28",
      savedOrder: 5,
      exercise: "Overhead Press",
      weight: 30,
    }),
  ];

  const summary = calculateHomeSummary(workouts, "2026-12-28");

  assert.deepEqual(
    summary.personalRecords.map(({ id }) => id),
    ["press", "row", "squat"],
  );
  assert.deepEqual(summary.progressionSuggestions, [
    { exercise: "Overhead Press", suggestedWeight: 32.5 },
    { exercise: "Barbell Row", suggestedWeight: 42.5 },
    { exercise: "Squat", suggestedWeight: 82.5 },
  ]);
});

test("returns empty results when there are no workouts", () => {
  assert.deepEqual(calculateHomeSummary([], "2026-12-28"), {
    workoutCountThisWeek: 0,
    personalRecords: [],
    progressionSuggestions: [],
  });
});

test("selects one stable invented quote per date", () => {
  assert.equal(getDailyMotivationalQuote("2026-12-31"), getDailyMotivationalQuote("2026-12-31"));
  assert.notEqual(getDailyMotivationalQuote("2026-12-31"), "");
});

test("exposes calculations as browser globals without requiring the DOM", () => {
  const browserContext = {};
  const personalRecordSource = readFileSync(join(__dirname, "..", "personal-record.js"), "utf8");
  const progressionSource = readFileSync(join(__dirname, "..", "progression.js"), "utf8");
  const source = readFileSync(join(__dirname, "..", "home-data.js"), "utf8");

  runInNewContext(personalRecordSource, browserContext);
  runInNewContext(progressionSource, browserContext);
  runInNewContext(source, browserContext);

  assert.equal(typeof browserContext.calculateHomeSummary, "function");
  assert.equal(typeof browserContext.getDailyMotivationalQuote, "function");
  assert.equal(browserContext.document, undefined);
  assert.equal(browserContext.calculateHomeSummary([], "2026-12-28").workoutCountThisWeek, 0);
});
