# Gym MIS Backend

Node.js / Express 5 / PostgreSQL (Knex) backend for the Gym Management Information System.

## Quickstart

```bash
# 1. Install dependencies (requires Node >= 24.0.0)
npm install

# 2. Configure environment
cp .env.sample .env
# Edit .env with your PostgreSQL credentials and JWT_SECRET

# 3. Run database migrations
npx knex migrate:latest

# 4. Start development server
npm run dev
```

## Scripts

- `npm run dev` — Start server with `nodemon`
- `npm start` — Start server with `node`
- `npm run lint` — Run ESLint
- `npm run lint:fix` — Auto-fix ESLint/Prettier issues

## Documentation

Full fundamental and technical documentation lives in [`./docs/`](./docs/README.md):

- [Documentation Index & Maintenance Guide](./docs/README.md)
- [Fundamentals (Domain, Business Rules & Setup)](./docs/fundamentals.md)
- [Technical Architecture](./docs/architecture.md)
- [API Reference](./docs/api-reference.md)
- [Database Schema & Migrations](./docs/database.md)
