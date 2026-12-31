const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const test = require("node:test");
const { shouldShowRecoveryWarning } = require("../recovery.js");

function workout(id, muscleGroup, date, time) {
  return { id, muscleGroup, date, time };
}

test("matches the specification's same-date, adjacent-date, and different-muscle examples", () => {
  const mondayChest = workout("monday-chest", "Chest", "2026-03-09");

  assert.equal(
    shouldShowRecoveryWarning([mondayChest], workout("later-chest", "Chest", "2026-03-09", "18:00")),
    true,
  );
  assert.equal(
    shouldShowRecoveryWarning([mondayChest], workout("tuesday-chest", "Chest", "2026-03-10")),
    true,
  );
  assert.equal(
    shouldShowRecoveryWarning([mondayChest], workout("wednesday-chest", "Chest", "2026-03-11")),
    false,
  );
  assert.equal(
    shouldShowRecoveryWarning([mondayChest], workout("monday-core", "Core", "2026-03-09")),
    false,
  );
});

test("warns for adjacent calendar dates across a daylight-saving change", () => {
  assert.equal(
    shouldShowRecoveryWarning(
      [workout("march-9", "Chest", "2026-03-09")],
      workout("march-10", "Chest", "2026-03-10"),
    ),
    true,
  );
});

test("checks future-dated workouts", () => {
  assert.equal(
    shouldShowRecoveryWarning(
      [workout("future-chest", "Chest", "2026-03-11")],
      workout("future-adjacent-chest", "Chest", "2026-03-10"),
    ),
    true,
  );
});

test("does not compare an edited workout with itself", () => {
  const editedWorkout = workout("edited", "Legs", "2026-03-10");

  assert.equal(shouldShowRecoveryWarning([editedWorkout], { ...editedWorkout }), false);
});

test("uses the current edited workouts and stops considering deleted workouts", () => {
  const editedWorkout = workout("edited", "Chest", "2026-03-11");
  const nearbyWorkout = workout("nearby", "Chest", "2026-03-13");

  assert.equal(
    shouldShowRecoveryWarning([editedWorkout, nearbyWorkout], {
      ...editedWorkout,
      date: "2026-03-10",
    }),
    false,
  );
  assert.equal(
    shouldShowRecoveryWarning([editedWorkout, workout("nearby", "Chest", "2026-03-11")], {
      ...editedWorkout,
      date: "2026-03-10",
    }),
    true,
  );
  assert.equal(
    shouldShowRecoveryWarning([nearbyWorkout], workout("new-chest", "Chest", "2026-03-13")),
    true,
  );
  assert.equal(
    shouldShowRecoveryWarning([], workout("new-chest", "Chest", "2026-03-13")),
    false,
  );
});

test("rejects malformed workout lists and invalid calendar dates", () => {
  assert.throws(() => shouldShowRecoveryWarning(null, workout("candidate", "Chest", "2026-03-09")), TypeError);
  assert.throws(() => shouldShowRecoveryWarning([], workout("candidate", "Chest", "2026-02-30")), RangeError);
  assert.throws(() => shouldShowRecoveryWarning([], workout("candidate", "Chest", "2026-03")), RangeError);
});

test("exposes the same rule as a browser global without requiring the DOM", () => {
  const browserContext = {};
  const calendarDateSource = readFileSync(join(__dirname, "..", "calendar-date.js"), "utf8");
  const source = readFileSync(join(__dirname, "..", "recovery.js"), "utf8");

  runInNewContext(calendarDateSource, browserContext);
  runInNewContext(source, browserContext);

  assert.equal(typeof browserContext.shouldShowRecoveryWarning, "function");
  assert.equal(
    browserContext.shouldShowRecoveryWarning(
      [workout("existing", "Chest", "2026-03-09")],
      workout("candidate", "Chest", "2026-03-10"),
    ),
    true,
  );
});
