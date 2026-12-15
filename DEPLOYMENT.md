# TeacherPro on Vercel and PostgreSQL

Use Node 22 and run `npm ci` from the repository root. Set `DATABASE_URL` and a separate random `AUTH_SECRET` (generate with `openssl rand -base64 32`) in each environment. Give previews an isolated PostgreSQL database. Use a direct connection for migration commands.

Vercel installs dependencies, generates Prisma Client through postinstall and runs `npm run build`. Apply reviewed migrations separately, once per target database, before releasing code that needs them.

## New database

Run `npx prisma migrate deploy` and then `npx prisma migrate status`. Create the first teacher through signup.

## Existing database created with db push

1. Back up the database, verify the target and rehearse on a copy. Check `npx prisma migrate status` for previous migration history. If history exists, reconcile it before continuing.
2. At the baseline revision, compare the actual schema with the initial schema.

   ```sh
   npx prisma migrate diff --from-schema-datasource prisma/schema.prisma --to-schema-datamodel prisma/schema.prisma --exit-code
   ```

3. Continue only on exit code 0. Exit 2 means drift, including possible text columns in place of status enums. Review the differences and prepare a data-preserving migration first. Exit 1 means the check failed.
4. For a matching database with no migration history, record the baseline once, then apply pending migrations from the release revision.

   ```sh
   npx prisma migrate resolve --applied 20260213000000_init_postgresql
   npx prisma migrate deploy
   npx prisma migrate status
   ```

Check login, student creation, attendance and payment entry on a preview with sample data before promoting. Keep the previous deployment available for rollback and plan database recovery separately.
