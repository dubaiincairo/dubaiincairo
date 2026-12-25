// Builds the emails the website sends to the team. No network or Deno code in
// here, so src/test/notificationEmail.test.ts can check it.

export interface Email {
  subject: string;
  replyTo?: string;
  html: string;
  text: string;
}

interface Row {
  label: string;
  value: string;
  href?: string;
}

const MAX_SHORT = 300;
const MAX_LONG = 5000;

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** One line, limited length: for names, subjects and other short fields. */
const short = (value: unknown) =>
  String(value ?? "").replace(/\p{Cc}+/gu, " ").trim().slice(0, MAX_SHORT);

const long = (value: unknown) => {
  const text = String(value ?? "").trim();
  return text.length > MAX_LONG ? `${text.slice(0, MAX_LONG)}… (see /admin for the rest)` : text;
};

const emailAddress = (value: unknown) => {
  const address = short(value);
  return /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(address) ? address : undefined;
};

const webLink = (value: string) => (/^https?:\/\//i.test(value) ? value : undefined);

const rowHtml = ({ label, value, href }: Row) => `
<tr><td style="padding:10px 0;border-bottom:1px solid #21262d">
  <p style="margin:0;font-size:12px;color:#8b949e">${escapeHtml(label)}</p>
  <p style="margin:4px 0 0;font-size:15px;line-height:1.6;color:#e6edf3;white-space:pre-wrap">${
    href ? `<a href="${escapeHtml(href)}" style="color:#e8a830">${escapeHtml(value)}</a>` : escapeHtml(value)
  }</p>
</td></tr>`;

const compose = (title: string, subject: string, email: unknown, rows: Row[], footer: string): Email => {
  const filled = rows.filter((row) => row.value);
  return {
    subject: short(subject),
    replyTo: emailAddress(email),
    html: `<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0d1117;font-family:system-ui,sans-serif">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0d1117;padding:32px 12px">
<tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#161b22;border:1px solid #30363d;border-radius:12px">
<tr><td style="padding:24px 28px;border-bottom:3px solid #e8a830">
  <p style="margin:0;font-size:12px;color:#e8a830">Dubai in Cairo</p>
  <h1 style="margin:6px 0 0;font-size:22px;color:#ffffff">${escapeHtml(title)}</h1>
</td></tr>
<tr><td style="padding:16px 28px 28px">
<table width="100%" cellpadding="0" cellspacing="0">${filled.map(rowHtml).join("")}
</table>
<p style="margin:20px 0 0;font-size:12px;color:#8b949e">${escapeHtml(footer)}</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`,
    text: [title, "", ...filled.map(({ label, value }) => `${label}: ${value}`), "", footer].join("\n"),
  };
};

const emailRow = (value: unknown): Row => {
  const address = emailAddress(value);
  return { label: "Email", value: short(value), href: address && `mailto:${address}` };
};

const linkRow = (label: string, value: unknown): Row => {
  const link = short(value);
  return { label, value: link, href: webLink(link) };
};

/** Returns null for a type the website doesn't use. */
export const buildEmail = (type: unknown, data: Record<string, unknown>): Email | null => {
  if (type === "contact") {
    const company = short(data.company);
    return compose(
      "New contact message",
      `New contact message from ${short(data.name)}${company ? ` (${company})` : ""}`,
      data.email,
      [
        { label: "Name", value: short(data.name) },
        { label: "Company", value: company },
        emailRow(data.email),
        { label: "Phone", value: short(data.phone) },
        { label: "Service", value: short(data.subject) },
        { label: "Message", value: long(data.message) },
      ],
      "Sent from the contact form on dubaiincairo.com. The message is also saved in /admin.",
    );
  }

  if (type === "application") {
    const name = `${short(data.first_name)} ${short(data.last_name)}`.trim();
    const job = short(data.job_title) || "General application";
    const year = short(data.grad_year);
    const degree = short(data.degree);
    return compose(
      "New job application",
      `New job application: ${name} for ${job}`,
      data.email,
      [
        { label: "Position", value: job },
        { label: "Name", value: name },
        emailRow(data.email),
        { label: "Mobile", value: short(data.mobile) },
        { label: "Location", value: [short(data.city), short(data.country)].filter(Boolean).join(", ") },
        { label: "Education", value: degree && year ? `${degree} (${year})` : degree },
        linkRow("LinkedIn", data.linkedin),
      ],
      "Sent from dubaiincairo.com/careers. The CV is in /admin.",
    );
  }

  if (type === "client_ticket") {
    return compose(
      `Support ticket ${short(data.ticket_number)}`,
      `[${short(data.priority)}] ${short(data.system)} ticket ${short(data.ticket_number)}: ${short(data.title)}`,
      data.client_email,
      [
        { label: "Title", value: short(data.title) },
        { label: "Priority", value: short(data.priority) },
        { label: "System", value: short(data.system) },
        { label: "Branch", value: short(data.branch) },
        { label: "Client", value: short(data.client_name) },
        emailRow(data.client_email),
        { label: "WhatsApp", value: short(data.client_phone) },
        linkRow("Page with the issue", data.url),
        { label: "Description", value: long(data.description) },
        { label: "Screenshot", value: short(data.screenshot_url) },
        linkRow("Screen recording", data.screen_recording_url),
      ],
      "Sent from the partner portal. The full ticket is in /admin, under support tickets.",
    );
  }

  return null;
};
