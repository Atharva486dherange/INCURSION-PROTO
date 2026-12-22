# Database Assets

This directory holds PostgreSQL initialization scripts (`init/01_extensions.sql`) for local Docker Compose setup and schema documentation references.

- Authoritative schema specification: [docs/DATABASE_SCHEMA.md](../docs/DATABASE_SCHEMA.md)
- Alembic migrations live in `backend/migrations/` and run against the configured `DATABASE_URL` in Phase 2+.
