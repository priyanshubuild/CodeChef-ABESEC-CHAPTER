import { Link } from 'react-router-dom';
import { createElement } from 'react';
import { IconBrandDiscord, IconBrandInstagram, IconBrandLinkedin } from '@tabler/icons-react';

const social = [
  ['Instagram', 'https://www.instagram.com/abesec.codechef/', IconBrandInstagram],
  ['LinkedIn', 'https://www.linkedin.com/company/abesec-codechef/posts/?feedView=all', IconBrandLinkedin],
  ['Discord', 'https://discord.gg/6XG6jajX', IconBrandDiscord],
];

export default function Footer() {
  return <footer className="site-footer">
    <div className="footer-inner">
      <div className="footer-main">
        <div className="footer-about">
          <Link to="/" className="footer-brand" aria-label="CodeChef ABESEC home">
            <span>CodeChef <em>ABESEC</em></span>
            <small>THE CHAPTER</small>
          </Link>
          <p>Where code meets community. We build, solve, and grow together at ABES Engineering College.</p>
          <Link to="/events" className="footer-cta">Explore events <span aria-hidden="true">↗</span></Link>
        </div>
        <nav className="footer-links" aria-label="Footer navigation">
          <h2>Explore</h2>
          <Link to="/">Home</Link>
          <Link to="/events">Events</Link>
          <Link to="/team">Team</Link>
          <Link to="/achievements">Achievements</Link>
          <Link to="/contact">Contact</Link>
        </nav>
        <div className="footer-connect">
          <h2>Stay connected</h2>
          <a className="footer-email" href="mailto:abesec.codechef@gmail.com">abesec.codechef@gmail.com <span aria-hidden="true">↗</span></a>
          <div className="footer-social" aria-label="Social media">{social.map(([name, href, icon]) => <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={name}>{createElement(icon, { size: 20, stroke: 1.8, 'aria-hidden': true })}</a>)}</div>
          <span className="footer-signoff">Code · Collab · Conquer</span>
        </div>
      </div>
      <div className="footer-bottom"><span>© {new Date().getFullYear()} CodeChef ABESEC. All rights reserved.</span><span>Made with <span className="footer-heart" aria-label="love">♥</span> by Bawarchi</span></div>
    </div>
  </footer>;
}
