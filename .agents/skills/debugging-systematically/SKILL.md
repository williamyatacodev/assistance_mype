---
name: debugging-systematically
description: Use when a bug, flaky test, runtime error, or unexpected behavior needs a reproducible root-cause analysis.
---

# Systematic debugging

1. Reproduce the problem and capture conditions, relevant logs, and expected versus actual behavior.
2. Reduce the case to the smallest surface possible.
3. Form distinct hypotheses and test the most likely one with the smallest experiment.
4. Inspect recent changes, data boundaries, configuration, and external dependencies.
5. Identify the root cause; avoid multiple unrelated changes.
6. Add a regression test when feasible.
7. Rerun the relevant tests and verify no new regressions.

## Output
- Reproduction steps.
- Root cause or remaining uncertainty.
- Evidence.
- Fix and tests.
- Remaining risks.
