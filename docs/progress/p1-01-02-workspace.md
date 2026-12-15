# P1-01 and P1-02 · General teaching and workspace setup

## Scope

16 December 2026 · [Roadmap issue #12](https://github.com/Shubh-Pandey99/music-teacher-app/issues/12) · branch `codex/phase-1-workspaces`, based on `5434cb1`.

Generalized the public site, navigation, signup, metadata, sample data and roster. Teachers can set a workspace name and defaults from the dashboard. New student forms use these values. Editing a student uses that student's existing agreement. Exports include the workspace. One optional workspace per teacher uses the teacher ID as its key. Shared access and multiple workspaces per teacher are future work.

Added a PR template, agent instructions and a GitHub Actions handoff check. Link the tracking issue in every PR so GitHub records a cross-reference.

## Verification

- Passed clean install, Prisma validation, lint, all 14 Vitest cases and production build.
- Rehearsed new and populated PostgreSQL schemas. Both matched the Prisma schema after migration. Created a student, attendance and a partial payment before upgrade, then compared all exported student records after setup. They matched.
- Chromium verified signup, failed and successful login, dashboard setup, defaults, edits, search, attendance, payments, exports, deletion, a second account and access redirects. Checked five application pages at 375px and workspace settings on mobile.
- Local handoff checks rejected missing and incomplete notes and accepted a complete one.

## Release

Production migration pending. Read [the rollout procedure](../../DEPLOYMENT.md#phase-1-workspace-rollout) before applying `20261216000000_owner_workspace`. A preview build alone cannot enable the workspace table. Check migration history, especially for installations created with db push. No production migration was performed in this PR.

## Next

After confirming merge and rollout status, begin P1-03 with an owner-scoped course and group model, enrolment form and roster filter. Test one student in two groups and reject cross-owner enrolment. Preserve existing students with no group and defer attendance uniqueness changes to P1-04. P0 interviews are still outstanding.
