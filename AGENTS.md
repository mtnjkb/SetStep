# SetStep

## Project
School portfolio workout tracker: plain HTML, CSS, and JavaScript; no framework or backend.
Read [docs/specification.md](docs/specification.md) first; it is the source of truth.

## Layout
- `index.html`, `style.css` — page structure and presentation.
- `app.js`, `home.js`, `workout-form.js`, `workout-history.js`, `personal-record-celebration.js` — browser UI.
- `validation.js`, `workouts.js`, `progression.js`, `personal-record.js`, `recovery.js`, `calendar-date.js`, `home-data.js` — validation, storage, and business logic.
- `test/` — Node.js tests; `docs/` — specification and decision records.

## Run and test
- Open `index.html` in a browser or use VS Code Live Server.
- Run `npm test` from the project folder.

## Conventions
- Keep business logic DOM-free and separate from UI code.
- Use the existing browser globals and deferred script order; preserve CommonJS exports used by Node tests.
- Render user-provided text with `textContent`, not `innerHTML`.
- Follow existing naming, formatting, and the specified validation and storage behavior.

## Do not
- Change or ignore the progression, personal-record, or recovery rules.
- Add frameworks, backends, databases, external libraries, accounts, nutrition, AI coaching, camera features, or social features.
- Add API keys or personal data, or rewrite working code / make large structural changes without asking first.
