# exam-proctor

A web app for running online multiple-choice exams. An admin uploads a question paper, the app turns it into a quiz, test-takers sit it from a shared link, and results are reviewed before they are emailed out.

<!-- Add screenshots to docs/screenshots and uncomment:
![Admin dashboard](docs/screenshots/admin.png)
![Taking a quiz](docs/screenshots/take.png)
-->

## Features

- **Import from documents:** upload a PDF or Word file and the app extracts the questions and options into a quiz.
- **Admin area:** sign in, manage quizzes, publish or unpublish them, and copy a take link to share.
- **Test-taking page:** test-takers enter their name and email, answer the questions and submit. Correct answers are never sent to the browser before submission.
- **Server-side scoring:** answers are saved per question and scored on the server.
- **Reviewed result release:** admins look over each attempt and release the result, which sends the score by email.
- **Protected routes:** a proxy checks the Supabase session and blocks `/admin` and the quiz API for signed-out users.

## Tech stack

Next.js (App Router), React, Supabase (Postgres and auth), Nodemailer (Gmail SMTP), `mammoth` and `pdf-parse` for document parsing.

## Run it locally

1. Clone the repo and install dependencies:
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

## Notes

The service role key is used only on the server. Never commit `.env.local`.
