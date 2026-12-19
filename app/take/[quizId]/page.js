'use client';

import { useState, useEffect } from 'react';
import { use } from 'react';

const styles = {
  page: {
    minHeight: '100vh',
    background: 'var(--paper)',
    display: 'flex',
    justifyContent: 'center',
    padding: '60px 20px',
  },
  card: {
    background: 'var(--card)',
    border: '1px solid var(--line)',
    borderRadius: 10,
    padding: 36,
    width: '100%',
    maxWidth: 560,
    height: 'fit-content',
  },
  h1: {
    fontFamily: 'var(--font-display)',
    fontSize: 26,
    margin: '0 0 8px',
    letterSpacing: '-0.01em',
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: 6,
    border: '1px solid var(--line-strong)',
    fontSize: 14,
    marginBottom: 16,
  },
  primaryBtn: {
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '10px 22px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  disabledBtn: {
    background: '#c9c4b6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '10px 22px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'not-allowed',
  },
  secondaryBtn: {
    background: 'transparent',
    color: 'var(--ink)',
    border: '1px solid var(--line-strong)',
    borderRadius: 6,
    padding: '9px 18px',
    fontSize: 14,
    cursor: 'pointer',
  },
};

function LoadingScreen() {
  return (
    <div style={styles.page}>
      <div style={{ color: 'var(--muted)', fontSize: 14, paddingTop: 80 }}>Loading…</div>
    </div>
  );
}

function NotAvailableScreen() {
  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.h1}>Not available</h1>
        <p style={{ color: 'var(--ink-soft)', fontSize: 14, lineHeight: 1.5 }}>
          This quiz doesn&apos;t exist or isn&apos;t currently open for submissions.
        </p>
      </div>
    </div>
  );
}

function PreStartScreen({ quiz, onStart, starting, startError }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.h1}>{quiz.title}</h1>
        <p style={{ color: 'var(--ink-soft)', fontSize: 14, marginBottom: 28 }}>
          {quiz.questions.length} question{quiz.questions.length === 1 ? '' : 's'}. Enter your
          details to begin — your results will be emailed to you once reviewed.
        </p>

        <label style={{ display: 'block', fontSize: 13, color: 'var(--ink-soft)', marginBottom: 6 }}>
          Full name
        </label>
        <input
          style={styles.input}
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="Jane Doe"
        />

        <label style={{ display: 'block', fontSize: 13, color: 'var(--ink-soft)', marginBottom: 6 }}>
          Email
        </label>
        <input
          style={styles.input}
          value={email}
          onChange={e => setEmail(e.target.value)}
          placeholder="jane@example.com"
        />

        {startError && (
          <div
            style={{
              fontSize: 13,
              color: 'var(--danger)',
              background: 'var(--danger-soft)',
              borderRadius: 6,
              padding: '8px 12px',
              marginBottom: 16,
            }}
          >
            {startError}
          </div>
        )}

        <button
          style={!name.trim() || !emailValid || starting ? styles.disabledBtn : styles.primaryBtn}
          disabled={!name.trim() || !emailValid || starting}
          onClick={() => onStart(name.trim(), email.trim())}
        >
          {starting ? 'Starting…' : 'Begin exam'}
        </button>
      </div>
    </div>
  );
}

