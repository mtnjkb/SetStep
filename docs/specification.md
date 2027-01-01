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
  - One weight applies to all of the workout's sets
- Data is saved in `localStorage`
- On first visit the app shows invented sample data
- The three business rules (see section 6)
- Input validation with clear error messages
- Responsive layout (works on phone and laptop)

### Home screen
The Home screen shows:
- One invented motivational quote per local calendar day, selected consistently for that day from a short list. Quotes are not attributed to real people.
- The number of workouts in the current week, where the week runs Monday through Sunday. Workouts dated after today are not counted.
- The three latest workouts that qualify as personal records, using the personal-record ordering rules in section 6.
- Next-weight suggestions based only on the latest workout of each exercise. Exercise names use the same matching rules as personal records, and a suggestion appears only when the progression rule in section 6 returns one.
- An “Add workout” button that opens the workout form.

Lists with no matching entries show a friendly explanation instead of being left blank.

**Examples**
- If today is Sunday, December 27, Monday, December 21 through Sunday, December 27 are in the current week. A workout dated Monday, December 28 is in the next week and is not counted.
- If today is Monday, December 28, the current week starts on December 28; a workout dated Sunday, December 27 is not counted.
- If today is Wednesday, December 30, workouts dated Thursday, December 31 or later do not count toward this week's number, even though they are in the same Monday–Sunday week.
- For Bench Press workouts at 60 kg and then 62.5 kg, if the latest workout reached the top of its rep range on every set, the Home screen suggests 65 kg. If only the earlier workout reached the top, no Bench Press suggestion is shown.
- `Bench Press`, ` bench   press `, and `BENCH PRESS` refer to the same exercise for choosing its latest workout. `Bench-Press` remains a different exercise.

## 5. Maybe features (nice to have, not required)
- Simple filtering or sorting of the workout list
- Light / dark mode
- Basic charts of progress over time

## 6. Business rules

### Rule 1 – Progression
**When:** After a workout is saved or edited  
**Condition:** Every set in the saved workout reached the top of the rep range the user set. A rep count above the top of the range also counts as reaching it. Progression looks only at the saved workout itself, not at earlier or later workouts.  
**Action:** Suggest the workout's weight +2.5 kg for the next time this exercise is performed  

**Examples**
- Rep range = 8–12, set reps = 12, 12, 12 → suggest +2.5 kg
- Rep range = 8–12, set reps = 13, 14, 12 → suggest the workout weight +2.5 kg
- Rep range = 6–10, set reps = 10, 10, 10, 10 → suggest +2.5 kg
- Rep range = 8–12, set reps = 12, 11, 12 → no suggestion
- Rep range = 8–12, set reps = 11, 12, 12 → no suggestion
- A workout at 60 kg with set reps 12, 12, 12 and a rep range of 8–12 suggests 62.5 kg

**Edge cases**
- If the user has not set a rep range → no suggestion
- Reaching the top of the rep range on only some sets → no suggestion
- Reps are evaluated for each set, not as an average or a single workout-wide value
- A workout has one weight in kg that applies to all of its sets
- The suggestion is the saved workout's weight plus 2.5 kg
- Weights may have at most two decimal places
- The saved workout is edited: progression is recalculated immediately from the edited workout
- The saved workout is deleted: there is no longer a workout from which to show its suggestion

### Rule 2 – Personal Record
**When:** After a workout is added, edited or deleted  
**Condition:** Personal records are never stored. After every add, edit or delete, they are recalculated. Exercise names are the same when they match after ignoring capital letters, leading and trailing spaces and repeated spaces. Punctuation and accents still count. A workout is a PR if its weight is higher than all earlier workouts of the same exercise, ordered by date, then by the order in which the workouts were first saved.  
**Action:** Flag the workout as a new personal record (PR)

**Examples**
- Previous best Bench Press = 60 kg, new entry = 62.5 kg → PR
- Same weight as previous best → no PR
- Different exercise name → treated as a different exercise
- `Bench Press` and `bench press` are the same exercise
- `  Bench   Press  ` and `Bench Press` are the same exercise
- `Bench` and `Bench Press` are different exercises
- `Bench-Press` and `Bench Press` are different exercises
- `Café` and `Cafe` are different exercises
- A 60 kg Bench Press workout saved first on Monday and a 62.5 kg Bench Press workout saved second on Monday: the 60 kg workout is the first PR, and the 62.5 kg workout is also a PR
- Editing an earlier 60 kg Bench Press workout to 65 kg makes that workout a PR and makes a later 62.5 kg Bench Press workout no longer a PR

