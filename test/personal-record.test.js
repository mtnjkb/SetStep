const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const test = require("node:test");
const { findPersonalRecordIds } = require("../personal-record.js");

test("matches the specification's personal-record examples", () => {
  const workouts = [
    { id: "bench-60", exercise: "Bench Press", weight: 60, date: "2026-01-05", savedOrder: 1 },
    { id: "bench-62-5", exercise: "Bench Press", weight: 62.5, date: "2026-01-06", savedOrder: 2 },
    { id: "bench-62-5-tie", exercise: "Bench Press", weight: 62.5, date: "2026-01-07", savedOrder: 3 },
    { id: "squat-60", exercise: "Squat", weight: 60, date: "2026-01-08", savedOrder: 4 },
  ];

  assert.deepEqual(findPersonalRecordIds(workouts), ["bench-60", "bench-62-5", "squat-60"]);
});

test("uses savedOrder to process same-date workouts, regardless of array order", () => {
  const workouts = [
    { id: "bench-62-5", exercise: "Bench Press", weight: 62.5, date: "2026-01-05", savedOrder: 2 },
    { id: "bench-60", exercise: "Bench Press", weight: 60, date: "2026-01-05", savedOrder: 1 },
  ];

  assert.deepEqual(findPersonalRecordIds(workouts), ["bench-60", "bench-62-5"]);
});

test("normalizes case and spacing but preserves punctuation and accents", () => {
  const names = [
    "Bench Press",
    "bench press",
    "Bench",
    "Bench-Press",
    "Café",
    "Cafe",
  ];
  const workouts = names.map((exercise, index) => ({
    id: `workout-${index}`,
    exercise,
    weight: 60,
    date: `2026-01-${String(index + 1).padStart(2, "0")}`,
    savedOrder: index + 1,
  }));

  assert.deepEqual(
    findPersonalRecordIds(workouts),
    ["workout-0", "workout-2", "workout-3", "workout-4", "workout-5"],
  );
});

test("treats case and repeated spaces as equivalent when detecting PRs", () => {
  const workouts = [
    { id: "bench-60", exercise: "Bench Press", weight: 60, date: "2026-01-05", savedOrder: 1 },
    { id: "bench-50", exercise: "  bench   press ", weight: 50, date: "2026-01-06", savedOrder: 2 },
  ];

  assert.deepEqual(findPersonalRecordIds(workouts), ["bench-60"]);
});

test("recalculates PRs after an earlier workout is edited", () => {
  const workouts = [
    { id: "bench-60", exercise: "Bench Press", weight: 60, date: "2026-01-05", savedOrder: 1 },
    { id: "bench-62-5", exercise: "Bench Press", weight: 62.5, date: "2026-01-06", savedOrder: 2 },
  ];

  assert.deepEqual(findPersonalRecordIds(workouts), ["bench-60", "bench-62-5"]);
  workouts[0].weight = 65;
  assert.deepEqual(findPersonalRecordIds(workouts), ["bench-60"]);
});

test("recalculates PRs from the current list after a workout is deleted", () => {
  const workouts = [
    { id: "bench-60", exercise: "Bench Press", weight: 60, date: "2026-01-05", savedOrder: 1 },
    { id: "bench-62-5", exercise: "Bench Press", weight: 62.5, date: "2026-01-06", savedOrder: 2 },
  ];

  assert.deepEqual(findPersonalRecordIds(workouts), ["bench-60", "bench-62-5"]);
  assert.deepEqual(findPersonalRecordIds([workouts[1]]), ["bench-62-5"]);
  assert.deepEqual(findPersonalRecordIds([]), []);
});

test("rejects workouts missing data needed for PR ordering or comparison", () => {
  const workout = {
    id: "bench-60",
    exercise: "Bench Press",
    weight: 60,
    date: "2026-01-05",
    savedOrder: 1,
  };

  assert.throws(() => findPersonalRecordIds(null), TypeError);
  assert.throws(() => findPersonalRecordIds([{ ...workout, savedOrder: undefined }]), RangeError);
  assert.throws(() => findPersonalRecordIds([{ ...workout, date: "not-a-date" }]), RangeError);
});

test("exposes the same rule as a browser global without requiring the DOM", () => {
  const browserContext = {};
  const source = readFileSync(join(__dirname, "..", "personal-record.js"), "utf8");

  runInNewContext(source, browserContext);

  assert.equal(typeof browserContext.findPersonalRecordIds, "function");
  assert.deepEqual(
    Array.from(
      browserContext.findPersonalRecordIds([
        {
          id: "bench-60",
          exercise: "Bench Press",
          weight: 60,
          date: "2026-01-05",
          savedOrder: 1,
        },
      ]),
    ),
    ["bench-60"],
  );
});
