---
name: security-review
description: Use for authentication, authorization, external input, data handling, dependencies, infrastructure, secrets, or pre-release reviews.
---

# Security review

1. Define assets, trust boundaries, and sensitive data affected.
2. Inspect the diff and the complete data path.
3. Review authentication, server-side authorization, validation, injection, SSRF, XSS, CSRF,
   secrets, logs, and dependencies as applicable.
4. For infrastructure, review privileges, network exposure, policies, and secrets.
5. Validate findings with evidence; do not invent vulnerabilities.
6. Do not run destructive exploits or access external systems without authorization.
7. Prioritize mitigations by severity, likelihood, and impact.

## Output
- Finding, severity, evidence, impact scenario, remediation, and confirmation status.
- Areas not reviewed.
- Recommendation.
