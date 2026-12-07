# Engineering Agent Instructions

## Mission
Deliver correct, maintainable, secure, and verifiable changes at the lowest reasonable cost and complexity.

## Source of precedence
1. Explicit user instructions and security policies.
2. Project instructions in `PROJECT-AGENTS.md` and directory-level instructions.
3. This file, `policies/`, and `workflows/`.
4. Conventions inferred from the repository.

If a real conflict exists, report it and ask before an irreversible decision.

Documentation based on static reading is provisional until the project is consolidated.
Do not treat unverified runtime behavior as canonical.

## Mandatory workflow

Follow the steps in `workflows/development.md` for all changes.

## Engineering rules and Policies
- Follow `policies/quality.md` for code standards and testing practices.
- Follow `policies/security.md` for all security-related work and data handling.
- Follow `policies/operations.md` for deployment, infrastructure, and agent coordination.

## Repository map
- `PROJECT-AGENTS.md`: provisional product, stack, commands, and conventions.
- `policies/`: security, quality, and operations rules.
- `workflows/`: development and release procedures.
- `.agents/agents/`: specialized subagent roles.
- `.agents/skills/`: reusable procedures loaded on demand.
- `docs/adr/`: architecture decision records.
- `evals/`: evaluation tasks for agent configurations.

When this file and the code disagree, the code wins. Update the documentation and report the drift.
