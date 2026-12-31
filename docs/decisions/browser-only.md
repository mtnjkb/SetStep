# Browser-only application

## Problem

SetStep is a school assignment, and I have not learned back end development yet.
The app therefore needs to run without a server.

## Options

1. **Browser-only** — run the app logic in the browser and keep workouts in
   browser storage.
2. **Back end** — send workout data to a server and run some of the app logic
   there.

## Criteria

- Fit the scope of the school assignment and the skills I have learned.
- Make clear what users can change and where their workout data lives.
- Identify what would need to become server-side in a real app.

## Choice

Use the **browser-only** approach. The app is plain HTML, CSS and JavaScript,
and `workouts.js` stores workouts in `localStorage`.

## Consequences

- Browser JavaScript and `localStorage` are under the user's control. A user
  can change or bypass client-side checks and edit stored workout data.
- Workouts are kept in that browser's local storage, not shared with another
  device. Clearing the browser's site data removes them.
- In a real app, `workouts.js`'s storage, workout records, and sample-data
  initialization would be replaced by server-side persistence and data
  handling. The server would also need to enforce the validation in
  `validation.js` and workout rules in `personal-record.js`, `progression.js`,
  and `recovery.js`. `home-data.js`'s summary could be calculated there too;
  `calendar-date.js` provides date logic used by validation and recovery.
- The form, history, home-screen rendering, navigation, and PR celebration in
  `workout-form.js`, `workout-history.js`, `home.js`, `app.js`, and
  `personal-record-celebration.js` are browser UI and would remain client-side.
