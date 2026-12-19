import { saveQuiz, listQuizzes } from '@/lib/quizzes';

export async function GET() {
  try {
    const quizzes = await listQuizzes();
    return Response.json({ quizzes });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  const body = await request.json();
  const { title, sourceFilename, questions, errors } = body;

  if (!title || !title.trim()) {
    return Response.json({ error: 'Title is required.' }, { status: 400 });
  }
  if (!questions || questions.length === 0) {
    return Response.json({ error: 'No questions to save.' }, { status: 400 });
  }

  try {
    const { quizId } = await saveQuiz({ questions, errors: errors || [] }, { title, sourceFilename });
    return Response.json({ quizId });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 500 });
  }
}
