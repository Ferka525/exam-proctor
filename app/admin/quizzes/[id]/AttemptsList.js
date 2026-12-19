'use client';

import { useState, useEffect } from 'react';

const statusStyle = {
  in_progress: { color: 'var(--draft)', background: 'var(--draft-soft)' },
  submitted: { color: 'var(--accent)', background: 'var(--accent-soft)' },
};

function fmtDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function AttemptsList({ quizId }) {
  const [attempts, setAttempts] = useState(null);
  const [error, setError] = useState(null);
  const [releasingId, setReleasingId] = useState(null);
  const [releaseError, setReleaseError] = useState(null);

  async function load() {
    try {
      const res = await fetch(`/api/quizzes/${quizId}/attempts`);
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Failed to load attempts.');
        return;
      }
      setAttempts(data.attempts);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    load();
  }, [quizId]);

  async function handleRelease(attemptId) {
    setReleasingId(attemptId);
    setReleaseError(null);
    try {
      const res = await fetch(`/api/quizzes/${quizId}/attempts/${attemptId}/release`, {
        method: 'POST',
      });
      const data = await res.json();
      if (!res.ok) {
        setReleaseError(data.error || 'Failed to send results.');
        return;
      }
      await load();
    } catch (err) {
      setReleaseError(err.message);
    } finally {
      setReleasingId(null);
    }
  }

  if (error) {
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
        Couldn&apos;t load attempts: {error}
      </div>
    );
  }

  if (attempts === null) {
    return <div style={{ color: 'var(--muted)', fontSize: 14 }}>Loading attempts…</div>;
  }

  if (attempts.length === 0) {
    return (
      <div
        style={{
          border: '1px dashed var(--line-strong)',
          borderRadius: 10,
          padding: '32px 24px',
          textAlign: 'center',
          color: 'var(--ink-soft)',
          fontSize: 14,
        }}
      >
        No one has taken this quiz yet.
      </div>
    );
  }

  return (
    <div>
      {releaseError && (
        <div
          style={{
            background: 'var(--danger-soft)',
            border: '1px solid #e3c3ba',
            borderRadius: 8,
            padding: '12px 16px',
            color: 'var(--danger)',
            fontSize: 13,
            marginBottom: 16,
          }}
        >
          {releaseError}
        </div>
      )}
      <div style={{ border: '1px solid var(--line)', borderRadius: 10, overflow: 'hidden', background: 'var(--card)' }}>
        {attempts.map((a, i) => (
          <div
            key={a.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '16px 20px',
              borderBottom: i < attempts.length - 1 ? '1px solid var(--line)' : 'none',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div style={{ minWidth: 180 }}>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{a.taker_name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>
                {a.taker_email}
              </div>
            </div>

            <div style={{ fontSize: 12, color: 'var(--muted)', minWidth: 140 }}>
              {a.status === 'submitted' ? `Submitted ${fmtDate(a.submitted_at)}` : `Started ${fmtDate(a.started_at)}`}
            </div>

            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                padding: '4px 9px',
                borderRadius: 20,
                ...(statusStyle[a.status] || statusStyle.in_progress),
              }}
            >
              {a.status.replace('_', ' ')}
            </span>

            {a.status === 'submitted' && (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 14, fontWeight: 600, minWidth: 60, textAlign: 'right' }}>
                {a.score} / {a.total_questions}
              </div>
            )}

            <div style={{ minWidth: 150, textAlign: 'right' }}>
              {a.status !== 'submitted' ? (
                <span style={{ fontSize: 12, color: 'var(--muted)' }}>In progress</span>
              ) : a.results_released ? (
                <span style={{ fontSize: 12, color: 'var(--accent)' }}>
                  Sent {fmtDate(a.results_released_at)}
                </span>
              ) : (
                <button
                  onClick={() => handleRelease(a.id)}
                  disabled={releasingId === a.id}
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    border: 'none',
                    borderRadius: 6,
                    padding: '7px 14px',
                    cursor: releasingId === a.id ? 'not-allowed' : 'pointer',
                    background: 'var(--accent)',
                    color: '#fff',
                    opacity: releasingId === a.id ? 0.6 : 1,
                  }}
                >
                  {releasingId === a.id ? 'Sending…' : 'Approve & send'}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
