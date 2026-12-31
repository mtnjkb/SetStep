const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const test = require("node:test");
const { calculateHomeSummary } = require("../home-data.js");
const { findPersonalRecordIds } = require("../personal-record.js");
const { suggestProgression } = require("../progression.js");
const { shouldShowRecoveryWarning } = require("../recovery.js");
const { createWorkoutStore } = require("../workouts.js");

const storageKey = "setstep.workouts";
const fixedToday = "2026-12-31";

function createFakeStorage(initialValue = null) {
  return {
    value: initialValue,
    getError: null,
    setError: null,
    getItem(key) {
      if (this.getError) {
        throw this.getError;
      }
      assert.equal(key, storageKey);
      return this.value;
    },
    setItem(key, value) {
      if (this.setError) {
        throw this.setError;
      }
      assert.equal(key, storageKey);
      this.value = value;
    },
  };
}

function createTestStore(storage = createFakeStorage()) {
  let nextId = 1;
  const store = createWorkoutStore(storage, {
    createId: () => `created-${nextId++}`,
    today: fixedToday,
  });
  return { store, storage };
}

function workoutInput(overrides = {}) {
  return {
    date: "2026-12-31",
    exercise: "Overhead Press",
    muscleGroup: "Shoulders",
    weight: 40,
    reps: [8, 8, 7],
    repRange: { min: 6, max: 10 },
    ...overrides,
  };
}

test("seeds invented workouts once, demonstrating all three training rules", () => {
  const { store, storage } = createTestStore();
  const workouts = store.readWorkouts();

  assert.equal(workouts.length, 3);
  assert.deepEqual(
    workouts.map(({ id, savedOrder }) => ({ id, savedOrder })),
    [
      { id: "sample-bench-60", savedOrder: 1 },
      { id: "sample-bench-62-5", savedOrder: 2 },
      { id: "sample-squat", savedOrder: 3 },
    ],
  );
  assert.deepEqual(
    workouts.map(({ date }) => date),
    ["2026-12-30", fixedToday, fixedToday],
  );
  assert.equal(
    suggestProgression({
      reps: workouts[0].reps,
      weight: workouts[0].weight,
      repRange: workouts[0].repRange,
    }),
    62.5,
  );
  assert.equal(suggestProgression(workouts[2]), 82.5);
  assert.deepEqual(
    calculateHomeSummary(workouts, fixedToday).progressionSuggestions,
    [{ exercise: "Squat", suggestedWeight: 82.5 }],
  );
  assert.deepEqual(findPersonalRecordIds(workouts), [
    "sample-bench-60",
    "sample-bench-62-5",
    "sample-squat",
  ]);
  assert.equal(
    shouldShowRecoveryWarning(workouts, {
      id: "new-chest-workout",
      muscleGroup: "Chest",
      date: "2026-12-31",
    }),
    true,
  );

  assert.deepEqual(store.readWorkouts(), workouts);
  assert.equal(JSON.parse(storage.value).workouts.length, 3);
});

test("keeps existing saved workout dates unchanged", () => {
  const savedState = {
    version: 1,
    nextSavedOrder: 2,
    workouts: [
      {
        id: "existing-workout",
        savedOrder: 1,
        date: "2020-01-02",
        exercise: "Bench Press",
        muscleGroup: "Chest",
        weight: 60,
        reps: [10, 10, 10],
        repRange: { min: 8, max: 12 },
      },
    ],
  };
  const savedValue = JSON.stringify(savedState);
  const { store, storage } = createTestStore(createFakeStorage(savedValue));

  assert.deepEqual(store.readWorkouts(), savedState.workouts);
  assert.equal(storage.value, savedValue);
});

test("adds workouts with generated ids and savedOrder, then updates without changing either", () => {
  const { store } = createTestStore();
  const addedWorkouts = store.addWorkout(workoutInput());
  const added = addedWorkouts.at(-1);

  assert.equal(added.id, "created-1");
  assert.equal(added.savedOrder, 4);
  assert.equal(added.reps.length, 3);
  assert.equal(Object.hasOwn(added, "sets"), false);

  const updatedWorkouts = store.updateWorkout(
    added.id,
    workoutInput({ date: "2026-12-30", weight: 42.5 }),
  );
  const updated = updatedWorkouts.at(-1);

  assert.equal(updated.id, added.id);
  assert.equal(updated.savedOrder, added.savedOrder);
  assert.equal(updated.date, "2026-12-30");
  assert.equal(updated.weight, 42.5);
});

