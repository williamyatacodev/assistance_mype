---
name: test-driven-development
description: Use when implementing behavior changes or bug fixes that need executable tests; enforces a red-green-refactor loop and evidence.
---

# Test-driven development

1. Define the smallest observable behavior to add or fix.
2. Write or update one test that expresses that behavior.
3. Run the test and confirm it fails for the expected reason, not because of a syntax or setup error.
4. Implement the minimal production change needed to pass.
5. Run the test and confirm it passes.
6. Refactor with tests green; keep the change scoped.
7. Run the broader relevant suite and report exact commands and results.
8. If a test cannot be written, document why and define an alternative deterministic check or review evidence.

## Documentation and configuration changes

When the change is documentation or configuration only:

1. Define a deterministic check that should fail before the change (link check, schema validation, inventory check, eval).
2. Run it and confirm the failure.
3. Make the change.
4. Run it and confirm it passes.

If no executable check is possible, state the limitation and use an explicit review checklist.

## Boundaries

- Do not write the implementation before the failing test unless the test is impossible.
- Do not weaken assertions or disable tests to get green.
- Do not bundle unrelated refactors into the TDD cycle.

## Output

Red evidence, green evidence, commands, changed files, test coverage, and remaining risks.
