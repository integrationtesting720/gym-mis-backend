# Gym MIS — API Reference

- **Base URL**: `/v1/gym`
- **Content-Type**: `application/json`
- **Authentication**: Bearer JWT (`Authorization: Bearer <token>`) on protected routes
- **Postman Collection**: `postman/Gym-MIS.postman_collection.json`

## Standard Response Format

All endpoints return a consistent envelope:

```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {}
}
```

Error responses omit `payload`:

```json
{
  "statusCode": 400,
  "message": "Coach already registered"
}
```

---

## Coach Endpoints (`/v1/gym/coach`)

### 1. Register Coach
Creates a pending registration and generates an OTP valid for 5 minutes.

- **Method & Path**: `POST /v1/gym/coach/register`
- **Auth**: Public

**Request Body** (`RegisterCoachSchema`):
| Field | Type | Constraints |
| --- | --- | --- |
| `fullName` | string | Required, trimmed, min 2, max 20 |
| `email` | string | Required, valid email, lowercased, trimmed |
| `password` | string | Required, min 5 |

**Success Response (`201 Created`)**:
```json
{
  "statusCode": 201,
  "message": "Created",
  "payload": {
    "requestId": "a1b2c3d4e5f60718293a"
  }
}
```

**Error Responses**:
- `400 Bad Request` — Validation error, `"Coach already registered"`, or active pending registration exists.
- `500 Internal Server Error` — Unexpected server error.

---

### 2. Verify OTP
Verifies the OTP for a pending registration, creates the `coaches` record, issues a JWT, and returns initial onboarding state + metadata.

- **Method & Path**: `POST /v1/gym/coach/verify-otp`
- **Auth**: Public

**Request Body** (`CoachVerifySchema`):
| Field | Type | Constraints |
| --- | --- | --- |
| `requestId` | string | Required |
| `otp` | string | Required (currently stubbed to `"123456"` in dev) |

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "isVerified": true,
    "message": "Coach verified",
    "coachId": 1,
    "token": "<jwt-token>",
    "isOnboardingDone": false,
    "onboarding": {
      "specialties": [],
      "trainingDays": [],
      "startTimes": [],
      "sessionLength": null,
      "ratePerSession": null,
      "currency": "INR",
      "gym": null
    },
    "metadata": {
      "SPECIALTIES": ["Strength", "HIIT", "..."],
      "TRAINING_DAYS": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      "START_TIMES": [{ "value": "06:00", "label": "6:00 AM" }],
      "SESSION_LENGTHS": [30, 45, 60],
      "CERT_STATUS": { "PENDING": "pending", "VERIFIED": "verified" }
    }
  }
}
```

**Error Responses**:
- `400 Bad Request` — Validation error, `"Invalid requestId or otp"`, `"Invalid otp"`, or `"OTP expired"`.
- `500 Internal Server Error` — Unexpected server error.

---

### 3. Get Onboarding Metadata (Resume API)
Returns the authenticated coach's current onboarding status, saved onboarding fields, and selectable metadata options.

- **Method & Path**: `GET /v1/gym/coach/onboarding/metadata`
- **Auth**: Required (`Authorization: Bearer <token>`)

> All protected routes require the token to match the coach's current `coaches.token`. Tokens stop working after logout, a new login, or a password reset.

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "isOnboardingDone": false,
    "onboarding": {
      "specialties": [],
      "trainingDays": [],
      "startTimes": [],
      "sessionLength": null,
      "ratePerSession": null,
      "currency": "INR",
      "gym": null
    },
    "metadata": {
      "SPECIALTIES": ["..."],
      "TRAINING_DAYS": ["..."],
      "START_TIMES": ["..."],
      "SESSION_LENGTHS": [30, 45, 60],
      "CERT_STATUS": { "PENDING": "pending", "VERIFIED": "verified" }
    }
  }
}
```

**Error Responses**:
- `401 Unauthorized` — Missing, invalid, or expired Bearer token.
- `404 Not Found` — `"Coach not found"`.
- `500 Internal Server Error` — Unexpected server error.

---

### 4. Submit Coach Onboarding
Saves the coach's onboarding profile and marks `isOnboardingDone = true`.

- **Method & Path**: `POST /v1/gym/coach/onboarding`
- **Auth**: Required (`Authorization: Bearer <token>`)

