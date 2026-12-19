import { getQuizForTaking } from '@/lib/attempts';

export async function GET(request, { params }) {
  const { quizId } = await params;
  try {
    const quiz = await getQuizForTaking(quizId);
    if (!quiz) {
      return Response.json({ error: 'This quiz is not currently available.' }, { status: 404 });
    }
    return Response.json({ quiz });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
