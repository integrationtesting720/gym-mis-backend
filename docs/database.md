# Gym MIS — Database Documentation

Gym MIS uses **PostgreSQL** with **Knex.js** for schema migrations and query building.

## Configuration

Configured in `knexfile.js` with three environments:
- `development` & `staging`: `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`
- `production`: `PROD_DB_HOST`, `PROD_DB_NAME`, `PROD_DB_USER`, `PROD_DB_PASS`
- **Connection Pool**: `min: 2`, `max: 10`
- **Migrations Directory**: `db/migration`
- **Migrations Table**: `knex_migrations`

> Note: Create the target PostgreSQL database beforehand before running migrations.

## Schema

Defined in `db/migration/20261221062023_coach.js`.

### `unverified_registrations`
Temporary staging table used only for one-time coach sign-up (`account_setup`). Rows are deleted upon successful verification, after which the coach lives in `coaches`.

| Column | Type | Constraints / Default | Description |
| --- | --- | --- | --- |
| `id` | serial | Primary key | Auto-increment ID |
| `fullName` | varchar | Nullable | Coach full name |
| `email` | varchar | Nullable | Coach email (lowercased) |
| `password` | varchar | Nullable | Coach password |
| `otp` | varchar | Nullable | 6-digit verification code |
| `requestId` | varchar | Unique | Random hex identifier returned to client |
| `action` | varchar | Nullable | Verification action (`account_setup`, `set_password`, `reset_password`) |
| `expireAt` | timestamptz | Nullable | OTP expiration timestamp (5 minutes from creation) |
| `createdAt` | timestamptz | Default `now()` | Record creation timestamp |

### `coaches`
Primary table for verified coaches and their onboarding profile.

| Column | Type | Constraints / Default | Description |
| --- | --- | --- | --- |
| `id` | serial | Primary key | Auto-increment ID |
| `email` | varchar | Not null, Unique | Coach email |
| `password` | varchar | Not null | Coach password |
| `fullName` | varchar | Not null | Coach full name |
| `token` | varchar | Nullable | Latest issued JWT token |
| `isVerified` | boolean | Not null, Default `false` | Email/OTP verification flag |
| `isOnboardingDone` | boolean | Not null, Default `false` | Onboarding completion flag |
| `specialties` | jsonb | Not null, Default `'[]'` | Array of selected specialties |
| `trainingDays` | jsonb | Not null, Default `'[]'` | Array of training days |
| `startTimes` | jsonb | Not null, Default `'[]'` | Array of start time slot values |
| `sessionLength` | integer | Nullable | Session duration in minutes (`30`, `45`, `60`) |
| `ratePerSession` | integer | Nullable | Coach rate per session |
| `currency` | varchar | Not null, Default `'INR'` | Currency code |
| `gym` | varchar | Nullable | Primary gym name |
| `certifications` | jsonb | Not null, Default `'[]'` | Array of coach certifications |
| `onboardedAt` | timestamptz | Nullable | Timestamp when onboarding was completed |
| `createdAt` | timestamptz | Default `now()` | Record creation timestamp |
| `updatedAt` | timestamptz | Default `now()` | Last update timestamp |
| `deletedAt` | timestamptz | Nullable | Soft-delete timestamp (`NULL` = active) |

### `verifications`
OTP verifications for already-registered coaches (currently `reset_password`). One row per coach; a new request replaces the old one, and the row is deleted once the password is reset.

| Column | Type | Constraints / Default | Description |
| --- | --- | --- | --- |
| `id` | serial | Primary key | Auto-increment ID |
| `coachId` | integer | Not null, Unique, FK -> `coaches.id` | Owning coach |
| `otp` | varchar | Nullable | 6-digit verification code |
| `requestId` | varchar | Unique | Random hex identifier returned to client |
| `action` | varchar | Nullable | Verification action (`reset_password`) |
| `expireAt` | timestamptz | Nullable | OTP expiration timestamp (5 minutes from creation/resend) |
| `isVerified` | boolean | Not null, Default `false` | Set to `true` once the OTP is verified; required to reset the password |
| `createdAt` | timestamptz | Default `now()` | Record creation timestamp |

> `verifications` was added to the existing `20261221062023_coach.js` migration. Databases that already ran it need `npx knex migrate:rollback` followed by `npx knex migrate:latest` (this drops existing coach data).

## Transactions & Conventions

- **Transactions**: Multi-step writes (`coachRegister`, `coachVerify`, `coachLogin`, `forgotPassword`, `verifyResetOtp`, `resetPassword`, `resendOtp`) use `getTransaction(db)` from `libs/utils.js` with explicit `trx.commit()` and `trx.rollback(err)`.
- **JSONB Serialization**: Array columns (`specialties`, `trainingDays`, `startTimes`) are serialized with `JSON.stringify(...)` on update.
- **Soft Deletes**: Active coach queries always include `.whereNull('deletedAt')`.

## Common Knex Commands

Run from the repo root:

```bash
# Run all pending migrations
npx knex migrate:latest

# Rollback the latest migration batch
npx knex migrate:rollback

# Create a new migration file
npx knex migrate:make <migration_name>

# Check migration status
npx knex migrate:status
```
