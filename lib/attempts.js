const { createClient } = require('@supabase/supabase-js');
const { sendResultsEmail } = require('./email');

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.');
  }
  return createClient(url, key);
}

/**
 * Loads a quiz for a test-taker to take. Only works if the quiz is
 * published. Deliberately never includes is_correct — a test-taker's
 * browser should never have that information before submitting.
 */
async function getQuizForTaking(quizId) {
  const supabase = getSupabaseClient();

  const { data: quiz, error: quizError } = await supabase
    .from('quizzes')
    .select('id, title, status')
    .eq('id', quizId)
    .single();

  if (quizError) throw quizError;
  if (quiz.status !== 'published') {
    return null; // treated as "not available" by the caller
  }

  const { data: questions, error: questionsError } = await supabase
    .from('questions')
    .select('id, number, question_text, options(id, label, option_text)')
    .eq('quiz_id', quizId)
    .order('number');

  if (questionsError) throw questionsError;

  return {
    id: quiz.id,
    title: quiz.title,
    questions: questions.map(q => ({
      id: q.id,
      number: q.number,
      question: q.question_text,
      options: q.options
        .sort((a, b) => a.label.localeCompare(b.label))
        .map(o => ({ id: o.id, label: o.label, text: o.option_text })),
      // no isCorrect anywhere in this response, by design
    })),
  };
}

/**
 * Starts a new attempt for a test-taker.
 */
async function startAttempt(quizId, takerName, takerEmail) {
  if (!takerEmail || !takerEmail.trim()) {
    throw new Error('Email is required — results are sent by email after review.');
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(takerEmail.trim())) {
    throw new Error('Please enter a valid email address.');
  }

  const supabase = getSupabaseClient();

  const { data: quiz, error: quizError } = await supabase
    .from('quizzes')
    .select('status')
    .eq('id', quizId)
    .single();
  if (quizError) throw quizError;
  if (quiz.status !== 'published') {
    throw new Error('This quiz is not currently available.');
  }

  const { data: attempt, error } = await supabase
    .from('attempts')
    .insert({
      quiz_id: quizId,
      taker_name: takerName,
      taker_email: takerEmail.trim(),
      status: 'in_progress',
    })
    .select()
    .single();

  if (error) throw error;
  return { attemptId: attempt.id };
}

/**
 * Grades a submitted attempt. Re-checks every answer against the real
 * correct option pulled fresh from the database — the client only ever
 * sends which label it picked per question, never a claim about
 * correctness, so there is nothing for a test-taker to spoof here.
 *
 * @param {string} attemptId
 * @param {Array<{questionId: string, selectedLabel: string}>} answers
 */
async function submitAttempt(attemptId, answers) {
  const supabase = getSupabaseClient();

  const { data: attempt, error: attemptError } = await supabase
    .from('attempts')
    .select('id, quiz_id, status')
    .eq('id', attemptId)
    .single();
  if (attemptError) throw attemptError;

  if (attempt.status === 'submitted') {
    throw new Error('This attempt has already been submitted.');
  }

  // Pull every question + its correct option straight from the database —
  // never rely on anything the client sent about correctness.
  const { data: questions, error: questionsError } = await supabase
    .from('questions')
    .select('id, options(label, is_correct)')
    .eq('quiz_id', attempt.quiz_id);
  if (questionsError) throw questionsError;

  const correctLabelByQuestionId = new Map(
    questions.map(q => [q.id, q.options.find(o => o.is_correct)?.label ?? null])
  );

  const answerRows = [];
  let correctCount = 0;

  for (const answer of answers) {
    const correctLabel = correctLabelByQuestionId.get(answer.questionId);
    const isCorrect = correctLabel !== null && answer.selectedLabel === correctLabel;
    if (isCorrect) correctCount++;
    answerRows.push({
      attempt_id: attemptId,
      question_id: answer.questionId,
      selected_label: answer.selectedLabel,
      is_correct: isCorrect,
    });
  }

  if (answerRows.length > 0) {
    const { error: insertError } = await supabase.from('attempt_answers').insert(answerRows);
    if (insertError) throw insertError;
  }

  const totalQuestions = questions.length;

  const { error: updateError } = await supabase
    .from('attempts')
    .update({
      status: 'submitted',
      score: correctCount,
      total_questions: totalQuestions,
      submitted_at: new Date().toISOString(),
    })
    .eq('id', attemptId);
  if (updateError) throw updateError;

  return { score: correctCount, total: totalQuestions };
}

/**
 * Lists every attempt for a quiz — admin-only, includes scores.
 */
async function listAttemptsForQuiz(quizId) {
  const supabase = getSupabaseClient();

  const { data: attempts, error } = await supabase
    .from('attempts')
    .select('id, taker_name, taker_email, status, score, total_questions, started_at, submitted_at, results_released, results_released_at')
    .eq('quiz_id', quizId)
    .order('submitted_at', { ascending: false, nullsFirst: false });

  if (error) throw error;
  return attempts;
}

/**
 * Admin approves an attempt's results — sends the email and marks it released.
 * Refuses to release an attempt that hasn't been submitted yet, or one
 * that's already been released (no double-sends).
 */
async function releaseAttemptResults(attemptId) {
  const supabase = getSupabaseClient();

  const { data: attempt, error: attemptError } = await supabase
    .from('attempts')
    .select('id, quiz_id, taker_name, taker_email, status, score, total_questions, results_released, quizzes(title)')
    .eq('id', attemptId)
    .single();
  if (attemptError) throw attemptError;

  if (attempt.status !== 'submitted') {
    throw new Error('This attempt has not been submitted yet.');
  }
  if (attempt.results_released) {
    throw new Error('Results have already been sent for this attempt.');
  }

  await sendResultsEmail({
    to: attempt.taker_email,
    takerName: attempt.taker_name,
    quizTitle: attempt.quizzes.title,
    score: attempt.score,
    total: attempt.total_questions,
  });

  const { error: updateError } = await supabase
    .from('attempts')
    .update({ results_released: true, results_released_at: new Date().toISOString() })
    .eq('id', attemptId);
  if (updateError) throw updateError;
}

module.exports = { getQuizForTaking, startAttempt, submitAttempt, listAttemptsForQuiz, releaseAttemptResults };
