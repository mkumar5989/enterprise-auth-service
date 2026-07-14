# Enterprise Auth Service

A portfolio-grade authentication and authorization service built with **NestJS**, **PostgreSQL**, **Redis**, JWT refresh-token rotation, role-based access control, audit logging, rate limiting, Swagger and Docker.

## Features

- Registration and credential login
- Short-lived JWT access tokens
- Rotating refresh tokens stored as hashes in Redis
- Refresh-token revocation and idempotent logout
- Role-based access control (`user`, `admin`)
- PostgreSQL persistence through TypeORM
- Redis-backed session/token state
- Audit logs for authentication events
- DTO validation, Helmet, CORS and throttling
- Health endpoint for PostgreSQL and Redis
- OpenAPI/Swagger documentation
- Docker Compose local environment
- GitHub Actions CI

## Architecture

```text
Client
  │
  ▼
NestJS REST API ─────► PostgreSQL (users, audit logs)
  │
  └──────────────────► Redis (refresh-token state)
```

## Quick start

```bash
cp .env.example .env
docker compose up --build
```

Open:

- API: `http://localhost:3000/api/v1`
- Swagger: `http://localhost:3000/docs`
- Health: `http://localhost:3000/api/v1/health`

## Local development

```bash
npm install
cp .env.example .env
npm run start:dev
```

When running the API outside Docker, update `DATABASE_URL` and `REDIS_URL` to use `localhost`.

## API examples

### Register

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"ChangeMe123!"}'
```

### Login

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user@example.com","password":"ChangeMe123!"}'
```

### Current user

```bash
curl http://localhost:3000/api/v1/users/me \
  -H 'Authorization: Bearer ACCESS_TOKEN'
```

## Security notes

This repository is an educational portfolio sample, not a drop-in identity provider. Before production use, add email verification delivery, password reset flows, key rotation, secrets management, device/session management, security monitoring, database migrations, integration tests and an external identity provider where appropriate.

## Suggested GitHub topics

`nestjs` `typescript` `authentication` `jwt` `rbac` `postgresql` `redis` `docker` `swagger` `backend`

## License

MIT
