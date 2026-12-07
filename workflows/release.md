# Workflow: release

1. Confirm scope, version, changelog, and compatibility.
2. Run the full project pipeline: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
3. Review vulnerabilities, secrets, licenses, and configuration.
4. Review migrations, backups, rollback, and feature flags.
5. Build reproducible artifacts and record their identifiers.
6. Request explicit human approval for production.
7. Deploy in stages when the platform allows it.
8. Verify health, errors, and metrics after deployment.
9. Roll back if the defined failure threshold is exceeded.
10. Record the outcome and follow-up actions.

For this project, include Supabase migration state and Vercel environment variables in the
release checklist.
