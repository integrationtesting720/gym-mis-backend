# Gym MIS — Technical Architecture

## Technology Stack

- **Runtime**: Node.js `>=24.0.0`
- **Web Framework**: Express `5.3.x`
- **Database & Query Builder**: PostgreSQL (`pg`) + Knex `3.3.x`
- **Validation**: Joi `18.3.x`
- **Authentication**: JSON Web Tokens (`jsonwebtoken`)
- **Logging**: Winston `3.19.x` + `winston-daily-rotate-file` + Morgan
- **Code Quality**: ESLint 9 + Prettier 3

## Directory Structure

```text
./
├── api/
│   ├── index.js
│   └── v1/
│       └── coach/
│           └── onboarding.js       # Coach registration, OTP, onboarding, login, password reset, logout handlers
├── db/
│   ├── index.js                    # Knex instance initialization
│   └── migration/
│       └── 20261221062023_coach.js # Initial schema (unverified_registrations, coaches, verifications)
├── libs/
│   ├── constants.js                # Verification actions & COACH_ONBOARDING metadata
│   ├── logger.js                   # Winston + daily rotate file + Morgan HTTP logger
│   ├── utils.js                    # OTP generator, random hex string, JWT helpers, transactions
│   └── middlewares/
│       ├── index.js                # Middleware exports
│       ├── api_responses.js        # Standardized response helpers on `res`
│       ├── auth_checker.js         # `isCoachLoggedIn` (and legacy `isLoggedIn`)
│       └── make_form.js            # Form helper middleware
├── postman/
│   └── Gym-MIS.postman_collection.json
├── routes/
│   ├── index.js                    # Mounts `/coach` under `/v1/gym`
│   └── coach.js                    # Coach endpoints
├── schema/
│   └── coach.js                    # Joi validation schemas
├── app.js                          # Express app configuration & middleware pipeline
├── server.js                       # HTTP server bootstrap & port/error listeners
└── knexfile.js                     # Knex environment configs (development, staging, production)
```

## Request Lifecycle

Every incoming HTTP request flows through `app.js` in the following order:

```mermaid
flowchart LR
  Client --> Parsers[JSON_URL_Cookie_Parsers]
  Parsers --> CORS[CORS_Headers]
  CORS --> ReqLog[Request_Logger]
  ReqLog --> ApiResp[apiResponses_Middleware]
  ApiResp --> Router["/v1/gym Router"]
  Router --> Auth[isCoachLoggedIn]
  Auth --> Handler[Controller_and_Joi]
  Handler --> DB[(PostgreSQL_Knex)]
  Handler --> ErrHandler[Central_Error_Handler]
```

1. **Body & Cookie Parsing**: `express.json()`, `express.urlencoded({ extended: true })`, `cookieParser()`.
2. **CORS**: Sets `Access-Control-Allow-Origin: *`, allows `DELETE, PUT, GET, POST, OPTIONS`, and permits `Authorization` and standard headers.
3. **Request Logging**: Logs `[app] [<METHOD>] <URL>` via Winston.
4. **Response Helpers (`apiResponses`)**: Attaches standardized helpers to `res`:
   - Success: `res.ok(data, message)`, `res.created(data, message)`, `res.noContent(message)`
   - Errors (forwarded to `next(error)`): `res.badRequest(msg)`, `res.unauthorized(msg)`, `res.forbidden(msg)`, `res.notFound(msg)`, `res.internalServerError(msg)`
5. **Routing**: All v1 routes are mounted at `/v1/gym` (`routes/index.js`).
6. **Central Error Handler**: Catches errors passed via `next(err)`. If `err.output` is present (from `apiResponses`), responds with `err.output.statusCode` and `err.output`; otherwise returns `500 { statusCode: 500 }`.

## Standardized Response Envelope

Defined in `libs/middlewares/api_responses.js`:

```json
{
  "statusCode": 200,
  "message": "OK",
  "payload": {}
}
```

- `payload` is omitted when `null`/`undefined`.
- `message` defaults to the standard Node `http.STATUS_CODES[statusCode]` text if not provided.

## Authentication

Protected coach routes use `isCoachLoggedIn` (`libs/middlewares/auth_checker.js`):

1. Reads `Authorization: Bearer <token>` header.
2. Verifies the JWT signature with `verifyJWTtoken(token)` using `config.jwt.secret`.
3. Confirms `decoded.coachId` exists.
4. Loads the coach from `coaches` (`id`, `email`, `fullName`, `isVerified`, `isOnboardingDone`) where `id = decoded.coachId`, `token = <bearer token>`, and `deletedAt IS NULL`.
5. Attaches `req.coach` and calls `next()`; otherwise returns `401 Unauthorized`.

### Session model
Each coach has a single active session, stored in `coaches.token`:
- **Verify OTP / Login** write a new JWT to `coaches.token`, so any older token stops working.
- **Logout** and **Reset Password** set `coaches.token = NULL`, so the current token is rejected immediately.

## Logging

Configured in `libs/logger.js`:

- **Application logs**: Console + daily rotating files in `logs/info-%DATE%.log` and `logs/error-%DATE%.log` (max `20m`, retained `14d`, gzipped).
- **HTTP logs**: Morgan stream writing to `logs/http-%DATE%.log`.
- **Uncaught exceptions**: Printed to the console and written to `logs/<exceptionLogFileName>.log`, then the process exits (`exitOnError: true`), so startup errors such as a missing module crash visibly instead of leaving the server hanging.

## Key Dependencies

- **Password hashing**: `bcryptjs` (pure JS; `hashSync` / `compareSync`). The native `bcrypt` package is not installed.