test("deleting every workout keeps storage initialized and does not reuse savedOrder", () => {
  const { store } = createTestStore();

  for (const { id } of store.readWorkouts()) {
    store.deleteWorkout(id);
  }

  assert.deepEqual(store.readWorkouts(), []);
  const [added] = store.addWorkout(workoutInput());
  assert.equal(added.savedOrder, 4);
  assert.deepEqual(store.readWorkouts(), [added]);
});

test("reports unknown workout ids without writing storage", () => {
  const { store, storage } = createTestStore();
  store.readWorkouts();
  const savedValue = storage.value;

  assert.throws(() => store.updateWorkout("missing", workoutInput()), /was not found/);
  assert.throws(() => store.deleteWorkout("missing"), /was not found/);
  assert.equal(storage.value, savedValue);
});

test("reports broken JSON and never replaces it with sample data", () => {
  const storage = createFakeStorage("{");
  const { store } = createTestStore(storage);

  assert.throws(() => store.readWorkouts(), {
    name: "SyntaxError",
    message: "Stored workouts contain invalid JSON.",
  });
  assert.throws(() => store.addWorkout(workoutInput()), {
    name: "SyntaxError",
    message: "Stored workouts contain invalid JSON.",
  });
  assert.equal(storage.value, "{");
});

test("rejects damaged workout content without replacing stored data", () => {
  for (const [field, expectedMessage] of [
    ["muscleGroup", /Choose a muscle group/],
    ["reps", /rep value/],
  ]) {
    const damagedWorkout = {
      id: "damaged-workout",
      savedOrder: 1,
      date: fixedToday,
      exercise: "Overhead Press",
      muscleGroup: "Shoulders",
      weight: 40,
      reps: [8, 8, 7],
      repRange: { min: 6, max: 10 },
    };
    delete damagedWorkout[field];

    const savedValue = JSON.stringify({
      version: 1,
      nextSavedOrder: 2,
      workouts: [damagedWorkout],
    });
    const { store, storage } = createTestStore(createFakeStorage(savedValue));

    assert.throws(() => store.readWorkouts(), (error) => {
      assert.equal(error.name, "TypeError");
      assert.match(error.message, /Stored workout content is invalid/);
      assert.match(error.message, expectedMessage);
      return true;
    });
    assert.throws(() => store.addWorkout(workoutInput()), /Stored workout content is invalid/);
    assert.equal(storage.value, savedValue);
  }
});

test("surfaces blocked reads and does not substitute sample data", () => {
  const storage = createFakeStorage();
  storage.getError = new Error("Access denied");
  const { store } = createTestStore(storage);

  assert.throws(() => store.readWorkouts(), (error) => {
    assert.match(error.message, /Unable to read workouts/);
    assert.equal(error.cause, storage.getError);
    return true;
  });
  assert.equal(storage.value, null);
});

test("surfaces full-storage writes and leaves the previously saved workouts unchanged", () => {
  const { store, storage } = createTestStore();
  store.readWorkouts();
  const savedValue = storage.value;
  storage.setError = new Error("Quota exceeded");

  assert.throws(() => store.addWorkout(workoutInput()), (error) => {
    assert.match(error.message, /Unable to save workouts/);
    assert.equal(error.cause, storage.setError);
    return true;
  });
  assert.equal(storage.value, savedValue);
});

test("exposes the store factory as a browser global without requiring the DOM", () => {
  const browserContext = { localStorage: createFakeStorage() };
  const calendarDateSource = readFileSync(join(__dirname, "..", "calendar-date.js"), "utf8");
  const validationSource = readFileSync(join(__dirname, "..", "validation.js"), "utf8");
  const workoutsSource = readFileSync(join(__dirname, "..", "workouts.js"), "utf8");

  runInNewContext(calendarDateSource, browserContext);
  runInNewContext(validationSource, browserContext);
  runInNewContext(workoutsSource, browserContext);

  assert.equal(typeof browserContext.createWorkoutStore, "function");
  const browserStore = browserContext.createWorkoutStore(browserContext.localStorage, {
    createId: () => "browser-id",
    today: fixedToday,
  });
  const [sample] = browserStore.readWorkouts();

  assert.equal(sample.id, "sample-bench-60");
  assert.equal(browserContext.document, undefined);
});