**Request Body** (`CoachOnboardingSchema`):
| Field | Type | Constraints |
| --- | --- | --- |
| `specialties` | string[] | Required, min 1, unique, values from `COACH_ONBOARDING.SPECIALTIES` |
| `trainingDays` | string[] | Required, min 1, unique, values from `COACH_ONBOARDING.TRAINING_DAYS` |
| `startTimes` | string[] | Required, min 1, unique, values from `COACH_ONBOARDING.START_TIMES[].value` |
| `sessionLength` | integer | Required, one of `30`, `45`, `60` |
| `ratePerSession` | integer | Required, min `1`, max `999999` |
| `gym` | string | Required, trimmed, min 2, max 120 |

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "message": "Coach onboarding saved",
    "coach": {
      "id": 1,
      "email": "coach@example.com",
      "fullName": "Jane Doe",
      "isVerified": true,
      "specialties": ["Strength", "HIIT"],
      "trainingDays": ["Mon", "Wed", "Fri"],
      "startTimes": ["06:00", "17:00"],
      "sessionLength": 60,
      "ratePerSession": 1500,
      "currency": "INR",
      "gym": "Iron Paradise",
      "isOnboardingDone": true,
      "onboardedAt": "2026-12-21T10:00:00.000Z",
      "createdAt": "2026-12-21T09:50:00.000Z",
      "updatedAt": "2026-12-21T10:00:00.000Z"
    }
  }
}
```

**Error Responses**:
- `400 Bad Request` — Validation error.
- `401 Unauthorized` — Missing or invalid Bearer token.
- `404 Not Found` — `"Coach not found"`.
- `500 Internal Server Error` — Unexpected server error.

---

### 5. Coach Login
Authenticates a coach with email and password, issues a new JWT (stored in `coaches.token`, replacing any previous session), and returns onboarding state + metadata.

- **Method & Path**: `POST /v1/gym/coach/login`
- **Auth**: Public

**Request Body** (`CoachLoginSchema`):
| Field | Type | Constraints |
| --- | --- | --- |
| `email` | string | Required, valid email, lowercased, trimmed |
| `password` | string | Required, min 5 |

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "message": "Coach logged in",
    "token": "<jwt-token>",
    "isOnboardingDone": true,
    "onboarding": {
      "specialties": ["Strength", "HIIT"],
      "trainingDays": ["Mon", "Wed", "Fri"],
      "startTimes": ["06:00", "17:00"],
      "sessionLength": 60,
      "ratePerSession": 1500,
      "currency": "INR",
      "gym": "Iron Paradise"
    },
    "metadata": { "SPECIALTIES": ["..."], "TRAINING_DAYS": ["..."], "START_TIMES": ["..."], "SESSION_LENGTHS": [30, 45, 60], "CERT_STATUS": { "PENDING": "pending", "VERIFIED": "verified" } }
  }
}
```

**Error Responses**:
- `400 Bad Request` — Validation error, `"Coach not found"`, or `"Wrong password"`.
- `500 Internal Server Error` — Unexpected server error.

---

### 6. Forgot Password (Step 1 of 3)
Starts a password reset for a verified coach. Replaces any existing row for the coach in `verifications` with a new `reset_password` OTP valid for 5 minutes.

- **Method & Path**: `POST /v1/gym/coach/forgot-password`
- **Auth**: Public

**Request Body** (`CoachForgotPasswordSchema`):
| Field | Type | Constraints |
| --- | --- | --- |
| `email` | string | Required, valid email, lowercased, trimmed |

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "message": "OTP sent for password reset",
    "requestId": "a1b2c3d4e5f60718293a"
  }
}
```

**Error Responses**:
- `400 Bad Request` — Validation error or `"Coach not found"`.
- `500 Internal Server Error` — Unexpected server error.

---

### 7. Verify Reset OTP (Step 2 of 3)
Checks the password reset OTP and marks the verification as `isVerified = true`, which unlocks Reset Password.

- **Method & Path**: `POST /v1/gym/coach/verify-reset-otp`
- **Auth**: Public

**Request Body** (`CoachVerifySchema`):
| Field | Type | Constraints |
| --- | --- | --- |
| `requestId` | string | Required (from Forgot Password) |
| `otp` | string | Required (currently stubbed to `"123456"` in dev) |

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "isVerified": true,
    "requestId": "a1b2c3d4e5f60718293a"
  }
}
```

**Error Responses**:
- `400 Bad Request` — Validation error, `"Invalid requestId"`, `"OTP expired"`, or `"Invalid otp"`.
- `500 Internal Server Error` — Unexpected server error.

---

### 8. Reset Password (Step 3 of 3)
Sets a new password once the reset OTP has been verified. Clears `coaches.token` (ending any active session) and deletes the verification row. The coach then logs in with the new password.

- **Method & Path**: `POST /v1/gym/coach/reset-password`
- **Auth**: Public

**Request Body** (`CoachResetPasswordSchema`):
| Field | Type | Constraints |
| --- | --- | --- |
| `requestId` | string | Required (must have passed Verify Reset OTP) |
| `password` | string | Required, min 5 |

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "message": "Password reset successful"
  }
}
```

**Error Responses**:
- `400 Bad Request` — Validation error, `"Invalid request"` (unknown `requestId` or OTP not verified yet), or `"Coach not found"`.
- `500 Internal Server Error` — Unexpected server error.

---

### 9. Resend OTP
Regenerates the OTP and resets the 5-minute expiry for an existing `requestId`. Works for both scenarios:
1. **Verified coach** (password reset): `requestId` found in `verifications`; also resets `isVerified` to `false`.
2. **Unverified coach** (sign-up): otherwise, `requestId` found in `unverified_registrations`.

- **Method & Path**: `POST /v1/gym/coach/resend-otp`
- **Auth**: Public

**Request Body** (`CoachResendOtpSchema`):
| Field | Type | Constraints |
| --- | --- | --- |
| `requestId` | string | Required |

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "message": "OTP resent",
    "requestId": "a1b2c3d4e5f60718293a"
  }
}
```

**Error Responses**:
- `400 Bad Request` — Validation error or `"Invalid requestId"` (not found in either table).
- `500 Internal Server Error` — Unexpected server error.

---

### 10. Coach Logout
Clears `coaches.token`, so the current JWT is rejected by all protected routes.

- **Method & Path**: `POST /v1/gym/coach/logout`
- **Auth**: Required (`Authorization: Bearer <token>`)

**Success Response (`200 OK`)**:
```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {
    "message": "Coach logged out"
  }
}
```

**Error Responses**:
- `401 Unauthorized` — Missing, invalid, or already logged-out token.
- `500 Internal Server Error` — Unexpected server error.