**Edge cases**
- First time an exercise is logged → automatically a PR
- Exercise names are matched after ignoring capital letters, leading and trailing spaces and repeated spaces
- Punctuation and accents remain significant in exercise names
- A workout's PR status changes immediately after an edit or delete
- PRs are recalculated rather than preserved in stored data

### Rule 3 – Recovery
**When:** The user tries to add or edit a workout  
**Condition:** The same muscle group has an existing workout on the same calendar date or on the calendar day immediately before or after the workout date. Edited and deleted workouts count immediately in recovery checks.  
**Action:** Show a clear warning (the user can still choose to save)

**Examples**
- Chest trained on Monday, new Chest workout on Monday at a later time → warning
- Chest trained on Monday, new Chest workout on Tuesday → warning
- Chest trained on Monday, new Chest workout on Wednesday → no warning
- Arms trained on Monday, new Core workout on Monday → no warning
- Legs trained on Monday, new Legs workout on Tuesday → warning
- A Chest workout is changed from Wednesday to Tuesday; it now makes Tuesday and Wednesday recovery warnings appear immediately
- Workouts saved on March 9 and March 10 across a daylight-saving change are compared as adjacent calendar dates → warning

**Edge cases**
- The workout time does not affect the recovery rule; only calendar dates are compared
- Calendar dates are compared without applying time zones or daylight-saving adjustments
- A workout two calendar days apart → no warning
- Different muscle groups → no warning
- Editing a workout does not compare it with itself
- Future-dated workouts are also checked against existing entries
- Edited workouts affect the warning immediately
- Deleted workouts stop affecting the warning immediately

## 7. Fixed lists

### Muscle groups (fixed)
- Chest
- Back
- Legs
- Shoulders
- Arms
- Core

### Exercises
- Bench Press
- Incline Dumbbell Press
- Squat
- Romanian Deadlift
- Lat Pulldown
- Barbell Row
- Overhead Press
- Lateral Raise
- Bicep Curl
- Triceps Pushdown
- Plank
- Plus Other… as a free-text option for any exercise name

## 8. Input checks
The app must reject or warn on:
- Empty required fields
- Negative or zero weight
- Weight greater than 1000 kg
- Sets less than 1
- More than 20 sets
- Reps entered for a set less than 1
- Invalid or missing date
- Weight that is not a number
- Weight with more than two decimal places

**Examples**
- `2026-02-30` is not accepted as a workout date
- `60.125 kg` is rejected because it has three decimal places
- `60.125 kg` is not accepted even if the extra decimal is entered as a zero

Clear, user-friendly error messages must be shown. The app must never crash on bad input.

### Workout validation behavior
- Trim text values before validating or saving them. Exercise names may be free text, but may not be empty after trimming.
- Muscle group must exactly match one of the fixed muscle groups listed above.
- Dates use the `YYYY-MM-DD` format and must be real calendar dates. Past, today and future dates are allowed.
- Weight is entered as an ordinary decimal using a dot or comma, with no more than two digits after the separator. Commas are converted to decimal points when saved. Exponent notation is not accepted.
- Weight must not exceed 1000 kg.
- Sets must be between 1 and 20, and each set's reps must be a positive whole number. The number of rep values must equal the set count.
- A blank rep range means no rep range and is saved as `null`. If either bound is entered, both are required. Bounds must be positive whole numbers, and the minimum may not be greater than the maximum.
- Workout validation accepts raw text fields `date`, `exercise`, `muscleGroup`, `weight`, and `sets`, a `reps` array with one text value per set, and `repRange` with `min` and `max` text values. It is performed by a browser-compatible function without DOM access and returns either `{ ok: true, workout }` with a clean workout object (`date`, `exercise`, `muscleGroup`, numeric `weight`, numeric `reps` array, and `repRange`) or `{ ok: false, errors }` with field-keyed lists of messages. The store supplies workout IDs and saved order.

## 9. Data storage
- All data lives in `localStorage`
- Invented sample data with dates relative to today is loaded only when nothing has been saved yet:
  - Bench Press – 60 kg – 3 sets – set reps 12, 12, 12 – 8–12 rep range – Chest – dated yesterday
  - Bench Press – 62.5 kg – 3 sets – set reps 10, 10, 10 – 8–12 rep range – Chest – dated today
  - Squat – 80 kg – 3 sets – set reps 10, 10, 10 – 6–10 rep range – Legs – dated today
- If the user deletes all workouts, the saved workout list stays empty; it does not reload the sample data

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