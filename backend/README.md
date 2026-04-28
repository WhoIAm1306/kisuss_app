# Docsflow Backend (Go)

## Run

```bash
set DATABASE_URL=postgres://postgres:postgres@localhost:5432/docsflow?sslmode=disable
go run ./cmd/server
```

By default API starts on `:8090`.

## Endpoints

- `GET /api/v1/health` - health check
- `POST /api/v1/dev/login` - mock login by role (development only)
- `GET /api/v1/contracts`
- `GET /api/v1/documents`
- `GET /api/v1/document-types`
- `GET /api/v1/routes`
- `GET /api/v1/transfer-journal`

## PostgreSQL and AutoMigrate

- On startup, the service connects to PostgreSQL using `DATABASE_URL`.
- Schema is created/updated via `GORM AutoMigrate` from Go models.
- Seed data for contracts/documents/types/routes/transfer journal is inserted from backend code.

Request body for login:

```json
{ "role": "executor" }
```
