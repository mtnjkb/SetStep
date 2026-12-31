const assert = require("node:assert/strict");
const test = require("node:test");
const { sortWorkoutsNewestFirst } = require("../workout-history.js");

test("sorts by newest workout date, then later saved order, without mutating input", () => {
  const workouts = [
    { id: "older", date: "2026-12-29", savedOrder: 5 },
    { id: "same-date-first", date: "2026-12-31", savedOrder: 2 },
    { id: "newest", date: "2027-01-01", savedOrder: 1 },
    { id: "same-date-later", date: "2026-12-31", savedOrder: 7 },
  ];

  const sorted = sortWorkoutsNewestFirst(workouts);

  assert.deepEqual(
    sorted.map(({ id }) => id),
    ["newest", "same-date-later", "same-date-first", "older"],
  );
  assert.notEqual(sorted, workouts);
  assert.deepEqual(
    workouts.map(({ id }) => id),
    ["older", "same-date-first", "newest", "same-date-later"],
  );
});
