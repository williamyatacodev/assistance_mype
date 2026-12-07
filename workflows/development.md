# Workflow: development

Use this workflow for every non-trivial change. Scale the evidence to risk, but do not skip authorization, TDD or validation, or the final conclusion.

## 1. Authorize

- Restate the objective, scope, expected files or modules, and risks.
- Read-only exploration is allowed to scope the request.
- Obtain explicit authorization before editing files, running destructive commands, deploying, or taking actions with material cost.
- If the request already contains explicit authorization, record it and proceed within the stated scope.
- If authorization is denied or ambiguous, stop and ask.

Gate: scope and authorization are explicit.

## 2. Explore

- Read root and directory instruction files, `README.md` context, `git status`, and existing changes.
- Locate entry points, affected modules, tests, configuration, and CI.
- Follow a representative data flow from input to output or persistence.
- Identify versions, package manager, real commands, and existing patterns.
- Do not overwrite another agent's or contributor's work.

Gate: the current behavior, constraints, and candidate files are understood.

## 3. Clarify

- Separate confirmed facts, assumptions, and open questions.
- Ask only blocking questions; for non-blocking gaps, state a conservative assumption and proceed.
- Convert the request into observable acceptance criteria, including errors and limits.
- Ask before irreversible decisions.

Gate: no blocking ambiguity remains.

## 4. Classify and decide

Classify the change as small or large.

**Small:** localized, reversible, and no change to public contracts, schemas, security or authentication, dependencies, infrastructure or CI, data, repository-wide conventions, downstream consumers, or multiple modules.

**Large:** any of the above, or when the change spans multiple modules, changes contracts or conventions, or cannot be validated locally. When in doubt, treat it as large.

- For a large change, write an ADR in `docs/adr/` before implementation, using `docs/adr/0000-template.md`. Link it from the plan or pull request.
- Define the validation plan and rollback or mitigation.

Gate: classification is recorded and a large change has a proposed or accepted ADR.

## 5. Implement with TDD

- Write or update the smallest failing test or deterministic validation for the next behavior.
- Run it and confirm it fails for the expected reason.
- Implement the minimal change.
- Run the check and confirm it passes.
- Refactor with checks green.
- For documentation or configuration-only changes, use a failing validator, link check, schema check, or eval. If no executable check is possible, document why and use the review checklist in `policies/documentation.md`.
- Keep changes within the authorized scope; stop and report if an incompatible contract is discovered.

Gate: the new behavior is covered by a check that failed before and passes after.

## 6. Validate

- Run focused checks first, then the full required suite: format or lint, typecheck, unit, integration, E2E, build, and scanners.
- Inspect the complete diff and surrounding context.
- Verify each acceptance criterion one by one.
- For large or security-sensitive changes, request independent review of the diff and evidence.
- Record exact commands and actual results; do not infer success.

Gate: mandatory checks pass and the diff matches the authorized scope.

## 7. Conclude

Report:

1. What changed and why.
2. Files or modules affected.
3. Commands run and actual results.
4. What worked, what failed, and deviations.
5. Risks, limitations, and pending decisions.
6. Next steps and manual steps.

Gate: evidence and remaining risks are explicit; documentation, inventory, and ADRs are updated.