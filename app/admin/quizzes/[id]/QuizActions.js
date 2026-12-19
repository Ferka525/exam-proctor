'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const btn = {
  fontSize: 13,
  fontWeight: 600,
  borderRadius: 6,
  padding: '8px 14px',
  cursor: 'pointer',
  border: '1px solid var(--line-strong)',
  background: 'transparent',
  color: 'var(--ink)',
};

export default function QuizActions({ quizId, status }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function setStatus(newStatus) {
    setBusy(true);
    try {
      const res = await fetch(`/api/quizzes/${quizId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) router.refresh();
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/quizzes/${quizId}`, { method: 'DELETE' });
      if (res.ok) router.push('/admin/quizzes');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
      {status !== 'published' && (
        <button style={btn} disabled={busy} onClick={() => setStatus('published')}>
          Publish
        </button>
      )}
      {status !== 'draft' && (
        <button style={btn} disabled={busy} onClick={() => setStatus('draft')}>
          Move to draft
        </button>
      )}
      {status !== 'archived' && (
        <button style={btn} disabled={busy} onClick={() => setStatus('archived')}>
          Archive
        </button>
      )}
      <button
        style={{
          ...btn,
          color: confirmDelete ? '#fff' : 'var(--danger)',
          background: confirmDelete ? 'var(--danger)' : 'transparent',
          borderColor: 'var(--danger)',
        }}
        disabled={busy}
        onClick={handleDelete}
      >
        {confirmDelete ? 'Click again to confirm delete' : 'Delete'}
      </button>
    </div>
  );
}
