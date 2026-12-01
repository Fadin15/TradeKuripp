# TradeKuripp

A full-stack trading journal and performance analytics application for recording trades and reviewing trading decisions.

## Features

- Trading accounts and trade management, including contract multiplier calculations
- Performance analytics with account, symbol, setup, session, direction, outcome and date filters
- Journals, setups, sessions, tags, mistakes, psychology and screenshot records
- JWT authentication module

## Stack

Next.js 16, React 19, TypeScript, Tailwind CSS, TanStack Query, ECharts, NestJS 11, Prisma 7, PostgreSQL 17, Docker Compose, Swagger and Jest.

## Architecture

The frontend communicates with a modular NestJS REST API backed by Prisma and PostgreSQL. Database schema and migrations live in backend/prisma.

## Local development

Install Node.js, npm and Docker Compose.

```bash
git clone https://github.com/Fadin15/TradeKuripp.git
cd TradeKuripp
cp .env.example .env
# Set POSTGRES_PASSWORD in .env before starting Docker.
docker compose up -d
cd backend
npm ci
cp .env.example .env
```

Configure DATABASE_URL and JWT_SECRET in backend/.env using fresh local credentials matching the database configuration.

```bash
npx prisma generate --config prisma7.config.ts
npx prisma migrate deploy --config prisma7.config.ts
npm run start:dev
```

In another terminal from the repository root:

```bash
cd frontend
npm ci
npm run dev
```

The backend defaults to port 3000 with Swagger at /api. Configure distinct frontend and backend ports and matching API URLs.

## Verification and status

Run npm run build in both applications and npm test in backend. Runtime and test results have not been independently verified. This is a journal under development, not a live execution service. The Compose password is supplied through the root .env file. Rotate previously exposed passwords; old Git history is unchanged.

## Author

[Fadin](https://github.com/Fadin15)
