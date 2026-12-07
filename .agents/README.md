# Agent assets

This directory contains the project's specialized agents and reusable skills.

## Layout
- `agents/*.md`: subagent roles. Each file defines a bounded responsibility and output contract.
- `skills/<name>/SKILL.md`: procedures loaded on demand when a task matches the description.

## Agent frontmatter
Every agent uses a minimal, harness-agnostic frontmatter:

```yaml
---
name: example
description: One sentence describing when this agent should be used.
mode: subagent
tools: [read, grep, glob]
---
```

- `name`: stable, lowercase, hyphenated identifier.
- `description`: trigger-focused; explains the task, not the persona.
- `mode`: `subagent` for delegated work.
- `tools`: least-privilege tool list.

Harness-specific fields (model, temperature, permissions) may be added by an adapter, but they
are not part of the canonical definition.

## Skill frontmatter
```yaml
---
name: example-skill
description: Use when ... Do not use when ...
---
```

## Writing rules
- All agent-facing content is written in English.
- Keep each file focused. Link to `AGENTS.md`, `PROJECT-AGENTS.md`, and `docs/` instead of duplicating them.
- State when to use and when not to use the agent or skill.
- Define a verifiable output contract.
- Reference real paths and commands from this repository.
- Do not include secrets, credentials, or production data.
- When the code changes, update the affected agent or skill in the same change.

## Loading model
Load `AGENTS.md` and `PROJECT-AGENTS.md` first. Then load only the agents and skills relevant to
the task. Prefer one skill per concern and avoid loading overlapping skills.
