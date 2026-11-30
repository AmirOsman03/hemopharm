-- Lock down Supabase's auto-generated REST API (PostgREST).
-- Run once in the Supabase SQL editor, after the tables exist (first successful Spring Boot start).
--
-- Effect: anon/authenticated (the publishable key) get 0 rows from these tables.
-- Spring Boot is unaffected: it connects as `postgres`, and a table's owner
-- bypasses RLS unless you add `force row level security` (so don't).
-- Note: dropping a table (or Hibernate create-drop) loses these settings; re-run.

alter table users              enable row level security;
alter table user_profiles      enable row level security;
alter table blood_tests        enable row level security;
alter table blood_test_results enable row level security;
alter table blood_parameters   enable row level security;
alter table recommendations    enable row level security;
alter table analyses           enable row level security;

-- Optional: block future tables too (harmless, keeps anon out by default).
-- alter default privileges in schema public revoke all on tables from anon, authenticated;

-- Verify: every row should say rowsecurity = true.
-- select tablename, rowsecurity from pg_tables where schemaname = 'public' order by tablename;
