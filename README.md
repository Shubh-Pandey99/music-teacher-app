# TeacherPro

[Product proposal](docs/ROADMAP.md) · [Progress and next task](docs/PROGRESS.md) · [Working agreement](AGENTS.md)

[Open TeacherPro](https://dynamic-filament.vercel.app/) · [Deployment guide](DEPLOYMENT.md)

TeacherPro helps teachers, tutors and coaches manage students, weekly schedules, attendance and fees in Indian rupees.

## How it works

1. Create a teacher account. On the dashboard, choose **Set up your workspace** to set a name, fee and class count per cycle. These defaults prefill new students only. Add a student, their joining date and weekly class days.
2. Mark students present or absent on the attendance calendar. The dashboard shows the day’s schedule, class progress, repeated absences and current dues.
3. Record payments manually, including partial and advance payments. Each entry has a payment month and optional notes.
4. Use Reports to see monthly attendance and payments and download a CSV. Signed-in teachers can download their own [JSON backup](https://dynamic-filament.vercel.app/api/backup).

### Reading the numbers

A cycle begins with its first attended lesson. With a quota of 12 and a fee of ₹1,200, lessons 1–12 cost ₹1,200 in total. Lesson 13 starts the next cycle. A student with 13 attended lessons and ₹1,500 paid owes ₹900.

The month selector filters attendance and the amounts assigned to that month. Current dues and cycle progress include all recorded history. Attendance percentage uses present and absent marks only. The app applies each student's current fee and quota to their history.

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
- [Prisma schema](prisma/schema.prisma) defines teacher, student, schedule, attendance and payment records.

Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, Auth.js v5 beta, Prisma 6 and PostgreSQL. [Package versions](package.json) · [Shubh Pandey](https://github.com/Shubh-Pandey99)
