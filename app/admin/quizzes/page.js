import Link from 'next/link';
import { listQuizzes } from '@/lib/quizzes';

const statusStyle = {
  draft: { color: 'var(--draft)', background: 'var(--draft-soft)' },
  published: { color: 'var(--accent)', background: 'var(--accent-soft)' },
  archived: { color: 'var(--muted)', background: '#eeece5' },
};

export default async function QuizzesListPage() {
  let quizzes = [];
  let loadError = null;
  try {
    quizzes = await listQuizzes();
  } catch (err) {
    loadError = err.message;
  }

  return (
    <div>
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 32,
          margin: '0 0 6px',
          letterSpacing: '-0.01em',
        }}
      >
        Quizzes
      </h1>
      <p style={{ color: 'var(--ink-soft)', fontSize: 15, margin: '0 0 32px' }}>
        Every quiz that&apos;s been parsed and saved.
      </p>

      {loadError && (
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
          Couldn&apos;t load quizzes: {loadError}
        </div>
      )}

      {!loadError && quizzes.length === 0 && (
        <div
          style={{
            border: '1px dashed var(--line-strong)',
            borderRadius: 10,
            padding: '40px 24px',
            textAlign: 'center',
            color: 'var(--ink-soft)',
            fontSize: 14,
          }}
        >
          No quizzes yet.{' '}
          <Link href="/admin" style={{ color: 'var(--accent)', fontWeight: 600 }}>
            Upload one
          </Link>{' '}
          to get started.
        </div>
      )}

      {quizzes.length > 0 && (
        <div style={{ border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden', background: 'var(--card)' }}>
          {quizzes.map((q, i) => (
            <Link
              key={q.id}
              href={`/admin/quizzes/${q.id}`}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '18px 22px',
                textDecoration: 'none',
                color: 'inherit',
                borderBottom: i < quizzes.length - 1 ? '1px solid var(--line)' : 'none',
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{q.title}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                  {q.questionCount} question{q.questionCount === 1 ? '' : 's'}
                  {q.sourceFilename ? ` · ${q.sourceFilename}` : ''}
                </div>
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: 700,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  padding: '5px 10px',
                  borderRadius: 20,
                  ...(statusStyle[q.status] || statusStyle.draft),
                }}
              >
                {q.status}
              </span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
