---
name: implementation-planning
description: Use for multi-step features, cross-module changes, migrations, or tasks where parallel work may be useful.
---

# Implementation planning

1. Use requirements and exploration as inputs.
2. Classify the change as small or large. A change is large when it affects public contracts, schemas, security or authentication, dependencies, infrastructure or CI, data, repository-wide conventions, downstream consumers, or multiple modules. When in doubt, treat it as large.
3. For a large change, write an ADR in `docs/adr/` using `docs/adr/0000-template.md` before implementation.
4. Split the work into small deliverables with explicit dependencies.
5. Define contracts between modules before splitting frontend and backend or services.
6. Assign ownership by file or module; avoid concurrent writers on the same resource.
7. Decide what can be parallelized and what requires sequential integration.
8. Link each acceptance criterion to a validation.
9. Include rollback or mitigation for data and infrastructure changes.

For large changes, write an ADR before implementation.

## Output
- Numbered plan with owner role.
- Dependencies and parallelization notes.
- Likely files and forbidden files.
- Tests and validation commands.
- Risks, gates, and rollback.
