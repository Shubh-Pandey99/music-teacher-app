# TeacherPro

[Open TeacherPro](https://teacher-proffesional.vercel.app/) · [Deployment guide](DEPLOYMENT.md)

TeacherPro helps teachers, tutors and coaches manage students, weekly schedules, attendance and fees in Indian rupees.

## How it works

Features appear as the corresponding database migrations are applied. Older installations can continue using the daily roll, students, fees and reports during rollout.

1. From the dashboard, set up the workspace name and student defaults. Add students individually or preview up to 200 CSV or Excel rows at a time. In **Students**, create courses and groups and enrol a student in one or more groups.
2. In **Attendance**, schedule weekly group lessons and save each roll separately. Keep the daily roll for separate private lessons. Each present mark counts toward fees. Use **Undo save** to restore the previous group roll before the roster changes.
3. In **Fees**, record confirmed payments. Use a bank reference to catch duplicate entries. Open a student’s balance to review allocations, record a refund already made, print a receipt or preview a reminder. Opening WhatsApp or UPI never records a payment.
4. In **Reports**, review attendance and collections and download CSV. Signed-in teachers can download their own [JSON backup](https://teacher-proffesional.vercel.app/api/backup). Store it privately because it includes learner and booking details.
5. In **Workspace**, publish a profile and offer individual trial times if desired. Share one-use invitation codes privately. Staff see the group schedule. A student or guardian sees the linked learner’s sessions, progress and receipts.
6. The dashboard’s **Teaching assistant** answers a fixed set of questions about scheduled groups, progress and dues. Review drafts against their source records. No data goes to a language model and the assistant cannot edit or send anything.

### Install and use TeacherPro offline

On a trusted device, open TeacherPro in a supported browser and use its install or Add to Home Screen option. The installed app opens Attendance. Sign in and open the roll while online. An offline launch offers **Retry this page**, which keeps the selected date and filters.

If a save fails during a connection loss, keep the browser data on the same device, reconnect, open Attendance and select **Sync**. A newer roll or changed roster requires review. Sign-out asks before discarding your pending rolls. Other teachers’ queues remain on the device. Use a trusted device. The offline fallback cannot load a fresh roster.

### Reading the numbers

A cycle begins with its first attended lesson. With a quota of 12 and a fee of ₹1,200, lessons 1–12 cost ₹1,200 in total. Lesson 13 starts the next cycle. A student with 13 attended lessons and ₹1,500 paid owes ₹900.

The month selector filters attendance and the amounts assigned to that month. Current dues and cycle progress include all recorded history. Attendance percentage uses present and absent marks only. The original package covers attendance before the first dated agreement. Previous rates that were never stored cannot be recovered. Each new agreement starts a fresh cycle. Monthly plans charge once in each month with attendance. Session plans charge per present mark. Net payments cover the oldest charges first.

## Local development

Use Node.js 24, npm and a dedicated PostgreSQL database. Create a local `.env` file with `DATABASE_URL` and `AUTH_SECRET`. Generate the secret with `openssl rand -base64 32`.

For a fresh database, run the following commands from the repository root. For an existing database, follow the [baseline procedure](DEPLOYMENT.md#existing-database-created-with-db-push) first.

```sh
npm ci
npx prisma migrate deploy
npm run dev
```

Open [localhost:3000](http://localhost:3000) and sign up. Optional sample data requires explicit `SEED_EMAIL` and `SEED_PASSWORD` values and a disposable database. Run `npx prisma db seed` once.

## Development checks

```sh
npm run lint
npm test
npx prisma validate
npm run build
```

## Code map

- [App Router](src/app) contains public pages, teacher views, authentication handlers and the backup route.
- [Server actions](src/lib/actions) handle roster changes, attendance, fees and reports. [Auth.js](src/auth.ts) verifies credentials and [the proxy](src/proxy.ts) handles page access.
- [Components](src/components) contain shared navigation, forms and tables.
- [Prisma schema](prisma/schema.prisma) defines accounts, memberships, groups, lessons, enrolments, billing and trial bookings.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Auth.js v5 beta, Prisma 6 and PostgreSQL. [Package versions](package.json) · [Shubh Pandey](https://github.com/Shubh-Pandey99)
