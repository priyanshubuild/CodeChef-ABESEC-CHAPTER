import { Link } from 'react-router-dom';
import SequenceHero from '../components/SequenceHero';
import EventShowcase from '../components/EventShowcase';
import useLenis from '../hooks/useLenis';
import { events, team } from '../data/chapter';
import '../styles/ChapterPaths.css';

export default function HomePage() {
  useLenis();
  return <main className="home-page">
    <SequenceHero />
    <section id="chapter" className="site-section chapter-introduction">
      <div><h2>A chapter built<br />around <em>code.</em></h2></div>
      <div className="chapter-intro-side"><p>At ABES Engineering College in Ghaziabad, CodeChef ABESEC brings students together through programming challenges, technical events, and shared problem solving.</p><Link className="text-link" to="/team">Meet the team ↗</Link></div>
    </section>
    <section className="site-section home-events">
      <div className="section-heading"><div><h2>From the <em>archive.</em></h2></div><Link to="/events" className="text-link">All events ↗</Link></div>
      <EventShowcase events={events.slice(0,3)} featured />
    </section>
    <section className="site-section chapter-paths" aria-labelledby="chapter-paths-title">
      <div className="chapter-paths-heading">
        <span className="eyebrow">Find your starting point</span>
        <h2 id="chapter-paths-title">Show up. <em>Build something.</em></h2>
        <p>Start with a single problem, a campus event, or an idea you want to try with the chapter.</p>
      </div>
      <ul className="chapter-paths-grid">
        <li>
          <span className="chapter-path-mark" aria-hidden="true">{'>_'}</span>
          <h3>Practice</h3>
          <p>Pick a problem and get comfortable turning an idea into code.</p>
          <a className="text-link" href="https://www.codechef.com/practice">Practice on CodeChef <span aria-hidden="true">↗</span></a>
        </li>
        <li>
          <span className="chapter-path-mark" aria-hidden="true">{'{ }'}</span>
          <h3>Compete</h3>
          <p>See the contests, debugging rounds, and workshops the chapter has run.</p>
          <Link className="text-link" to="/events">Explore campus events <span aria-hidden="true">↗</span></Link>
        </li>
        <li>
          <span className="chapter-path-mark" aria-hidden="true">{'</>'}</span>
          <h3>Collaborate</h3>
          <p>Have a workshop or project idea? Start a conversation with the chapter.</p>
          <Link className="text-link" to="/contact">Get in touch <span aria-hidden="true">↗</span></Link>
        </li>
      </ul>
    </section>
    <section className="site-section people-preview" aria-labelledby="people-preview-title"><div className="people-showcase"><div className="people-showcase-copy"><h2 id="people-preview-title">The people<br /><em>behind the chapter.</em></h2><p>Meet the students who organize the events, solve problems together, and keep CodeChef ABESEC moving.</p><Link className="text-link" to="/team">Explore the team & alumni ↗</Link></div><div className="people-showcase-images">{team.slice(0,4).map(([name,role,photo,url]) => <a href={url} target="_blank" rel="noreferrer" className="home-profile" key={name} aria-label={`View ${name} on LinkedIn`}><img src={`/${photo}`} alt="" loading="lazy" /><span className="home-profile-info"><span><small>{role}</small><strong>{name}</strong></span><span className="home-profile-arrow" aria-hidden="true">↗</span></span></a>)}</div></div></section>
  </main>;
}
