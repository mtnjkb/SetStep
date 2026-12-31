# Set count

## Problem

Each workout has a number of sets and one rep value per set. The app needs to
represent and validate that relationship.

## Options

1. **Derive the set count** from the number of rep values.
2. **Store sets separately** as well as the rep values.

## Criteria

- Can the stored set count and rep values disagree?
- How much checking is needed to keep the data consistent?
- Is the workout shape easy to read?

## Choice

Derive the **set count from the rep values**. The saved workout has a `reps`
array and no separate `sets` property.

## Consequences

- A saved workout cannot contain a set count that disagrees with its number of
  rep values.
- The form still asks for a set count so it can render one rep input per set.
  `validation.js` checks that the number of entered rep values matches that
  count before saving.
- The saved shape is simpler to read: the `reps` array contains one value for
  each set, so its length is the set count. Storing both would require checking
  that they stay in sync.
