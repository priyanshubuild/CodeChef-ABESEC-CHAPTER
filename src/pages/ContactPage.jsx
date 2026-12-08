import { useState } from 'react';
import { CONTACT_URL } from '../config/api';
export default function ContactPage() {
  const [status,setStatus]=useState(''); const [loading,setLoading]=useState(false);
  async function submit(event) {
    event.preventDefault(); const form=event.currentTarget; const values=Object.fromEntries(new FormData(form));
    setLoading(true); setStatus('');
    try { const response=await fetch(CONTACT_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)}); const data=await response.json(); if (!response.ok || !data.success) throw new Error(data.message || 'Message could not be sent.'); setStatus('Your message was sent. Thank you.'); form.reset(); }
    catch(error) { setStatus(`${error.message} You can email us directly instead.`); }
    finally { setLoading(false); }
  }
  return <main className="site-page"><div className="page-heading"><span className="eyebrow">GET IN TOUCH</span><h1>Let’s <em>talk code.</em></h1><p>Have a question about the chapter or an event? Send us a note.</p></div><div className="contact-layout"><div><span className="eyebrow">DIRECT LINE</span><a className="contact-mail" href="mailto:abesec.codechef@gmail.com">abesec.codechef@gmail.com ↗</a><p>ABES Engineering College, Ghaziabad</p><div className="contact-social"><a href="https://www.instagram.com/abesec.codechef/" target="_blank" rel="noreferrer">Instagram ↗</a><a href="https://www.linkedin.com/company/abesec-codechef/posts/?feedView=all" target="_blank" rel="noreferrer">LinkedIn ↗</a></div></div><form onSubmit={submit} className="contact-form"><label>Name<input name="name" required minLength="2" maxLength="100" /></label><label>Email<input name="email" type="email" required /></label><label>Subject<input name="subject" required minLength="3" maxLength="200" /></label><label>Message<textarea name="message" required minLength="10" maxLength="5000" rows="5" /></label><button className="button-link" disabled={loading}>{loading ? 'Sending…' : 'Send message ↗'}</button><p role="status">{status}</p></form></div></main>;
}
