import { loadQuiz, updateQuizStatus, deleteQuiz } from '@/lib/quizzes';

export async function GET(request, { params }) {
  const { id } = await params;
  try {
    const quiz = await loadQuiz(id);
    return Response.json({ quiz });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  const { id } = await params;
  const body = await request.json();
  const { status } = body;

  const allowedStatuses = ['draft', 'published', 'archived'];
  if (!allowedStatuses.includes(status)) {
    return Response.json({ error: `Invalid status "${status}".` }, { status: 400 });
  }

  try {
    await updateQuizStatus(id, status);
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = await params;
  try {
    await deleteQuiz(id);
    return Response.json({ ok: true });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
