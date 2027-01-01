# SetStep

[Open SetStep online](https://mtnjkb.github.io/SetStep/)

A simple gym app to log your workouts, see your training history and track your progress, with suggestions for when to add weight.

## Goal
- what is the purpose of SetStep?
SetStep is a gym app that allows users to log their workouts, view their training history and track their fitness progress. It also provides suggestions on when to increase weights which can lead to encouragement of continuous improvement.

- who is it for?
This app is designed for anyone who goes to the gym, from beginners to experienced athletes. The goal is to make workout tracking and physical exercising easier. It helps users stay consistent while working towards their fitness goals.

- what makes it stand out?
SetStep combines workout tracking and progress monitoring with smart weight-increase suggestions. By encouraging progressive overload, it helps users know when to challenge themselves and gradually become stronger. It also flags new personal records and warns you when you train the same muscle group again on the same day or the day before or after.

- why did I make this app?
I go to the gym myself and know the struggle of working out without knowing where to start and how far I can go. By tracking my training and increasing my effort over time, I managed to turn my sloppy habits into a well-structured lifestyle upgrade. By sharing this mindset and knowledge, I want to help more people who struggle with this side of life.

## Run the app

Use either option:

- In VS Code, open the project with the Live Server extension and choose **Open with Live Server** for `index.html`.
- Open `index.html` directly in a browser.

## Run the tests

Install Node.js if needed, open a terminal in the project folder, and run:

```sh
npm test
```

## Project map

| File | Task | Files it uses / connects to |
| --- | --- | --- |
| [.github/skills/pre-commit-check/SKILL.md](./.github/skills/pre-commit-check/SKILL.md) | Defines the checks and no-commit rule for the pre-commit skill. | [package.json](./package.json), [docs/specification.md](./docs/specification.md), current diff |
| [.gitignore](./.gitignore) | Excludes generated files, caches, dependencies, and local environment data from Git. | — |
| [AGENTS.md](./AGENTS.md) | Gives project-specific instructions to coding agents. | [docs/specification.md](./docs/specification.md), [package.json](./package.json) |
| [LICENSE](./LICENSE) | States the project's MIT licence terms. | — |
| [README.md](./README.md) | Introduces the app and documents running, testing, project files, sources, licence, and AI use. | [index.html](./index.html), [package.json](./package.json), [LICENSE](./LICENSE) |
| [app.js](./app.js) | Switches between the app's Home, workout form, and history views. | [index.html](./index.html), [home.js](./home.js), [workout-form.js](./workout-form.js) |
| [calendar-date.js](./calendar-date.js) | Validates calendar dates and converts them to calendar-day numbers. | — |
| [docs/decisions/browser-only.md](./docs/decisions/browser-only.md) | Records the decision to keep app logic and workout storage in the browser. | [workouts.js](./workouts.js), [validation.js](./validation.js), [personal-record.js](./personal-record.js), [progression.js](./progression.js), [recovery.js](./recovery.js), [home-data.js](./home-data.js), [calendar-date.js](./calendar-date.js), [workout-form.js](./workout-form.js), [workout-history.js](./workout-history.js), [home.js](./home.js), [app.js](./app.js), [personal-record-celebration.js](./personal-record-celebration.js) |
| [docs/decisions/exercise-input.md](./docs/decisions/exercise-input.md) | Records the exercise dropdown and custom-name input decision. | [index.html](./index.html), [workout-form.js](./workout-form.js), [validation.js](./validation.js) |
| [docs/decisions/set-count.md](./docs/decisions/set-count.md) | Records why set count is derived from the reps array. | [validation.js](./validation.js), [workouts.js](./workouts.js) |
| [docs/specification.md](./docs/specification.md) | Defines the product requirements and the three business rules. | — |
| [home-data.js](./home-data.js) | Calculates Home screen totals, recent personal records, progression suggestions, and daily quotes. | [personal-record.js](./personal-record.js), [progression.js](./progression.js) |
| [home.js](./home.js) | Reads workouts and renders and refreshes the Home screen. | [index.html](./index.html), [workouts.js](./workouts.js), [home-data.js](./home-data.js), [workout-form.js](./workout-form.js) |
| [index.html](./index.html) | Defines the app's screens, controls, and script loading order. | [style.css](./style.css), [progression.js](./progression.js), [personal-record.js](./personal-record.js), [calendar-date.js](./calendar-date.js), [recovery.js](./recovery.js), [validation.js](./validation.js), [workouts.js](./workouts.js), [home-data.js](./home-data.js), [workout-history.js](./workout-history.js), [personal-record-celebration.js](./personal-record-celebration.js), [workout-form.js](./workout-form.js), [home.js](./home.js), [app.js](./app.js) |
| [personal-record-celebration.js](./personal-record-celebration.js) | Adds and removes the brief, motion-preference-aware PR celebration. | [workout-form.js](./workout-form.js), [style.css](./style.css) |
| [personal-record.js](./personal-record.js) | Normalizes exercise names and detects personal records. | — |
| [progression.js](./progression.js) | Suggests the next weight when every set reaches the rep-range top. | — |
| [recovery.js](./recovery.js) | Checks whether the same muscle group was trained on an adjacent calendar day. | [calendar-date.js](./calendar-date.js) |
| [style.css](./style.css) | Styles the app layout, controls, responsive screens, and animations. | [index.html](./index.html), [personal-record-celebration.js](./personal-record-celebration.js) |
| [test/home-data.test.js](./test/home-data.test.js) | Tests Home summaries, quotes, and browser-compatible calculation setup. | [home-data.js](./home-data.js), [personal-record.js](./personal-record.js), [progression.js](./progression.js) |
| [test/personal-record.test.js](./test/personal-record.test.js) | Tests PR detection, ordering, and exercise-name matching. | [personal-record.js](./personal-record.js) |
| [test/progression.test.js](./test/progression.test.js) | Tests next-weight suggestions and invalid progression inputs. | [progression.js](./progression.js) |
| [test/recovery.test.js](./test/recovery.test.js) | Tests recovery warnings and calendar-date edge cases. | [recovery.js](./recovery.js), [calendar-date.js](./calendar-date.js) |
| [test/validation.test.js](./test/validation.test.js) | Tests workout validation, error cases, and browser-compatible setup. | [validation.js](./validation.js), [calendar-date.js](./calendar-date.js) |
| [test/workout-history.test.js](./test/workout-history.test.js) | Tests newest-first workout ordering without mutating input. | [workout-history.js](./workout-history.js) |
| [test/workouts.test.js](./test/workouts.test.js) | Tests sample data, storage, and adding, updating, and deleting workouts. | [workouts.js](./workouts.js), [validation.js](./validation.js), [home-data.js](./home-data.js), [personal-record.js](./personal-record.js), [progression.js](./progression.js), [recovery.js](./recovery.js), [calendar-date.js](./calendar-date.js) |
| [validation.js](./validation.js) | Validates and normalizes raw workout form values without DOM access. | [calendar-date.js](./calendar-date.js) |
| [workout-form.js](./workout-form.js) | Handles form input, validation feedback, save/edit/delete actions, and recovery confirmation. | [index.html](./index.html), [validation.js](./validation.js), [workouts.js](./workouts.js), [recovery.js](./recovery.js), [personal-record.js](./personal-record.js), [progression.js](./progression.js), [workout-history.js](./workout-history.js), [personal-record-celebration.js](./personal-record-celebration.js), [home.js](./home.js) |
| [workout-history.js](./workout-history.js) | Sorts and renders workout history and delegates edit/delete actions. | Called by [workout-form.js](./workout-form.js); its generated classes are styled by [style.css](./style.css). |
| [workouts.js](./workouts.js) | Loads, validates, and persists workout records in `localStorage`; seeds first-use examples. | [validation.js](./validation.js) |
| [package.json](./package.json) | Defines the `npm test` command using Node's built-in test runner. | — |

## Sources and licence

The project is licensed under the MIT licence; see [LICENSE](./LICENSE). The app uses no external libraries, image assets, or font files; its CSS font stack uses fonts available on the user's system. No external tutorials or other sources are referenced in the project files.

## AI use

- **Claude (chat):** planning, prompts, spelling feedback, and code checking.
- **Grok:** the first specification, `AGENTS.md`, and the first versions of the three rules and their tests.
- **GitHub Copilot (model Auto):** later features and fixes, review, and drafts of the skill and decision records.
- **First empty screens:** `index.html`, `app.js`, and `style.css` were made with either Grok or GitHub Copilot; the specific tool was not recorded.

Commits `62bbacc`, `1646197`, `5be5ddc`, `f49af09`, `e41f2e6`, and `e87b1bb` do not mention AI, although AI wrote them. Commit `a85b9d3` says “MODEL” instead of naming the model.

Changes made with GitHub Copilot were checked by reading the diff and, depending on the change, running npm test or trying the app in the browser. The commit messages say what was checked. Commits 62bbacc, 1646197, 5be5ddc, f49af09, e41f2e6 and e87b1bb do not record any check. A mistake in exercise name matching from this early work was found later and fixed, with a failing test first.
