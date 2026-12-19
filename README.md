<p align="center"><img src="docs/assets/banner.svg" alt="Exam Proctor" width="100%"></p>

# Exam Proctor

A web app for running online multiple-choice exams. An admin uploads a question paper, the app turns it into a quiz, test-takers sit it from a shared link, and results are reviewed before they are emailed out.

## Why this project exists

Online exams have an obvious weakness: the person taking the test controls the browser. If the correct answers are sent to the page, anyone with dev tools can read them. If scores are calculated in the browser, anyone can edit them. If results go out automatically, a mistake reaches everyone before anyone checks it.

This project starts from that threat. The browser is treated as hostile, so **the server decides everything that matters**: what a test-taker can see, what counts as correct, and when a result is released.

## Architecture

<p align="center"><img src="docs/assets/architecture.svg" alt="Architecture" width="100%"></p>

The database has Row Level Security switched on with no public policies. Nothing can read the tables straight from a browser. All data access goes through server routes that use the service-role key, and that key only exists in the server environment.

## Security built in

### Answers never reach the test-taker

The question data sent to the browser does not include the `is_correct` flag. Grading happens only on the server after submission. There is nothing in the page to inspect or edit.

### An attempt has a strict life cycle

<p align="center"><img src="docs/assets/attempt-lifecycle.svg" alt="Attempt lifecycle" width="100%"></p>

- Only **published** quizzes can be taken.
- A **submitted** attempt cannot be submitted again, so scores cannot be improved by replaying.
- Results are **held** until an admin reviews and releases them.
- Release **refuses** unsubmitted or already released attempts, so nobody gets duplicate or premature emails.

### The admin area is locked

`proxy.js` checks the Supabase session and blocks `/admin/*` and `/api/quizzes/*` for signed-out users.

### Untrusted uploads

<p align="center"><img src="docs/assets/import-pipeline.svg" alt="Import pipeline" width="100%"></p>

The import endpoint sits behind the admin check, accepts only `.pdf` and `.docx`, extracts text only, and shows the result for review before anything is saved.

### Secrets stay out of the repo

Keys and the mail password live in `.env.local`, which is never committed. `.env.example` documents the names with empty values. The Supabase service-role key is read on the server only.

### Safe emails

Test-taker names and quiz titles are typed by users. They are HTML-escaped before they go into the results email, so a name like `<script>` or injected markup cannot change the message.

## Threats and how they are handled

| Threat | What an attacker tries | Control in this project |
|---|---|---|
| Reading answers | Inspect page or network traffic | `is_correct` is never sent to the browser |
| Score tampering | Edit the score in the browser | Grading is server-side only |
| Replay or resubmit | Submit again for a better score | Submitted attempts are locked |
| Taking an unpublished quiz | Guess a quiz link | Only published quizzes are takeable |
| Direct database access | Call the database from the browser | RLS on with no policies |
| Reaching admin pages | Open `/admin` while signed out | Session check in `proxy.js` |
| Malicious upload | Upload an unexpected file | Extension allowlist, text extraction only, admin review |
| Premature or duplicate results | Mistakes or double sending | Admin release, refused if unsubmitted or already released |
| Markup in emails | Put HTML in a name field | HTML escaping in the email template |
| Leaked keys | Find keys in the repo | `.env.local` ignored, `.env.example` only |

## Honest limitations

- Despite the name, this does not do camera or screen proctoring. It protects the exam data and the grading, not the test-taker's environment.
- There is no rate limiting on test submissions yet.
- The upload check is by file extension. A content-type check would be a good next step.

## Features

- **Import from documents:** upload a PDF or Word file and the app extracts the questions and options into a quiz.
- **Admin area:** manage quizzes, publish or unpublish them, and copy a take link.
- **Test-taking page:** test-takers enter their name and email, answer, and submit.
- **Reviewed result release:** admins review each attempt and release the result by email.

## Tech stack

Next.js (App Router), React, Supabase (Postgres and auth), Nodemailer (Gmail SMTP), `mammoth` and `pdf-parse`.

## Run it locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a Supabase project and run `supabase-schema-attempts.sql` (and the release script) in the SQL editor, after creating the `quizzes`, `questions` and `options` tables.
3. Copy `.env.example` to `.env.local` and fill in your Supabase keys and a Gmail app password.
4. Start the dev server:
   ```bash
   npm run dev
   ```
   Open http://localhost:3000.
