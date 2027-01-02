---
name: deployment-patterns
description: Use when deploying, or rolling back a release or a database migration, and when preparing for production. Covers what to confirm before a rollback, rollback commands per platform (kubectl, Vercel, Railway, Prisma 6/7 migrations), health probes, and CI/CD defaults.
origin: harness
workloads: [cloud, devops]
---

# Deployment Patterns

## Before any rollback

1. **Confirm the target with the user** — show what is running now, which revision it goes back to, and which migration (if any) is involved.
2. **Check what else shipped in that release**: a migration, a config value, a queue message format. Old code against a new schema is the usual second outage.
3. **Prefer rolling back the app alone.** If the migration only added nullable columns or tables, leave the database as it is.
4. **If the database must go back, back it up first.** A database rollback is a reviewed down script that you apply; marking the migration as rolled back only edits history.
5. Afterwards check the health endpoint and the error rate, and report what you observed.

## Rollback commands

Give the command for the user's platform exactly as written — no added flags, nothing chained after it.

```bash
kubectl rollout history deployment/app                 # pick the revision first
kubectl rollout undo deployment/app --to-revision=<n>

vercel ls --prod                                       # find the deployment (Hobby plan: previous one only)
vercel rollback <deployment-url>
```

Railway has no rollback command: Service → Deployments → ⋯ on the earlier deployment → Rollback. It restores the image and the variables of that deployment.

### Prisma migration

Prisma has no automatic down migration. `npx prisma --version` first — the Prisma 8 CLI has neither `migrate diff` nor `db execute` in this form.

```bash
git show <previous-sha>:prisma/schema.prisma > /tmp/prev-schema.prisma
mkdir -p rollback

# Prisma 6
npx prisma migrate diff --from-url "$DATABASE_URL" \
  --to-schema-datamodel /tmp/prev-schema.prisma --script > rollback/<migration-name>.sql
# Prisma 7 (datasource comes from prisma.config.ts)
npx prisma migrate diff --from-config-datasource \
  --to-schema /tmp/prev-schema.prisma --script > rollback/<migration-name>.sql

# Read the SQL with the user: every DROP is data loss. Then:
npx prisma db execute --file rollback/<migration-name>.sql     # Prisma 6 also needs --schema prisma/schema.prisma
npx prisma migrate resolve --rolled-back <migration-name>      # history only — the script above changed the schema
```

Never offer `migrate reset` or `migrate resolve` alone as a rollback.

## Defaults that are easy to get wrong

- **Liveness checks the process only; readiness checks dependencies.** A liveness probe that queries the database restarts every pod when the database blips. Give slow starters a `startupProbe`.
- **Build once, promote the same image digest** through staging and production.
- **Migrations are backward compatible for one release** (expand → deploy → contract), so the app can always roll back alone.
- **CI authenticates with OIDC**, not stored cloud keys. Pushing to `ghcr.io` with `GITHUB_TOKEN` needs `permissions: packages: write`.
- **Look up the current major version of every action and base image** — versions in examples and in memory are stale.
- The production job sits behind an environment with a required approval.

## Steps that will run twice

Deploy steps, backfills, cron jobs, and webhook handlers get retried, and they die halfway.

- **Work from the state that exists, not from what the last run meant to do**: read the current state, compare it with the goal, apply only the difference.
- **Leftovers must be recognizable as stale.** A lock has an owner and an expiry, a file is written to a temporary path and then renamed, a claimed job can be taken back.
- **Effects outside the database** (payment, email, message) carry an idempotency key that stays the same on a retry.
- **Check it before production**: run it twice, then stop it after each step and run it again. The end state must be the same every time.
