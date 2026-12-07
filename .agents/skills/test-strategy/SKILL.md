---
name: test-strategy
description: Use when adding behavior, fixing bugs, changing APIs or data models, or assessing whether a change is ready to merge.
---

# Test strategy

1. Map every acceptance criterion to one or more tests.
2. Choose the lowest level that validates the behavior; add integration or E2E only for real boundaries.
3. Cover positive, negative, boundary, permission, external-failure, and regression cases.
4. Reuse existing fixtures and conventions.
5. Run focused checks first, then the broader suite according to risk.
6. Record the command, exit code, and real result.
7. If a test was not run, state why; never infer success.

## Output
- Requirement-to-test-to-result matrix.
- Commands executed and real results.
- Failures, untested areas, and remaining risks.
- Recommendation: pass, fail, or needs more evidence.
