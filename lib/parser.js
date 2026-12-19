const fs = require('fs');
const path = require('path');
const mammoth = require('mammoth');
const { PDFParse } = require('pdf-parse');

/**
 * Extract raw text from a .pdf or .docx file.
 * Accepts either a file path (string) or an in-memory { buffer, filename }.
 */
async function extractText(source) {
  let ext, buffer;

  if (typeof source === 'string') {
    ext = path.extname(source).toLowerCase();
    buffer = fs.readFileSync(source);
  } else {
    ext = path.extname(source.filename).toLowerCase();
    buffer = source.buffer;
  }

  if (ext === '.pdf') {
    const parser = new PDFParse({ data: buffer });
    const result = await parser.getText();
    await parser.destroy();
    return result.text;
  }

  if (ext === '.docx') {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  throw new Error(`Unsupported file type: ${ext}. Only .pdf and .docx are supported.`);
}

/**
 * Parse raw text into structured MCQ question objects.
 *
 * Supports two source formats, auto-detected:
 *
 * FORMAT 1 — inline correct-answer marking (preferred, no ambiguity):
 *   Q1. What is the time complexity of binary search?
 *   A) O(n)
 *   B) O(log n) *
 *   C) O(n^2)
 *   D) O(1)
 *
 * FORMAT 2 — separate answer key at the end of the file:
 *   1. What is the time complexity of binary search?
 *   A. O(n)
 *   B. O(log n)
 *   C. O(n^2)
 *   D. O(1)
 *   ...
 *   Answer Key
 *   1. B
 *   ...
 *
 * Both accept "Q1." or "1." for question numbers, and "A)" or "A." for options.
 * Standalone section-header lines (e.g. topic labels sitting alone between
 * blank lines) are stripped automatically.
 *
 * Returns: { questions, errors }
 * questions: [{ number, question, options: [{label, text, isCorrect}], correctIndex }]
 */
function parseQuestions(rawText) {
  let text = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .filter(line => !/^--\s*\d+\s*of\s*\d+\s*--$/.test(line.trim()))
    .join('\n')
    .trim();

  // --- Step 1: split off a trailing answer-key section, if present ---
  const answerKeyHeaderRegex = /\n\s*(answer\s*key|answers?)\b[^\n]*\n/i;
  const headerMatch = text.match(answerKeyHeaderRegex);

  let bodyText = text;
  let answerKey = {};

  if (headerMatch) {
    bodyText = text.slice(0, headerMatch.index);
    const keyText = text.slice(headerMatch.index + headerMatch[0].length);
    const keyLineRegex = /\(?(\d+)\)?[.):]\s*([A-Za-z])\b/g;
    let m;
    while ((m = keyLineRegex.exec(keyText)) !== null) {
      answerKey[parseInt(m[1], 10)] = m[2].toUpperCase();
    }
  }

  // --- Step 2: strip standalone section-header lines from the body ---
  const bodyLines = bodyText.split('\n');
  const cleanedLines = [];
  for (let i = 0; i < bodyLines.length; i++) {
    const stripped = bodyLines[i].trim();
    const isQuestionStart = /^Q?\d+\.\s/.test(stripped);
    const isOption = /^[A-Za-z][).]\s/.test(stripped);
    const endsWithPunct = stripped ? /[?.,:]$/.test(stripped) : true;
    const prevBlank = i === 0 || bodyLines[i - 1].trim() === '';
    const nextBlank = i === bodyLines.length - 1 || bodyLines[i + 1].trim() === '';
    const isHeader = stripped && !isQuestionStart && !isOption && !endsWithPunct && prevBlank && nextBlank;
    if (!isHeader) cleanedLines.push(bodyLines[i]);
  }
  const cleanedBody = cleanedLines.join('\n').trim();

  // --- Step 3: split into per-question blocks (accepts "Q1." or "1.") ---
  const blocks = cleanedBody.split(/\n(?=Q?\d+\.\s)/);

  const questions = [];
  const errors = [];

  for (const block of blocks) {
    const trimmedBlock = block.trim();
    if (!trimmedBlock) continue;

    const lines = trimmedBlock.split('\n').map(l => l.trim()).filter(Boolean);

    const qMatch = lines[0].match(/^Q?(\d+)\.\s*(.+)$/);
    if (!qMatch) {
      errors.push({ block: trimmedBlock.slice(0, 60), reason: 'Could not find question number/text on first line' });
      continue;
    }

    const number = parseInt(qMatch[1], 10);
    const questionText = qMatch[2].trim();

    const options = [];
    for (let i = 1; i < lines.length; i++) {
      const optMatch = lines[i].match(/^([A-Za-z])[).]\s*(.+?)\s*(\*)?$/);
      if (!optMatch) {
        errors.push({ block: `Q${number}`, reason: `Could not parse option line: "${lines[i]}"` });
        continue;
      }
      const [, label, optText, star] = optMatch;
      options.push({
        label: label.toUpperCase(),
        text: optText.trim(),
        isCorrect: Boolean(star),
      });
    }

    let correctOptions = options.filter(o => o.isCorrect);
    const keyLetter = answerKey[number];

    if (correctOptions.length === 0 && keyLetter) {
      const matchByKey = options.find(o => o.label === keyLetter);
      if (matchByKey) {
        matchByKey.isCorrect = true;
        correctOptions = [matchByKey];
      } else {
        errors.push({ block: `Q${number}`, reason: `Answer key says "${keyLetter}" but no option ${keyLetter} exists` });
      }
    } else if (correctOptions.length === 1 && keyLetter && correctOptions[0].label !== keyLetter) {
      errors.push({ block: `Q${number}`, reason: `Inline marking says "${correctOptions[0].label}" but answer key says "${keyLetter}" — mismatch` });
    }

    if (correctOptions.length === 0) {
      errors.push({ block: `Q${number}`, reason: 'No option marked as correct (missing * and no matching answer key entry)' });
    } else if (correctOptions.length > 1) {
      errors.push({ block: `Q${number}`, reason: `Multiple options marked correct: ${correctOptions.map(o => o.label).join(', ')}` });
    }

    if (options.length < 2) {
      errors.push({ block: `Q${number}`, reason: `Only ${options.length} option(s) found — needs at least 2` });
    }

    questions.push({
      number,
      question: questionText,
      options,
      correctIndex: correctOptions.length === 1 ? options.indexOf(correctOptions[0]) : null,
    });
  }

  // Flag duplicate question numbers — the DB has a uniqueness constraint on
  // (quiz_id, number), so this must be caught here, not surfaced as a
  // confusing database error at save time.
  const numberCounts = {};
  for (const q of questions) {
    numberCounts[q.number] = (numberCounts[q.number] || 0) + 1;
  }
  for (const [number, count] of Object.entries(numberCounts)) {
    if (count > 1) {
      errors.push({
        block: `Q${number}`,
        reason: `Question number ${number} appears ${count} times — question numbers must be unique`,
      });
    }
  }

  return { questions, errors };
}

/**
 * Full pipeline: file path or { buffer, filename } -> structured questions.
 */
async function parseQuizFile(source) {
  const rawText = await extractText(source);
  const { questions, errors } = parseQuestions(rawText);
  return { questions, errors, rawText };
}

module.exports = { extractText, parseQuestions, parseQuizFile };
