---
name: codebase-exploration
description: Use before changing an existing repository when architecture, conventions, commands, or ownership are not already known.
---

# Codebase exploration

1. Read root and directory instructions.
2. Check `git status`; do not overwrite uncommitted work.
3. Locate entry points, related modules, tests, configuration, and CI.
4. Trace a representative flow from input to persistence or output.
5. Identify versions, package manager, real commands, and existing CI.
6. Find an existing pattern before creating a new abstraction.
7. Record unknowns; consult official documentation when an API or version is uncertain.

## Output
- Relevant architecture summary.
- Candidate files and modules.
- Existing patterns to follow.
- Confirmed commands.
- Risks, unknowns, and proposed scope.
