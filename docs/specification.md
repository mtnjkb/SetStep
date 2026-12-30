# SetStep – Specification

## 1. Purpose
SetStep is a simple gym workout tracker that helps the user log workouts and apply three clear training rules:
1. Progression suggestion
2. Personal record detection
3. Recovery warning

The app runs entirely in the browser (plain HTML, CSS and JavaScript). No framework, no backend, no accounts.

## 2. Audience
- Individual gym-goers who want a lightweight way to track their workouts
- Students and teachers evaluating the portfolio project

## 3. Strong point
- The three business rules (progression, personal records, recovery) implemented clearly and correctly
- Clean visual polish that is easy to explain during the oral evaluation

## 4. Must-have features
- Add, view, edit and delete workouts
- Each workout contains:
  - Date (past, today or future)
  - Exercise (from a dropdown of common exercises **or** free text)
  - Muscle group (fixed list)
  - Weight in kg
  - Sets
  - Reps entered separately for each set
  - Rep range (set by the user)
- Data is saved in `localStorage`
- On first visit the app shows invented sample data
- The three business rules (see section 6)
- Input validation with clear error messages
- Responsive layout (works on phone and laptop)

## 5. Maybe features (nice to have, not required)
- Simple filtering or sorting of the workout list
- Light / dark mode
- Basic charts of progress over time

## 6. Business rules

### Rule 1 – Progression
**When:** After a workout is saved  
**Condition:** Every set of that exercise reached the **top** of the rep range the user set. Exercise names are matched using the same capital-letter-and-extra-space rule as personal records.  
**Action:** Suggest +2.5 kg for the next time this exercise is performed  

**Examples**
- Rep range = 8–12, set reps = 12, 12, 12 → suggest +2.5 kg
- Rep range = 6–10, set reps = 10, 10, 10, 10 → suggest +2.5 kg
- Rep range = 8–12, set reps = 12, 11, 12 → no suggestion
- Rep range = 8–12, set reps = 11, 12, 12 → no suggestion
- A previous `bench   press` workout and a new `Bench Press` workout are considered the same exercise

**Edge cases**
- If the user has not set a rep range → no suggestion
- Reaching the top of the rep range on only some sets → no suggestion
- Reps are evaluated for each set, not as an average or a single workout-wide value
- Weight is entered and stored in kg only
- Exercise names are normalized for matching as described in Rule 2

### Rule 2 – Personal Record
**When:** After a workout is saved  
**Condition:** The weight used for an exercise is higher than any previous weight for that same exercise  
**Action:** Flag the workout as a new personal record (PR)

**Examples**
- Previous best Bench Press = 60 kg, new entry = 62.5 kg → PR
- Same weight as previous best → no PR
- Different exercise name → treated as a different exercise
- `Bench Press`, `bench press`, and `  BENCH   Press ` are the same exercise
- `Bench` and `Bench Press` are different exercises

**Edge cases**
- First time an exercise is logged → automatically a PR
- Exercise names are the same if they match after ignoring capital letters and extra spaces
- Ignore leading and trailing spaces and normalize repeated spaces within an exercise name before comparison
- Capital letters and extra spaces do not create or separate exercises

### Rule 3 – Recovery
**When:** The user tries to save a workout  
**Condition:** The same muscle group has an existing workout on the same calendar date or on the calendar day immediately before or after the workout date  
**Action:** Show a clear warning (the user can still choose to save)

**Examples**
- Chest trained on Monday, new Chest workout on Monday at a later time → warning
- Chest trained on Monday, new Chest workout on Tuesday → warning
- Chest trained on Monday, new Chest workout on Wednesday → no warning
- Arms trained on Monday, new Core workout on Monday → no warning
- Legs trained on Monday, new Legs workout on Tuesday → warning

**Edge cases**
- The workout time does not affect the recovery rule; only calendar dates are compared
- A workout two calendar days apart → no warning
- Different muscle groups → no warning
- Editing a workout does not compare it with itself
- Future-dated workouts are also checked against existing entries

## 7. Fixed lists

### Muscle groups (fixed)
- Chest
- Back
- Legs
- Shoulders
- Arms
- Core

### Exercises
- A dropdown with common exercises (exact list to be decided later)
- Plus a free-text option so the user can add any exercise name

## 8. Input checks
The app must reject or warn on:
- Empty required fields
- Negative or zero weight
- Sets less than 1
- Reps entered for a set less than 1
- Invalid date format
- Weight that is not a number

Clear, user-friendly error messages must be shown. The app must never crash on bad input.

## 9. Data storage
- All data lives in `localStorage`
- On first visit (empty storage) the app loads invented sample data, for example:
  - Bench Press – 60 kg – 3 sets – set reps 10, 10, 10 – Chest
  - (further sample entries can be added later)

## 10. What is not included
- User accounts / login
- Nutrition tracking
- AI coaching or recommendations beyond the three rules
- Camera / computer-vision rep counting
- Social features / sharing
- Backend or database
- Any external API keys

## 11. Technical constraints
- Plain HTML, CSS and JavaScript only
- No framework (no React, Vue, etc.)
- Everything runs in the browser

## 12. Still unclear or missing for testing

### Progression
- Which saved weight is used as the starting value for the +2.5 kg suggestion when the current workout has multiple set weights or a different weight per set
- Whether decimal kg weights and the suggested +2.5 kg result need rounding rules or a required precision
- Whether progression should compare the workout against immediately previous entries, the best previous entry, or any earlier entry for the normalized exercise name
- Which entry counts for future-dated workouts or workouts entered out of chronological order

### Personal records
- Whether a PR is preserved or recalculated after a workout is edited or deleted
- Whether PR comparison uses the workout date, save order, or a stored PR value when entries are not entered in chronological order
- How symbols, punctuation, accented letters, and non-space whitespace are handled in exercise-name matching

### Recovery
- How missing, invalid, or out-of-range dates should be handled before the recovery comparison
- Whether timezone or daylight-saving differences should affect “calendar day”
- Whether a deleted or edited workout is removed from recovery checks immediately