function ExamScreen({ quiz, answers, setAnswers, onSubmit, submitting }) {
  const [index, setIndex] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);

  const question = quiz.questions[index];
  const isLast = index === quiz.questions.length - 1;
  const answeredCount = Object.keys(answers).length;
  const unansweredCount = quiz.questions.length - answeredCount;

  function selectOption(label) {
    setAnswers(prev => ({ ...prev, [question.id]: label }));
  }

  return (
    <div style={styles.page}>
      <div style={{ ...styles.card, maxWidth: 640 }}>
        <div
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            color: 'var(--muted)',
            marginBottom: 20,
          }}
        >
          Question {index + 1} of {quiz.questions.length}
        </div>

        <div style={{ fontSize: 17, lineHeight: 1.5, marginBottom: 24 }}>{question.question}</div>

        <div style={{ display: 'grid', gap: 10, marginBottom: 32 }}>
          {question.options.map(opt => {
            const selected = answers[question.id] === opt.label;
            return (
              <button
                key={opt.label}
                onClick={() => selectOption(opt.label)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  textAlign: 'left',
                  padding: '12px 16px',
                  borderRadius: 8,
                  border: `1px solid ${selected ? 'var(--accent)' : 'var(--line-strong)'}`,
                  background: selected ? 'var(--accent-soft)' : 'transparent',
                  cursor: 'pointer',
                  fontSize: 14,
                  color: 'var(--ink)',
                }}
              >
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: 11,
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    border: `1px solid ${selected ? 'var(--accent)' : 'var(--line-strong)'}`,
                    color: selected ? 'var(--accent)' : 'var(--muted)',
                    fontWeight: 600,
                    flexShrink: 0,
                  }}
                >
                  {opt.label}
                </span>
                <span>{opt.text}</span>
              </button>
            );
          })}
        </div>

        {confirmSubmit && unansweredCount > 0 && (
          <div
            style={{
              fontSize: 13,
              color: 'var(--danger)',
              background: 'var(--danger-soft)',
              borderRadius: 6,
              padding: '10px 14px',
              marginBottom: 16,
            }}
          >
            {unansweredCount} question{unansweredCount === 1 ? '' : 's'} left unanswered. Submit
            anyway, or go back and finish?
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <button
            style={styles.secondaryBtn}
            disabled={index === 0}
            onClick={() => setIndex(i => Math.max(0, i - 1))}
          >
            Previous
          </button>

          {isLast ? (
            <button
              style={submitting ? styles.disabledBtn : styles.primaryBtn}
              disabled={submitting}
              onClick={() => {
                if (unansweredCount > 0 && !confirmSubmit) {
                  setConfirmSubmit(true);
                  return;
                }
                onSubmit();
              }}
            >
              {submitting
                ? 'Submitting…'
                : confirmSubmit
                ? 'Submit anyway'
                : 'Submit exam'}
            </button>
          ) : (
            <button style={styles.primaryBtn} onClick={() => setIndex(i => i + 1)}>
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ResultScreen() {
  return (
    <div style={styles.page}>
      <div style={{ ...styles.card, textAlign: 'center' }}>
        <div style={{ fontSize: 28, marginBottom: 12 }}>&#10003;</div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 10 }}>
          Exam submitted
        </div>
        <p style={{ fontSize: 14, color: 'var(--ink-soft)', lineHeight: 1.5 }}>
          Your answers have been recorded. Results are reviewed before release — you&apos;ll
          receive an email once they&apos;re ready.
        </p>
      </div>
    </div>
  );
}

export default function TakeQuizPage({ params }) {
  const { quizId } = use(params);

  const [state, setState] = useState('loading'); // loading | not_available | pre_start | in_progress | result
  const [quiz, setQuiz] = useState(null);
  const [attemptId, setAttemptId] = useState(null);
  const [answers, setAnswers] = useState({});
  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch(`/api/take/${quizId}`)
      .then(res => res.json().then(data => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (!ok || !data.quiz) {
          setState('not_available');
          return;
        }
        setQuiz(data.quiz);
        setState('pre_start');
      })
      .catch(() => setState('not_available'));
  }, [quizId]);

  async function handleStart(takerName, takerEmail) {
    setStarting(true);
    setStartError(null);
    try {
      const res = await fetch(`/api/take/${quizId}/start`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ takerName, takerEmail }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStartError(data.error || 'Could not start the exam.');
        return;
      }
      setAttemptId(data.attemptId);
      setState('in_progress');
    } catch (err) {
      setStartError(err.message);
    } finally {
      setStarting(false);
    }
  }

  async function handleSubmit() {
    setSubmitting(true);
    try {
      const answerList = Object.entries(answers).map(([questionId, selectedLabel]) => ({
        questionId,
        selectedLabel,
      }));
      const res = await fetch(`/api/take/${quizId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attemptId, answers: answerList }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit the exam.');
      }
      setState('result');
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (state === 'loading') return <LoadingScreen />;
  if (state === 'not_available') return <NotAvailableScreen />;
  if (state === 'pre_start')
    return (
      <PreStartScreen quiz={quiz} onStart={handleStart} starting={starting} startError={startError} />
    );
  if (state === 'in_progress')
    return (
      <ExamScreen
        quiz={quiz}
        answers={answers}
        setAnswers={setAnswers}
        onSubmit={handleSubmit}
        submitting={submitting}
      />
    );
  if (state === 'result') return <ResultScreen />;

  return null;
}
