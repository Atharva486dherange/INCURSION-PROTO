-- PostgreSQL initialization script executed by Docker on first volume creation.
-- Stores all timestamps in UTC; UI formats timestamps in Asia/Kolkata.

CREATE EXTENSION IF NOT EXISTS pgcrypto;
