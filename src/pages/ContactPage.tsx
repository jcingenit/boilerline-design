import React, { useState } from "react";
import { PageHead } from "../components/PageHead";
import { parseCTA } from "../utils/parseMarkdown";
import { ctaContent } from "../content/data/cta";

const EMAIL = "info@boilerbuild.org";

const interests = [
  "A home design or community",
  "Touring a project",
  "Sponsorship or partnership",
  "Joining the team",
  "Something else",
];

const faqs = [
  {
    q: "How can I learn more about a home design?",
    a: "Each home page includes floor plans, specifications, and a downloadable project packet. Send us a message with any questions and we'll point you to the right details.",
  },
  {
    q: "Can I visit your projects?",
    a: "We organize occasional tours and open houses. Contact us to schedule a visit or join our mailing list for announcements.",
  },
  {
    q: "How can I join the team?",
    a: "We recruit new members at the beginning of each semester. Fill out the contact form and we'll reach out with more information.",
  },
  {
    q: "Do you accept sponsors?",
    a: "Yes! We're always looking for industry partners and sponsors. Reach out to discuss sponsorship opportunities.",
  },
];

export function ContactPage() {
  const cta = parseCTA(ctaContent);
  const [sent, setSent] = useState(false);

  // There is no form backend, so submitting opens the visitor's email app
  // with the message already written.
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

    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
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
                {sent
                  ? "Your email app should now be open with your message ready to send. If nothing opened, write to us directly at " +
                    EMAIL +
                    "."
                  : "Sending opens your email app with this message ready to go."}
              </p>
            </form>
          </div>

          <div>
            <h2 style={{ marginBottom: "2rem" }}>Contact details</h2>
            <dl className="contact-details">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href="mailto:info@boilerbuild.org">info@boilerbuild.org</a>
                  <br />
                  <a href="mailto:team@boilerbuild.org">team@boilerbuild.org</a>
                </dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>
                  Purdue University
                  <br />
                  West Lafayette, IN 47907
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href="tel:+17654944600">(765) 494-4600</a>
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
