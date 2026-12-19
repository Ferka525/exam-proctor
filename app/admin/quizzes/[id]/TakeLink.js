'use client';

import { useState, useEffect } from 'react';

export default function TakeLink({ quizId }) {
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState('');

  useEffect(() => {
    setUrl(`${window.location.origin}/take/${quizId}`);
  }, [quizId]);

  function copy() {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        background: 'var(--accent-soft)',
        border: '1px solid #c7d6c4',
        borderRadius: 8,
        padding: '10px 14px',
        marginBottom: 24,
      }}
    >
      <span style={{ fontSize: 13, color: 'var(--accent)', fontWeight: 600 }}>Take link:</span>
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 13,
          color: 'var(--ink-soft)',
          flex: 1,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {url || '…'}
      </span>
      <button
        onClick={copy}
        disabled={!url}
        style={{
          fontSize: 12,
          fontWeight: 600,
          border: '1px solid var(--line-strong)',
          background: '#fff',
          borderRadius: 6,
          padding: '5px 10px',
          cursor: url ? 'pointer' : 'not-allowed',
          flexShrink: 0,
        }}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}
