-- Adds result-release tracking to attempts.
-- Run this in the Supabase SQL editor after supabase-schema-attempts.sql.

alter table attempts add column results_released boolean not null default false;
alter table attempts add column results_released_at timestamptz;
