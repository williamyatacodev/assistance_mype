# Project-specific instructions: Attendance System Peru (MVP)

> Status: provisional. This document reflects the repository files, not runtime verification.
> Keep it high-level until the project is consolidated.

## Product
- **Purpose**: Labor-attendance control for small companies in Peru, aligned with SUNAFIL
  reporting needs.
- **Primary users**:
  - **Administrator**: manages staff, branches, corrections, and legal exports.
  - **Worker**: records entry, lunch start/end, and exit from a mobile PWA with GPS validation.
- **Critical workflows**:
  - Attendance punch with coordinates and on-site/off-site validation.
  - Error correction that preserves the original record and keeps an audit trail.
  - Monthly overtime and lateness reports.
  - Forced password change on the first admin login.

## Stack
- **Frontend**: React 18, Next.js 14 App Router, TypeScript, Tailwind CSS. Mobile-first PWA.
- **Backend**: Next.js route handlers under `src/app/api/`.
- **Database/Auth**: Supabase (PostgreSQL + Auth + Storage), accessed with `@supabase/ssr`.
- **Deployment**: Vercel.
- **Notifications**: Resend.
- **Validation**: Zod.
- **Dates**: `date-fns` and `date-fns-tz`.
- **Tests**: Jest with `ts-jest` and Testing Library.

## Commands (from `package.json`)
- `npm install`
- `npm run dev`
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run test:watch`
- `npm run test:coverage`
- `npm run build`
- `npm run db:push`
- `npm run db:reset` (destructive locally)
- `npm run db:generate`

Environment variable names are documented in `.env.example`. Never read or print `.env` values.

## Code map
- `src/app/`: pages and route handlers.
- `src/app/api/`: API routes.
- `src/middleware.ts`: session and routing middleware.
- `src/lib/`: shared services and Supabase clients.
- `src/scripts/`: operational scripts.
- `supabase/migrations/`: database migrations.
- `supabase/seed.sql`: seed data.
- Tests live next to the code they cover.

## Data model
- `profiles`, `branches`, `attendance_logs`, `corrections`, and `holidays`.
- Columns, constraints, policies, and triggers are defined in
  `supabase/migrations/001_initial_schema.sql`.
- Verify integrity rules against a running database before relying on them.

## Conventions
- Database identifiers: `snake_case`. TypeScript variables/functions: `camelCase`.
  React components: `PascalCase`.
- API errors use standard HTTP status codes. User-facing messages remain in Spanish.
- Documentation, agents, skills, and new code comments are written in English.
  Existing Spanish code comments may remain. Product copy and UI strings remain in Spanish.
- Store timestamps in UTC and render them in `America/Lima`.
- Tests use synthetic data only.

## Constraints
- Designed for about 50 users initially, with `company_id` for future multi-company support.
- GPS coordinates and DNI are sensitive personal data.
- Vercel serverless limits apply.

## Definition of Done
- [ ] Login works and the initial admin is forced to change the password.
- [ ] Attendance punches capture GPS and flag off-site records.
- [ ] Original attendance records cannot be edited or deleted.
- [ ] Corrections preserve the original record and record an audit trail.
- [ ] Peruvian holidays can be loaded and refreshed.
- [ ] Excel export includes DNI, name, entry, exit, overtime, and lateness.
- [ ] Admins are notified when a worker punches outside the branch radius.
- [ ] `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build` pass.

## Where to change what
- Punch behavior: `src/app/api/attendance/punch/route.ts` and `src/lib/geofencing.ts`.
- Auth or redirects: `src/middleware.ts` and `src/lib/supabase/`.
- Schema or policies: add a new migration in `supabase/migrations/`.
- Notifications: `src/lib/notifications.ts`.
- Agent workflow: `AGENTS.md`, `.agents/`, `workflows/`, and `policies/`.
- Architectural decisions: `docs/adr/`.
