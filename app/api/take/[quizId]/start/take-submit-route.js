import { submitAttempt } from '@/lib/attempts';

export async function POST(request, { params }) {
  const { quizId } = await params;
  const body = await request.json();
  const { attemptId, answers } = body;

  if (!attemptId) {
    return Response.json({ error: 'Missing attemptId.' }, { status: 400 });
  }
  if (!Array.isArray(answers)) {
    return Response.json({ error: 'answers must be an array.' }, { status: 400 });
  }

  try {
    // Grading happens fully server-side and is intentionally not returned
    // here — results are only shared once an admin reviews and releases them.
    await submitAttempt(attemptId, answers);
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
