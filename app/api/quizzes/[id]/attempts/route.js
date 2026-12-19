import { listAttemptsForQuiz } from '@/lib/attempts';

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const attempts = await listAttemptsForQuiz(id);
    return Response.json({ attempts });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
