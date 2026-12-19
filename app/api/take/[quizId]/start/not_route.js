import { startAttempt } from '@/lib/attempts';

export async function POST(request, { params }) {
  const { quizId } = await params;
  const body = await request.json();
  const { takerName, takerEmail } = body;

  if (!takerName || !takerName.trim()) {
    return Response.json({ error: 'Name is required.' }, { status: 400 });
  }

  try {
    const { attemptId } = await startAttempt(quizId, takerName.trim(), takerEmail?.trim());
    return Response.json({ attemptId });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
