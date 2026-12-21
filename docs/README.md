# Gym MIS Documentation

Welcome to the documentation for the **Gym MIS** backend service. This directory contains both fundamental (domain, business rules, local setup) and technical (architecture, API reference, database schema) documentation.

## Documentation Index

| Document | Audience | Description |
| --- | --- | --- |
| [Fundamentals](./fundamentals.md) | Everyone | Domain overview, coach onboarding lifecycle, business rules, and local development setup. |
| [Architecture](./architecture.md) | Engineers | Express 5 app structure, request lifecycle, middleware stack, JWT auth, logging, and error handling. |
| [API Reference](./api-reference.md) | Backend & Frontend Engineers | Full REST API specification for `/v1/gym/coach/*`, Joi validation rules, response envelopes, and Postman usage. |
| [Database](./database.md) | Backend Engineers | PostgreSQL tables (`unverified_registrations`, `coaches`), JSONB columns, soft deletes, and Knex migrations. |

## Keeping Documentation Up to Date

Documentation should be updated in the same change whenever code behavior, contracts, or schema change. Use the mapping below as a checklist during development and code review:

| Code Change | Documentation to Update |
| --- | --- |
| `routes/**`, `api/**`, `schema/**` | [docs/api-reference.md](./api-reference.md) and `postman/Gym-MIS.postman_collection.json` |
| `db/migration/**`, `knexfile.js` | [docs/database.md](./database.md) |
| `libs/constants.js` | [docs/fundamentals.md](./fundamentals.md) and [docs/api-reference.md](./api-reference.md) |
| `app.js`, `server.js`, `libs/middlewares/**`, `libs/logger.js` | [docs/architecture.md](./architecture.md) |
| `package.json`, `.env.sample` | [docs/fundamentals.md](./fundamentals.md) and [README.md](../README.md) |

### Maintenance Checklist

Before merging a change:
1. Verify all new or modified endpoints, validation rules, and error messages are reflected in `docs/api-reference.md`.
2. Verify any new tables, columns, or defaults are documented in `docs/database.md`.
3. Verify any new environment variables are added to `.env.sample` and `docs/fundamentals.md`.
4. Verify any business rule changes (e.g., OTP expiry, onboarding options, auth behavior) are updated in `docs/fundamentals.md`.
