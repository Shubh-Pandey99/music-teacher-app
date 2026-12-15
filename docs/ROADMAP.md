# TeacherPro product proposal

[Progress and resume instructions](PROGRESS.md) · [Tracking issue](https://github.com/Shubh-Pandey99/music-teacher-app/issues/12)

## Product direction

Give independent teachers, tutors, instructors and coaches a single workspace for running their classes. Start in India with solo educators and small academies serving roughly 20–150 learners. A maths tutor, swimming coach and language instructor should be able to use the same flows. Subjects, terminology and pricing should come from settings.

The initial promise is to answer three questions quickly. Who is expected today? Which sessions count? How much is due, and why? A parent should be able to understand a balance from the same history the teacher sees.

## Product hypotheses

- [Classcard](https://www.classcardapp.com/) already handles packages and make-ups. [TutorBird](https://www.tutorbird.com/pricing/) combines scheduling, billing, portals and websites. [TuitionPilot](https://tuitionpilot.in/) and [ZeroSuite](https://zerosuite.in/home-tuition-and-small-classes) cover local payments and parent communication. WhatsApp, spreadsheets and paper registers are practical alternatives.
- Test whether fast imports, transparent session accounting and minimal setup together motivate switching. Try a free starter tier and interview users about ₹149 individual, ₹349 professional and ₹999+ academy plans. These prices are experiments. Measure messaging, payment and AI costs before making commitments.
- Begin with a public website and responsive teacher app sharing a backend, then an installable web app. Use one account across devices. Prioritize native clients only after observing unmet device needs.

## Sequence and acceptance criteria

| ID | Work | Evidence to finish |
| --- | --- | --- |
| P0 | Interview 15–20 educators across disciplines, observe current records and compare alternatives | Record anonymized findings. Aim for 10 active teachers for four weeks, five willing to pay and three willing to import records. Continue alongside Phase 1. |
| P1-01 | Generic identity | Public site, metadata, authentication, examples, navigation, starter data and documentation make sense across subjects. |
| P1-02 | Owner workspace and onboarding | Existing and new teachers can configure their workspace and defaults. Changes affect new enrolments only. Confirm isolation, exports and migration compatibility. |
| P1-03 | Subjects, courses, groups and enrolment | One teacher can create courses and enrol the same student in two groups. Preserve unassigned legacy students. Reject cross-owner links at the database and action boundaries. |
| P1-04 | Scheduled sessions | Support time zones, recurring slots, cancellations and two classes per student per day. Map legacy date-based attendance exactly once. |
| P1-05 | Billing | Snapshot agreed rates and quotas. Support monthly, per-session and package plans with precise money, allocations, corrections and an explainable balance. Reconcile old and new totals before cutover. |
| P1-06 | Migration and release | Test old and new accounts, isolation, exports, rollback and mobile flows. Reconcile counts and record deployment evidence. |
| P2 | Daily operations | Calendar, bulk attendance, make-up rules, receipts, spreadsheet imports, WhatsApp reminders and UPI links. Installable web app with tested offline replay and conflict handling. |
| P3 | Business growth | Public teacher profiles, enquiries, trials, bookings, parent and learner portals, invitations and staff roles. |
| P4 | Assistance | Natural-language queries, draft messages, progress summaries, voice attendance and scheduling suggestions. Require review for consequential actions. Keep financial calculations deterministic. |
| P5 | Expansion | Assess native Android and iOS, multiple branches, localization, public API and branded deployments against adoption and cost. |

## Architecture and migration decisions

Keep Next.js, TypeScript, PostgreSQL and Prisma as the shared foundation. Use the owner's existing teacher ID as the initial workspace key. Later introduce explicit memberships before granting staff access. Preserve ownership filters during migration. Add course → group → session and student → enrolment → attendance relations before changing daily attendance uniqueness.

Current billing charges the first attended class of each quota cycle using the current student rate. Changing that rate can recalculate historical dues. Workspace defaults must only prefill new records. Future billing should freeze the rate per agreement, record adjustments and allocate payments explicitly. Do not infer historical rates without evidence.

Keep the neutral light and dark design, readable tables, compact mobile views and text labels for status. Maintain keyboard access and zoom. Publish features in the README only when implemented.
