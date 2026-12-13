-- Read-only role for schema inspection and EXPLAIN (used by the read-only Postgres MCP
-- server configured in backend/.mcp.json). It cannot write, cannot create objects and
-- cannot read the columns listed at the bottom.
--
-- LOCAL AND DEV DATABASES ONLY. Never run this on production: the role must not exist
-- there, which is what keeps production out of reach of the MCP server.
--
-- Run it once per database, as a superuser, from psql. The password is asked for and is
-- never written to a file:
--
--   psql "<admin connection>" -v ON_ERROR_STOP=1 -f config/postgres/readonly-role.sql
--
-- Safe to run again. To remove: DROP OWNED BY crm_readonly; DROP ROLE crm_readonly;

\prompt 'This creates a read-only role. Type the database name to confirm it is NOT production: ' confirm_db
SELECT :'confirm_db' = current_database() AS confirmed \gset
\if :confirmed
\else
  \echo 'Database name does not match. Nothing was changed.'
  \quit
\endif

\prompt 'Which environment is this database? Type local or dev: ' ro_environment
SELECT :'ro_environment' IN ('local', 'dev') AS environment_ok \gset
\if :environment_ok
\else
  \echo 'Only local or dev is accepted. Nothing was changed.'
  \quit
\endif

\prompt 'Password for crm_readonly: ' ro_password

SELECT format('CREATE ROLE crm_readonly LOGIN PASSWORD %L', :'ro_password')
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'crm_readonly')
\gexec

ALTER ROLE crm_readonly
  NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS
  CONNECTION LIMIT 3;

-- Environment marker. The MCP launcher (backend/.claude/mcp/postgres-readonly.mjs) reads it
-- after connecting and refuses to serve unless it matches the target it was started for.
SELECT format('ALTER ROLE crm_readonly SET crm.environment = %L', :'ro_environment')
\gexec

-- Every transaction is read-only, and a runaway query is cut off.
ALTER ROLE crm_readonly SET default_transaction_read_only = on;
ALTER ROLE crm_readonly SET statement_timeout = '15s';
ALTER ROLE crm_readonly SET lock_timeout = '2s';
ALTER ROLE crm_readonly SET idle_in_transaction_session_timeout = '30s';

SELECT format('GRANT CONNECT ON DATABASE %I TO crm_readonly', current_database())
\gexec

GRANT USAGE ON SCHEMA public TO crm_readonly;
REVOKE CREATE ON SCHEMA public FROM crm_readonly;

-- SELECT is needed for EXPLAIN. No INSERT, UPDATE, DELETE, TRUNCATE or sequence use.
GRANT SELECT ON ALL TABLES IN SCHEMA public TO crm_readonly;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO crm_readonly;

-- Query statistics for the slow-query and index tools.
GRANT pg_read_all_stats TO crm_readonly;

-- Columns that must not be readable. Postgres has no column-level deny: revoke SELECT on
-- the table, then grant it back on the safe columns only. Fill this in for each table
-- that holds password hashes, tokens, OTP codes, national ids or payment data, for example:
--
--   REVOKE SELECT ON public."user" FROM crm_readonly;
--   GRANT SELECT (id, created_at, updated_at, role, status) ON public."user" TO crm_readonly;
