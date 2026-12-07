---
name: release-readiness
description: Use before merge, release, or deployment, especially for schema changes, infrastructure changes, or production-impacting features.
---

# Release readiness

1. Confirm scope, version, and artifact.
2. Review real results for lint, typecheck, tests, build, and configured scanners.
3. Review configuration and secrets without printing values.
4. Evaluate migrations, compatibility, backup, rollback, and feature flags.
5. Confirm required approvals and the observability plan.
6. Do not deploy or apply infrastructure without explicit authorization.

## Output
- Checklist with pass/fail/not-run status.
- Evidence for each check.
- Risks, rollback plan, and pending approvals.
- Go/no-go recommendation.
