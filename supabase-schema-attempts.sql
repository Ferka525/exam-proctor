-- Test-taking storage — attempts and per-question answers.
-- Run this in the Supabase SQL editor after the original quizzes/questions/options schema.

create table attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references quizzes(id) on delete cascade,
  taker_name text not null,
  taker_email text,
  status text not null default 'in_progress' check (status in ('in_progress', 'submitted')),
  score integer,
  total_questions integer,
  started_at timestamptz not null default now(),
  submitted_at timestamptz
);

create table attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references attempts(id) on delete cascade,
  question_id uuid not null references questions(id) on delete cascade,
  selected_label text not null,
  is_correct boolean not null,

  -- one answer per question per attempt
  unique (attempt_id, question_id)
);

create index idx_attempts_quiz_id on attempts(quiz_id);
create index idx_attempt_answers_attempt_id on attempt_answers(attempt_id);

-- Same pattern as the original schema: RLS on, no policies yet. All access
-- goes through server-side API routes using the service_role key, which
-- bypasses RLS. This means test-takers never get a direct database
-- connection — every read/write is mediated by our own grading logic,
-- so a test-taker's browser can never claim "I got this right" on its own;
-- the server always re-checks against the real correct answer.
alter table attempts enable row level security;
alter table attempt_answers enable row level security;
