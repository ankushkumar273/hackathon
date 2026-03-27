const nodemailer = require('nodemailer');

// ── Transporter (Gmail + App Password) ───────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ── Status metadata ───────────────────────────────────────────────
const STATUS_META = {
  'Pending': {
    color:  '#f59e0b',
    icon:   '⏳',
    line:   'Your complaint has been received and is awaiting review.',
  },
  'In Progress': {
    color:  '#6366f1',
    icon:   '🔧',
    line:   'Our team is actively working on resolving your complaint.',
  },
  'Resolved': {
    color:  '#16a34a',
    icon:   '✅',
    line:   'Great news — your complaint has been resolved. Thank you for helping improve our city.',
  },
};

// ── HTML email template ───────────────────────────────────────────
function buildEmailHtml({ userName, complaintTitle, complaintId, status, adminNote, department }) {
  const meta = STATUS_META[status] || { color: '#64748b', icon: '📋', line: `Status updated to ${status}.` };

  const noteSection = adminNote
    ? `<tr>
        <td style="padding:0 32px 20px;">
          <div style="background:#f8fafc;border-left:4px solid #2563eb;border-radius:4px;padding:14px 16px;">
            <p style="margin:0 0 4px;font-size:12px;font-weight:600;color:#64748b;text-transform:uppercase;letter-spacing:.05em;">Admin Note</p>
            <p style="margin:0;font-size:14px;color:#1e293b;">${adminNote}</p>
          </div>
        </td>
      </tr>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:40px 16px;">
    <tr><td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,.08);">

        <!-- Header -->
        <tr>
          <td style="background:linear-gradient(135deg,#1e3a8a,#2563eb);padding:32px;text-align:center;">
            <p style="margin:0;font-size:36px;">🏛️</p>
            <h1 style="margin:8px 0 4px;color:#fff;font-size:22px;font-weight:700;">CivicVoice</h1>
            <p style="margin:0;color:#bfdbfe;font-size:13px;">Complaint Status Update</p>
          </td>
        </tr>

        <!-- Status badge -->
        <tr>
          <td style="padding:28px 32px 8px;text-align:center;">
            <span style="display:inline-block;background:${meta.color}1a;color:${meta.color};border:1px solid ${meta.color}40;border-radius:999px;padding:6px 20px;font-size:13px;font-weight:700;letter-spacing:.04em;">
              ${meta.icon}&nbsp; ${status}
            </span>
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:16px 32px 24px;">
            <p style="margin:0 0 16px;font-size:15px;color:#1e293b;">Hi <strong>${userName}</strong>,</p>
            <p style="margin:0 0 16px;font-size:14px;color:#475569;line-height:1.6;">${meta.line}</p>

            <!-- Complaint details box -->
            <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;margin-bottom:20px;">
              <tr>
                <td style="padding:16px 20px;">
                  <p style="margin:0 0 4px;font-size:11px;font-weight:600;color:#94a3b8;text-transform:uppercase;letter-spacing:.06em;">Complaint</p>
                  <p style="margin:0 0 12px;font-size:15px;font-weight:600;color:#1e293b;">${complaintTitle}</p>
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td style="font-size:12px;color:#64748b;">Reference ID</td>
                      <td style="font-size:12px;color:#1e293b;font-weight:600;text-align:right;">#${complaintId}</td>
                    </tr>
                    <tr><td colspan="2" style="padding:4px 0;border-bottom:1px solid #e2e8f0;"></td></tr>
                    <tr>
                      <td style="font-size:12px;color:#64748b;padding-top:8px;">Department</td>
                      <td style="font-size:12px;color:#1e293b;font-weight:600;text-align:right;padding-top:8px;">${department || 'General'}</td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Admin note (conditional) -->
        ${noteSection}

        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:20px 32px;text-align:center;">
            <p style="margin:0;font-size:12px;color:#94a3b8;">This is an automated message from CivicVoice. Please do not reply.</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

// ── Plain-text fallback ───────────────────────────────────────────
function buildEmailText({ userName, complaintTitle, complaintId, status, adminNote, department }) {
  const meta = STATUS_META[status] || { line: `Status updated to ${status}.` };
  let text = `Hi ${userName},\n\n${meta.line}\n\nComplaint: ${complaintTitle}\nReference ID: #${complaintId}\nDepartment: ${department || 'General'}\nStatus: ${status}\n`;
  if (adminNote) text += `\nAdmin Note:\n${adminNote}\n`;
  text += '\n— CivicVoice Team';
  return text;
}

// ── Subject line ──────────────────────────────────────────────────
function buildSubject(status, complaintTitle) {
  const prefix = {
    'Pending':     '⏳ Received',
    'In Progress': '🔧 In Progress',
    'Resolved':    '✅ Resolved',
  }[status] || '📋 Updated';
  return `[CivicVoice] ${prefix}: ${complaintTitle}`;
}

// ── Public API ────────────────────────────────────────────────────
/**
 * Send a status-change notification email.
 * Fails silently (logs error) so it never breaks the HTTP response.
 *
 * @param {object} opts
 * @param {string} opts.toEmail
 * @param {string} opts.userName
 * @param {string} opts.complaintTitle
 * @param {string} opts.complaintId
 * @param {string} opts.status
 * @param {string} [opts.adminNote]
 * @param {string} [opts.department]
 */
async function sendStatusEmail(opts) {
  try {
    await transporter.sendMail({
      from:    process.env.EMAIL_FROM || process.env.GMAIL_USER,
      to:      opts.toEmail,
      subject: buildSubject(opts.status, opts.complaintTitle),
      text:    buildEmailText(opts),
      html:    buildEmailHtml(opts),
    });
    console.log(`📧 Status email sent to ${opts.toEmail} [${opts.status}]`);
  } catch (err) {
    // Non-fatal — log and continue
    console.error('Email send failed:', err.message);
  }
}

module.exports = { sendStatusEmail };
