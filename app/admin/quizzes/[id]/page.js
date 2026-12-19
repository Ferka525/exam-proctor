import { loadQuiz } from '@/lib/quizzes';
import QuizActions from './QuizActions';
import TakeLink from './TakeLink';
import AttemptsList from './AttemptsList';

const statusStyle = {
  draft: { color: 'var(--draft)', background: 'var(--draft-soft)' },
  published: { color: 'var(--accent)', background: 'var(--accent-soft)' },
  archived: { color: 'var(--muted)', background: '#eeece5' },
};

export default async function QuizViewPage({ params }) {
  const { id } = await params;
  let quiz = null;
  let loadError = null;
  try {
    quiz = await loadQuiz(id);
  } catch (err) {
    loadError = err.message;
  }

  if (loadError) {
    return (
      <div
        style={{
          background: 'var(--danger-soft)',
          border: '1px solid #e3c3ba',
          borderRadius: 8,
          padding: '14px 18px',
          color: 'var(--danger)',
          fontSize: 14,
        }}
      >
        Couldn&apos;t load this quiz: {loadError}
      </div>
    );
  }

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 28,
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <h1
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 30,
                margin: 0,
                letterSpacing: '-0.01em',
              }}
            >
              {quiz.title}
            </h1>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                padding: '4px 9px',
                borderRadius: 20,
                ...(statusStyle[quiz.status] || statusStyle.draft),
              }}
            >
              {quiz.status}
            </span>
          </div>
          <div style={{ fontSize: 13, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
            {quiz.questions.length} questions
            {quiz.source_filename ? ` · from ${quiz.source_filename}` : ''}
          </div>
        </div>
        <QuizActions quizId={quiz.id} status={quiz.status} />
      </div>

      {quiz.status === 'published' && <TakeLink quizId={quiz.id} />}

      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 20,
          margin: '0 0 14px',
        }}
      >
        Attempts
      </h2>
      <div style={{ marginBottom: 44 }}>
        <AttemptsList quizId={quiz.id} />
      </div>

      <h2
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 20,
          margin: '0 0 14px',
        }}
      >
        Questions
      </h2>
      <div>
        {quiz.questions.map(q => (
          <div
            key={q.number}
            style={{
              display: 'flex',
              gap: 20,
              padding: '20px 0',
              borderBottom: '1px solid var(--line)',
            }}
          >
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                color: 'var(--muted)',
                minWidth: 34,
                paddingTop: 2,
              }}
            >
              {String(q.number).padStart(2, '0')}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 16, lineHeight: 1.5, marginBottom: 12 }}>{q.question}</div>
              <div style={{ display: 'grid', gap: 6 }}>
                {q.options.map(opt => (
                  <div
                    key={opt.label}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      fontSize: 14,
                      color: opt.isCorrect ? 'var(--accent)' : 'var(--ink-soft)',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: 11,
                        width: 20,
                        height: 20,
                        borderRadius: '50%',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: `1px solid ${opt.isCorrect ? 'var(--accent)' : 'var(--line-strong)'}`,
                        color: opt.isCorrect ? 'var(--accent)' : 'var(--muted)',
                        fontWeight: 600,
                      }}
                    >
                      {opt.label}
                    </span>
                    <span>{opt.text}</span>
                    {opt.isCorrect && (
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.03em' }}>
                        CORRECT
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
