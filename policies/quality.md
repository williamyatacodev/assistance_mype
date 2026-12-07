# Quality policy

## Checks
Each project defines its real commands for:
- format and lint;
- static analysis / typecheck;
- unit tests;
- integration tests;
- E2E where risk justifies it;
- production build.

## Rules
- A behavior change requires new or updated tests, or an explicit justification of why tests
  are not applicable.
- Prefer TDD: write the failing test first, then the minimum implementation, then refactor.
- Tests must validate behavior, not fragile internal details.
- Do not lower coverage or disable tests to hide a regression.
- If tests cannot run, report the limitation and the available evidence.
- Separate pre-existing defects from defects introduced by the change.
- Do not report a task as complete while a required check is failing or has not been run.

Project-specific commands live in `PROJECT-AGENTS.md`.
