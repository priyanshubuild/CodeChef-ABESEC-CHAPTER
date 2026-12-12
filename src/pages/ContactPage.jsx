import { useState } from 'react';
import { CONTACT_URL } from '../config/api';
import useLenis from '../hooks/useLenis';

export default function ContactPage() {
  useLenis();
  const [status, setStatus] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    setLoading(true);
    setStatus({ type: '', text: '' });

    try {
      const response = await fetch(CONTACT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const isJson = response.headers.get('content-type')?.includes('application/json');
      const data = isJson ? await response.json() : null;
      if (!response.ok || !data?.success) {
        throw new Error(data?.message || 'Contact service is currently unavailable.');
      }
      setStatus({ type: 'success', text: 'Your message was sent. Thank you!' });
      form.reset();
    } catch (error) {
      setStatus({ type: 'error', text: `${error.message} You can email us directly instead.` });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="site-page showcase-page contact-page">
      <section className="contact-shell" aria-labelledby="contact-title">
        <div className="contact-opening">
          <span className="eyebrow">GET IN TOUCH</span>
          <h1 id="contact-title">
            Let’s <em>talk code.</em>
          </h1>
          <p>
            Have a question about an event, sponsorship, or joining the chapter? Drop us a note and the team will get back to you.
          </p>
        </div>

        <div className="contact-layout">
          <div className="contact-info">
            <span className="eyebrow">DIRECT LINE</span>
            <a className="contact-mail" href="mailto:abesec.codechef@gmail.com">
              abesec.codechef@gmail.com <span aria-hidden="true">↗</span>
            </a>

            <div className="contact-meta-block">
              <span className="eyebrow">CAMPUS</span>
              <p>ABES Engineering College, Ghaziabad, Uttar Pradesh</p>
            </div>

            <div className="contact-meta-block">
              <span className="eyebrow">COMMUNITY</span>
              <div className="contact-social">
                <a href="https://www.instagram.com/abesec.codechef/" target="_blank" rel="noreferrer">
                  Instagram <span aria-hidden="true">↗</span>
                </a>
                <a href="https://www.linkedin.com/company/abesec-codechef/posts/?feedView=all" target="_blank" rel="noreferrer">
                  LinkedIn <span aria-hidden="true">↗</span>
                </a>
                <a href="https://discord.gg/6XG6jajX" target="_blank" rel="noreferrer">
                  Discord <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          </div>

          <form onSubmit={submit} className="contact-form">
            <div className="contact-form-row">
              <label>
                <span>Name</span>
                <input name="name" required minLength="2" maxLength="100" placeholder="Your name" />
              </label>
              <label>
                <span>Email</span>
                <input name="email" type="email" required placeholder="you@example.com" />
              </label>
            </div>
            <label>
              <span>Subject</span>
              <input name="subject" required minLength="3" maxLength="200" placeholder="Event query, collaboration, or feedback" />
            </label>
            <label>
              <span>Message</span>
              <textarea name="message" required minLength="10" maxLength="5000" rows="4" placeholder="Write your message here…" />
            </label>
            <div className="contact-form-actions">
              <button className="button-link" disabled={loading}>
                {loading ? 'Sending…' : 'Send message ↗'}
              </button>
              {status.text && (
                <p className={`contact-status ${status.type ? `is-${status.type}` : ''}`} role="status">
                  {status.text}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
