---
name: code-review
description: Use to review a diff before merge, especially behavior changes, refactors, API changes, or concurrent contributions.
---

# Code review

1. Inspect the complete diff and call sites; do not rely on the author's summary.
2. Prioritize functional defects, regressions, security, data loss, and compatibility.
3. Check error handling, boundaries, authorization, concurrency, and observability.
4. Check that tests validate behavior and can detect the defect.
5. Do not report style preferences as blockers unless they violate an established convention.
6. Every finding states file/line, scenario, impact, and correction.
7. If there are no findings, state the reviewed scope and limitations.

## Output
- Prioritized findings.
- Validations reviewed.
- Limitations and unreviewed areas.
- Recommendation: approve, request changes, or needs further review.
