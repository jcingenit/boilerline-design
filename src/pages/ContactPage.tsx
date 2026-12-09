import React, { useState } from "react";
import { PageHead } from "../components/PageHead";
import { useContent } from "../content/ContentContext";

const interests = [
  "A home design or community",
  "Touring a project",
  "Sponsorship or partnership",
  "Joining the team",
  "Something else",
];

export function ContactPage() {
  const { cta, site, faqs } = useContent().content;
  const EMAIL = site.email;
  const [draft, setDraft] = useState<{ subject: string; body: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // There is no form backend, so submitting opens the visitor's email app with the
  // message written. Webmail and copy options are offered in case no app opens.
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = String(data.get("subject") || "").trim() || `Inquiry: ${data.get("interest")}`;
    const body = [
      String(data.get("message") || "").trim(),
      "",
      `Name: ${data.get("name") || "—"}`,
      `Email: ${data.get("email")}`,
      `Interested in: ${data.get("interest")}`,
    ].join("\n");

    setDraft({ subject, body });
    setCopied(false);
    window.location.href = mailtoLink(subject, body);
  }

  const q = (v: string) => encodeURIComponent(v);
  const mailtoLink = (subject: string, body: string) => `mailto:${EMAIL}?subject=${q(subject)}&body=${q(body)}`;
  const gmailLink = (d: { subject: string; body: string }) =>
    `https://mail.google.com/mail/?view=cm&fs=1&to=${q(EMAIL)}&su=${q(d.subject)}&body=${q(d.body)}`;
  const outlookLink = (d: { subject: string; body: string }) =>
    `https://outlook.office.com/mail/deeplink/compose?to=${q(EMAIL)}&subject=${q(d.subject)}&body=${q(d.body)}`;

  async function copyMessage() {
    if (!draft) return;
    const text = `To: ${EMAIL}\nSubject: ${draft.subject}\n\n${draft.body}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <>
      <PageHead eyebrow="Contact" title="Get in touch" intro={cta.description} />

      <section className="section">
        <div className="container contact-grid">
          <div>
            <h2 style={{ marginBottom: "2rem" }}>Send us a message</h2>
            <form className="form" onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="contact-name">Name</label>
                <input id="contact-name" name="name" type="text" autoComplete="name" />
              </div>
              <div className="field">
                <label htmlFor="contact-email">Email</label>
                <input id="contact-email" name="email" type="email" autoComplete="email" required />
              </div>
              <div className="field">
                <label htmlFor="contact-interest">I'm interested in</label>
                <select id="contact-interest" name="interest" defaultValue={interests[0]}>
                  {interests.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="contact-subject">
                  Subject <span className="optional">(optional)</span>
                </label>
                <input id="contact-subject" name="subject" type="text" />
              </div>
              <div className="field">
                <label htmlFor="contact-message">Message</label>
                <textarea id="contact-message" name="message" required />
              </div>
              <div>
                <button type="submit" className="btn">
                  Send Message
                </button>
              </div>
              <p className="form__note" role="status">
                {draft
                  ? `Your email app should now be open with your message ready to send. Nothing opened? Use one of the options below, or write to ${EMAIL}.`
                  : "Sending opens your email app with this message ready to go."}
              </p>
              {draft && (
                <div className="form__alt">
                  <a className="btn btn--secondary" href={mailtoLink(draft.subject, draft.body)}>
                    Open email app
                  </a>
                  <a className="btn btn--secondary" href={gmailLink(draft)} target="_blank" rel="noopener noreferrer">
                    Gmail
                  </a>
                  <a className="btn btn--secondary" href={outlookLink(draft)} target="_blank" rel="noopener noreferrer">
                    Outlook
                  </a>
                  <button type="button" className="btn btn--secondary" onClick={copyMessage}>
                    {copied ? "Copied" : "Copy message"}
                  </button>
                </div>
              )}
            </form>
          </div>

          <div>
            <h2 style={{ marginBottom: "2rem" }}>Contact details</h2>
            <dl className="contact-details">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${site.email}`}>{site.email}</a>
                  {site.teamEmail && (
                    <>
                      <br />
                      <a href={`mailto:${site.teamEmail}`}>{site.teamEmail}</a>
                    </>
                  )}
                </dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>
                  {site.addressLines.map((line, i) => (
                    <React.Fragment key={i}>
                      {i > 0 && <br />}
                      {line}
                    </React.Fragment>
                  ))}
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a>
                </dd>
              </div>
            </dl>

            <h2 style={{ marginBottom: "1.25rem", fontSize: "1.5rem" }}>Frequently asked questions</h2>
            <div className="faq">
              {faqs.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
