# Operations policy

- Do not deploy to production or run destructive migrations without explicit human approval.
- Before a migration, document impact, backup/restore, compatibility, and rollback.
- Pipelines must use ephemeral or least-privilege credentials whenever possible.
- Do not log tokens, secrets, or sensitive payloads.
- For infrastructure changes, inspect the plan and blast radius before applying.
- Every deployment needs a health criterion, a rollback strategy, and an accountable owner.
- Actions that incur external cost or modify data require confirmation from an authorized person.

Project-specific commands and constraints live in `PROJECT-AGENTS.md`.
