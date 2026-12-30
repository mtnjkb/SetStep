const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const test = require("node:test");
const { suggestProgression } = require("../progression.js");

test("matches the specification's progression examples", () => {
  assert.equal(
    suggestProgression({ reps: [12, 12, 12], weight: 60, repRange: { min: 8, max: 12 } }),
    62.5,
  );
  assert.equal(
    suggestProgression({ reps: [13, 14, 12], weight: 60, repRange: { min: 8, max: 12 } }),
    62.5,
  );
  assert.equal(
    suggestProgression({ reps: [10, 10, 10, 10], weight: 40, repRange: { min: 6, max: 10 } }),
    42.5,
  );
});

test("requires every set to reach or exceed the top of the rep range", () => {
  const repRange = { min: 8, max: 12 };

  assert.equal(suggestProgression({ reps: [11, 12, 12], weight: 60, repRange }), null);
  assert.equal(suggestProgression({ reps: [12, 11, 12], weight: 60, repRange }), null);
  assert.equal(suggestProgression({ reps: [7, 12, 12], weight: 60, repRange }), null);
  assert.equal(suggestProgression({ reps: [13, 11, 12], weight: 60, repRange }), null);
});

test("returns the workout weight plus 2.5 kg, including two-decimal weights", () => {
  assert.equal(
    suggestProgression({ reps: [12], weight: 60.01, repRange: { min: 8, max: 12 } }),
    62.51,
  );
});

test("returns no suggestion when the rep range is missing", () => {
  assert.equal(suggestProgression({ reps: [12, 12, 12], weight: 60 }), null);
  assert.equal(suggestProgression({ reps: [12, 12, 12], weight: 60, repRange: null }), null);
});

test("recalculates from the supplied workout without retaining prior results", () => {
  const repRange = { min: 8, max: 12 };

  assert.equal(suggestProgression({ reps: [12, 12, 12], weight: 60, repRange }), 62.5);
  assert.equal(suggestProgression({ reps: [12, 11, 12], weight: 60, repRange }), null);
});

test("rejects invalid reps, weights, and rep ranges", () => {
  assert.throws(() => suggestProgression({ reps: [], weight: 60, repRange: { min: 8, max: 12 } }));
  assert.throws(() => suggestProgression({ reps: [0], weight: 60, repRange: { min: 8, max: 12 } }));
  assert.throws(() => suggestProgression({ reps: [1.5], weight: 60, repRange: { min: 8, max: 12 } }));
  assert.throws(() => suggestProgression({ reps: [12], weight: 0, repRange: { min: 8, max: 12 } }));
  assert.throws(() => suggestProgression({ reps: [12], weight: 60.125, repRange: { min: 8, max: 12 } }));
  assert.throws(() => suggestProgression({ reps: [12], weight: 60, repRange: { min: 13, max: 12 } }));
});

test("exposes the same rule as a browser global without requiring the DOM", () => {
  const browserContext = {};
  const source = readFileSync(join(__dirname, "..", "progression.js"), "utf8");

  runInNewContext(source, browserContext);

  assert.equal(typeof browserContext.suggestProgression, "function");
  assert.equal(
    browserContext.suggestProgression({
      reps: [12, 12, 12],
      weight: 60,
      repRange: { min: 8, max: 12 },
    }),
    62.5,
  );
});
