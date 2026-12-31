---
name: pre-commit-check
description: Run SetStep's checks and propose a commit message before every commit.
---

# Pre-commit check

Before every commit:

1. Run `npm test`; report failures and stop if tests fail.
2. Read the complete diff, including staged, unstaged, and new files.
3. Check that progression, PR, recovery, and validation rules remain outside UI files.
4. Check that user-provided text is rendered only with `textContent`, never `innerHTML`.
5. Check the diff for secrets, personal data, and `werklog` or other work-log content.
6. Check that relevant documentation matches the changes.

If checks pass, propose a commit message that explains why the change was made.
Include an `AI:` line stating what was checked and what was not checked; be specific
and do not claim checks that were not performed.

Never create a commit or push.
