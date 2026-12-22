# Gym MIS — Fundamentals

## Overview

**Gym MIS** (Gym Management Information System) is a backend service built with Node.js, Express 5, and PostgreSQL (via Knex). It currently powers **coach registration, email/OTP verification, coach onboarding, login/logout, and password reset**.

## Core Domain Concepts

### Coach
A coach is a verified fitness professional who offers training sessions through the platform. A coach record moves through three lifecycle states:

1. **Unverified Registration** — Stored temporarily in `unverified_registrations` while awaiting OTP verification.
2. **Verified (Onboarding Pending)** — Promoted to `coaches` with `isVerified = true` and `isOnboardingDone = false`. A JWT token is issued immediately upon verification.
3. **Onboarded** — Coach has submitted their specialties, schedule, session length, rate, and gym (`isOnboardingDone = true`, `onboardedAt` timestamp set).

### Coach Onboarding Lifecycle

```mermaid
sequenceDiagram
  participant C as Client
  participant API as Gym MIS API
  participant DB as PostgreSQL

  C->>API: POST /v1/gym/coach/register (fullName, email, password)
  API->>DB: Check coaches & active unverified_registrations
  API->>DB: Insert unverified_registrations (OTP, 5-min expiry, requestId)
  API-->>C: 201 Created { requestId }

  C->>API: POST /v1/gym/coach/verify-otp (requestId, otp)
  API->>DB: Validate OTP & expiry, delete unverified row, insert coaches
  API-->>C: 200 OK { token, coachId, isOnboardingDone, onboarding, metadata }

  C->>API: GET /v1/gym/coach/onboarding/metadata (Bearer token)
  API-->>C: 200 OK { isOnboardingDone, onboarding, metadata }

  C->>API: POST /v1/gym/coach/onboarding (Bearer token + profile data)
  API->>DB: Update coaches (isOnboardingDone = true, onboardedAt)
  API-->>C: 200 OK { message, coach }
```

### Coach Login, Logout & Password Reset

```mermaid
sequenceDiagram
  participant C as Client
  participant API as Gym MIS API
  participant DB as PostgreSQL

  C->>API: POST /v1/gym/coach/login (email, password)
  API->>DB: Check password, save new JWT in coaches.token
  API-->>C: 200 OK { token, isOnboardingDone, onboarding, metadata }

  C->>API: POST /v1/gym/coach/logout (Bearer token)
  API->>DB: coaches.token = NULL
  API-->>C: 200 OK

  C->>API: POST /v1/gym/coach/forgot-password (email)
  API->>DB: Replace verifications row (reset_password, OTP, 5-min expiry)
  API-->>C: 200 OK { requestId }

  C->>API: POST /v1/gym/coach/verify-reset-otp (requestId, otp)
  API->>DB: Check OTP & expiry, isVerified = true
  API-->>C: 200 OK { isVerified, requestId }

  C->>API: POST /v1/gym/coach/reset-password (requestId, password)
  API->>DB: Update password, coaches.token = NULL, delete verifications row
  API-->>C: 200 OK
```

## Business Rules

- **Unique Coach Email**: Registration is rejected if an account with the same email already exists in `coaches`.
- **Single Active Pending Registration**: If a non-expired `account_setup` row exists in `unverified_registrations` for the email, re-registration is blocked until the 5-minute window expires.
- **OTP Expiry**: Verification codes expire **5 minutes** (`300000ms`) after creation.
  - *Note*: In the current implementation (`api/v1/coach/onboarding.js`), OTP is stubbed to `'123456'` (with `generateOtp()` available in `libs/utils.js` for production wiring).
- **Two OTP tables**: `unverified_registrations` is used only once, for sign-up. Verified coaches use `verifications` (one row per coach) for password reset.
- **Password reset is 3 steps**: Forgot Password -> Verify Reset OTP -> Reset Password. Reset Password only works after the OTP has been verified (`isVerified = true`), and it logs the coach out by clearing `coaches.token`.
- **Resend OTP** (`POST /v1/gym/coach/resend-otp`) takes a `requestId` and covers both cases: a verified coach resetting their password (`verifications`, which also resets `isVerified`) or an unverified coach still signing up (`unverified_registrations`). Each resend issues a new OTP with a fresh 5-minute expiry.
- **Single session**: Only the token stored in `coaches.token` is accepted. Login replaces it; logout and password reset clear it.
- **Onboarding Resume**: `GET /v1/gym/coach/onboarding/metadata` allows clients to resume an incomplete onboarding flow by returning both saved values and the allowed metadata options.
- **Onboarding Options** (source of truth: `libs/constants.js` -> `COACH_ONBOARDING`):
  - **Specialties**: `Strength`, `HIIT`, `Powerlifting`, `Kettlebell`, `Mobility`, `Boxing`, `Rehab`, `Nutrition`, `Endurance`, `Pre/Postnatal`, `Yoga`, `Athletic performance`
  - **Training Days**: `Mon`, `Tue`, `Wed`, `Thu`, `Fri`, `Sat`, `Sun`
  - **Start Times**: `06:00`, `08:00`, `10:00`, `12:00`, `17:00`, `19:00`, `20:30`
  - **Session Lengths**: `30`, `45`, `60` (minutes)
  - **Default Currency**: `INR`
  - **Rate per Session**: Integer between `1` and `999999`
- **Soft Deletes**: Coaches are soft-deleted via `deletedAt`. Active queries filter with `whereNull('deletedAt')`.

## Local Development Setup

### Prerequisites
- **Node.js**: `>=24.0.0` (see `.nvmrc` and `package.json`)
- **PostgreSQL**: Local or remote PostgreSQL instance

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.sample` to `.env` and fill in the values:

| Variable | Description | Default / Example |
| --- | --- | --- |
| `APP_NAME` | Application name | `gym-mis-backend` |
| `PORT` | HTTP server port | `6045` |
| `DB_HOST` | PostgreSQL host | `localhost` |
| `DB_NAME` | PostgreSQL database name (create beforehand) | `gym_mis_dev` |
| `DB_USER` | PostgreSQL username | `postgres` |
| `DB_PASS` | PostgreSQL password | `postgres` |
| `JWT_SECRET` | Secret key used to sign/verify JWT tokens | `<strong-secret>` |

### 3. Run Database Migrations
```bash
npx knex migrate:latest
```

### 4. Start the Server
```bash
# Development (with nodemon auto-reload)
npm run dev

# Production
npm start
```

### 5. Linting & Formatting
```bash
npm run lint
npm run lint:fix
```
