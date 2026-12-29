-- 0000_postgrest_schemas.sql — expõe os esquemas de negócio à API (PostgREST).
-- Self-hosted: PGRST_DB_SCHEMAS="public,core,b2b,rfq,mart" no .env do Supabase (docs/06).
-- Cloud: Dashboard → Settings → API → Exposed schemas. Este ficheiro concede os privilégios de base.
create schema if not exists core;
create schema if not exists b2b;
create schema if not exists rfq;
create schema if not exists mart;
grant usage on schema core, b2b, rfq, mart to anon, authenticated, service_role;
alter default privileges in schema core grant all on tables to anon, authenticated, service_role;
alter default privileges in schema core grant all on functions to anon, authenticated, service_role;
alter default privileges in schema core grant all on sequences to anon, authenticated, service_role;
alter default privileges in schema b2b grant all on tables to anon, authenticated, service_role;
alter default privileges in schema rfq grant all on tables to anon, authenticated, service_role;
alter default privileges in schema mart grant select on tables to authenticated, service_role;
