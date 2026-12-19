'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';

const styles = {
  h1: {
    fontFamily: 'var(--font-display)',
    fontSize: 32,
    margin: '0 0 6px',
    letterSpacing: '-0.01em',
  },
  sub: {
    color: 'var(--ink-soft)',
    fontSize: 15,
    margin: '0 0 32px',
    maxWidth: 560,
    lineHeight: 1.5,
  },
  dropzone: {
    border: '1.5px dashed var(--line-strong)',
    borderRadius: 10,
    padding: '40px 24px',
    textAlign: 'center',
    background: 'var(--card)',
    cursor: 'pointer',
  },
  fileLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: 13,
    color: 'var(--muted)',
  },
  primaryBtn: {
    background: 'var(--accent)',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '10px 20px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  disabledBtn: {
    background: '#c9c4b6',
    color: '#fff',
    border: 'none',
    borderRadius: 6,
    padding: '10px 20px',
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
  titleInput: {
    fontFamily: 'var(--font-body)',
    fontSize: 15,
    padding: '9px 12px',
    borderRadius: 6,
    border: '1px solid var(--line-strong)',
    width: '100%',
    maxWidth: 420,
  },
};

function StatusBanner({ errorCount, questionCount }) {
  if (errorCount > 0) {
    return (
      <div
        style={{
          background: 'var(--danger-soft)',
          border: '1px solid #e3c3ba',
          borderRadius: 8,
          padding: '14px 18px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <span style={{ fontSize: 18 }}>&#9873;</span>
        <div>
          <div style={{ fontWeight: 600, fontSize: 14, color: 'var(--danger)' }}>
            {errorCount} issue{errorCount === 1 ? '' : 's'} need attention before this can be saved
          </div>
          <div style={{ fontSize: 13, color: 'var(--ink-soft)', marginTop: 2 }}>
            Fix the source file and re-upload, or review the flags below each question.
          </div>
        </div>
      </div>
    );
  }
  return (
    <div
      style={{
        background: 'var(--accent-soft)',
        border: '1px solid #c7d6c4',
        borderRadius: 8,
        padding: '14px 18px',
        marginBottom: 24,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}
    >
      <span style={{ fontSize: 16, color: 'var(--accent)' }}>&#10003;</span>
      <div style={{ fontSize: 14, color: 'var(--accent)', fontWeight: 600 }}>
        All {questionCount} question{questionCount === 1 ? '' : 's'} parsed cleanly — ready to save.
      </div>
    </div>
  );
}

function QuestionCard({ question, errors }) {
  const questionErrors = errors.filter(e => e.block === `Q${question.number}`);
  return (
    <div
      style={{
        display: 'flex',
        gap: 20,
        padding: '22px 0',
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
        {String(question.number).padStart(2, '0')}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 16, lineHeight: 1.5, marginBottom: 12 }}>
          {question.question}
        </div>
        <div style={{ display: 'grid', gap: 6 }}>
          {question.options.map(opt => (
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
        {questionErrors.length > 0 && (
          <div style={{ marginTop: 12, display: 'grid', gap: 4 }}>
            {questionErrors.map((e, i) => (
              <div
                key={i}
                style={{
                  fontSize: 13,
                  color: 'var(--danger)',
                  display: 'flex',
                  gap: 6,
                }}
              >
                <span>&#9873;</span>
                <span>{e.reason}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminUploadPage() {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null); // { questions, errors, sourceFilename }
  const [parseError, setParseError] = useState(null);
  const [savedQuizId, setSavedQuizId] = useState(null);
  const fileInputRef = useRef(null);

  function handleFileChange(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setResult(null);
    setParseError(null);
    setSavedQuizId(null);
    const nameWithoutExt = f.name.replace(/\.(pdf|docx)$/i, '');
    setTitle(nameWithoutExt);
  }

  async function handleParse() {
    if (!file) return;
    setParsing(true);
    setParseError(null);
    setResult(null);
    setSavedQuizId(null);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/quizzes/parse', { method: 'POST', body: formData });
      const data = await res.json();
      if (!res.ok) {
        setParseError(data.error || 'Failed to parse file.');
        return;
      }
      setResult(data);
    } catch (err) {
      setParseError(err.message);
    } finally {
      setParsing(false);
    }
  }

  async function handleSave() {
    if (!result || result.errors.length > 0) return;
    setSaving(true);
    try {
      const res = await fetch('/api/quizzes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          sourceFilename: result.sourceFilename,
          questions: result.questions,
          errors: result.errors,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setParseError(data.error || 'Failed to save quiz.');
        return;
      }
      setSavedQuizId(data.quizId);
    } catch (err) {
      setParseError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setFile(null);
    setResult(null);
    setParseError(null);
    setSavedQuizId(null);
    setTitle('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  return (
    <div>
      <h1 style={styles.h1}>Upload a quiz</h1>
      <p style={styles.sub}>
        Drop in a .pdf or .docx question file. Every question gets reviewed here before it&apos;s
        saved — nothing goes live until you confirm it.
      </p>

      {savedQuizId ? (
        <div
          style={{
            background: 'var(--card)',
            border: '1px solid var(--line)',
            borderRadius: 10,
            padding: 28,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 24, marginBottom: 8 }}>&#10003;</div>
          <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>Quiz saved</div>
          <div style={{ fontSize: 14, color: 'var(--ink-soft)', marginBottom: 20 }}>
            &quot;{title}&quot; is saved as a draft with {result.questions.length} questions.
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <Link href={`/admin/quizzes/${savedQuizId}`} style={{ textDecoration: 'none' }}>
              <span style={styles.primaryBtn}>View quiz</span>
            </Link>
            <button style={styles.secondaryBtn} onClick={reset}>
              Upload another
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            style={styles.dropzone}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileChange}
              style={{ display: 'none' }}
            />
            {file ? (
              <div style={styles.fileLabel}>{file.name}</div>
            ) : (
              <div style={styles.fileLabel}>Click to choose a .pdf or .docx file</div>
            )}
          </div>

          {file && !result && (
            <div style={{ marginTop: 20 }}>
              <button
                style={parsing ? styles.disabledBtn : styles.primaryBtn}
                onClick={handleParse}
                disabled={parsing}
              >
                {parsing ? 'Parsing…' : 'Parse file'}
              </button>
            </div>
          )}

          {parseError && (
            <div
              style={{
                marginTop: 20,
                background: 'var(--danger-soft)',
                border: '1px solid #e3c3ba',
                borderRadius: 8,
                padding: '12px 16px',
                fontSize: 14,
                color: 'var(--danger)',
              }}
            >
              {parseError}
            </div>
          )}

          {result && (
            <div style={{ marginTop: 32 }}>
              <div style={{ marginBottom: 20 }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: 13,
                    color: 'var(--ink-soft)',
                    marginBottom: 6,
                  }}
                >
                  Quiz title
                </label>
                <input
                  style={styles.titleInput}
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g. Pathophysiology Midterm"
                />
              </div>

              <StatusBanner errorCount={result.errors.length} questionCount={result.questions.length} />

              <div>
                {result.questions.map(q => (
                  <QuestionCard key={q.number} question={q} errors={result.errors} />
                ))}
              </div>

              <div style={{ marginTop: 28, display: 'flex', gap: 10 }}>
                <button
                  style={result.errors.length > 0 || saving || !title.trim() ? styles.disabledBtn : styles.primaryBtn}
                  onClick={handleSave}
                  disabled={result.errors.length > 0 || saving || !title.trim()}
                >
                  {saving ? 'Saving…' : 'Save quiz'}
                </button>
                <button style={styles.secondaryBtn} onClick={reset}>
                  Discard
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
