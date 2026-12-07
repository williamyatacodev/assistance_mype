# Architecture Decision Records

## Purpose
Record decisions that are expensive to reverse or that change the system's structure, contracts,
security, data model, or operations.

## When to write an ADR
Write an ADR for a **large change** as defined in `AGENTS.md`:
- schema migration or data backfill;
- authentication or authorization change;
- public API or contract change;
- cross-module feature;
- infrastructure or deployment change;
- any hard-to-reverse action.

Small, localized, easily reversible changes do not need an ADR.

## Naming
- `NNNN-short-title.md`, for example `0001-attendance-punch-idempotency.md`.
- Use the next available number. Do not renumber existing ADRs.

## Status
- `Proposed`: under discussion.
- `Accepted`: approved and current.
- `Superseded`: replaced by a later ADR; link the replacement.
- `Rejected`: considered and not adopted.

## Process
1. Create the ADR from `0000-template.md` before implementation.
2. State the context, decision, consequences, alternatives, validation, and rollback.
3. Get review from the relevant reviewer (architecture, security, or platform).
4. Merge the ADR with the implementation, or explicitly mark it `Proposed` if implementation is deferred.
5. Update the status when the decision changes.

## Template
Use `docs/adr/0000-template.md`.
