const { createClient } = require('@supabase/supabase-js');

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  }
  return createClient(url, key);
}

/**
 * Saves a parsed quiz (from parser.js's parseQuizFile) into the normalized
 * quizzes / questions / options tables. Refuses to save if there are
 * unresolved parsing errors.
 */
async function saveQuiz(parsed, meta) {
  if (parsed.errors && parsed.errors.length > 0) {
    throw new Error(
      `Refusing to save: ${parsed.errors.length} unresolved parsing issue(s).`
    );
  }

  const supabase = getSupabaseClient();

  const { data: quiz, error: quizError } = await supabase
    .from('quizzes')
    .insert({
      title: meta.title,
      source_filename: meta.sourceFilename || null,
      status: 'draft',
    })
    .select()
    .single();

  if (quizError) throw quizError;

  const questionRows = parsed.questions.map(q => ({
    quiz_id: quiz.id,
    number: q.number,
    question_text: q.question,
  }));

  const { data: insertedQuestions, error: questionsError } = await supabase
    .from('questions')
    .insert(questionRows)
    .select();

  if (questionsError) throw questionsError;

  const questionIdByNumber = new Map(
    insertedQuestions.map(row => [row.number, row.id])
  );

  const optionRows = [];
  for (const q of parsed.questions) {
    const questionId = questionIdByNumber.get(q.number);
    for (const opt of q.options) {
      optionRows.push({
        question_id: questionId,
        label: opt.label,
        option_text: opt.text,
        is_correct: opt.isCorrect,
      });
    }
  }

  const { error: optionsError } = await supabase
    .from('options')
    .insert(optionRows);

  if (optionsError) throw optionsError;

  return { quizId: quiz.id };
}

/**
 * Loads a single quiz, in the same shape parseQuizFile() produces.
 */
async function loadQuiz(quizId) {
  const supabase = getSupabaseClient();

  const { data: quiz, error: quizError } = await supabase
    .from('quizzes')
    .select('*')
    .eq('id', quizId)
    .single();
  if (quizError) throw quizError;

  const { data: questions, error: questionsError } = await supabase
    .from('questions')
    .select('*, options(*)')
    .eq('quiz_id', quizId)
    .order('number');
  if (questionsError) throw questionsError;

  return {
    ...quiz,
    questions: questions.map(q => ({
      number: q.number,
      question: q.question_text,
      options: q.options
        .sort((a, b) => a.label.localeCompare(b.label))
        .map(o => ({ label: o.label, text: o.option_text, isCorrect: o.is_correct })),
    })),
  };
}

/**
 * Lists all quizzes (metadata only, no questions) for the admin dashboard.
 */
async function listQuizzes() {
  const supabase = getSupabaseClient();

  const { data: quizzes, error } = await supabase
    .from('quizzes')
    .select('id, title, status, source_filename, created_at, questions(count)')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return quizzes.map(q => ({
    id: q.id,
    title: q.title,
    status: q.status,
    sourceFilename: q.source_filename,
    createdAt: q.created_at,
    questionCount: q.questions?.[0]?.count ?? 0,
  }));
}

/**
 * Updates a quiz's status (draft / published / archived).
 */
async function updateQuizStatus(quizId, status) {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('quizzes')
    .update({ status })
    .eq('id', quizId);
  if (error) throw error;
}

/**
 * Deletes a quiz and (via cascade) its questions and options.
 */
async function deleteQuiz(quizId) {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('quizzes')
    .delete()
    .eq('id', quizId);
  if (error) throw error;
}

module.exports = { saveQuiz, loadQuiz, listQuizzes, updateQuizStatus, deleteQuiz };
