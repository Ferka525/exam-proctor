import { releaseAttemptResults } from '@/lib/attempts';

export async function POST(request, { params }) {
  const { attemptId } = await params;
  try {
    await releaseAttemptResults(attemptId);
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
