const nodemailer = require('nodemailer');

function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) {
    throw new Error('Missing GMAIL_USER or GMAIL_APP_PASSWORD environment variables.');
  }
  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

/**
 * Sends a results email to a test-taker after an admin approves release.
 */
// Names and quiz titles are typed by users, so they are escaped before
// going into the HTML email (prevents HTML injection into the message).
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function sendResultsEmail({ to, takerName, quizTitle, score, total }) {
  const transporter = getTransporter();
  const pct = total > 0 ? Math.round((score / total) * 100) : 0;

  const text = `Hi ${takerName},

Your results for "${quizTitle}" are ready.

Score: ${score} / ${total} (${pct}%)

Thanks for taking the exam.`;

  const html = `
    <div style="font-family: Georgia, serif; max-width: 480px; margin: 0 auto;">
      <p>Hi ${escapeHtml(takerName)},</p>
      <p>Your results for <strong>${escapeHtml(quizTitle)}</strong> are ready.</p>
      <div style="background: #f7f5f0; border: 1px solid #e0dbcd; border-radius: 8px; padding: 20px; text-align: center; margin: 20px 0;">
        <div style="font-size: 32px; font-weight: bold; color: #2f5233;">${score} / ${total}</div>
        <div style="color: #57524a; margin-top: 4px;">${pct}% correct</div>
      </div>
      <p style="color: #57524a; font-size: 13px;">Thanks for taking the exam.</p>
    </div>
  `;

  await transporter.sendMail({
    from: `"Roll Book" <${process.env.GMAIL_USER}>`,
    to,
    subject: `Your results: ${quizTitle}`,
    text,
    html,
  });
}

module.exports = { sendResultsEmail };
