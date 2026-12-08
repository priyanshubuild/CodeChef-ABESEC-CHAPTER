import { Link } from 'react-router-dom';
import SequenceHero from '../components/SequenceHero';
import EventShowcase from '../components/EventShowcase';
import { events, team, achievements } from '../data/chapter';

export default function HomePage() {
  return <main className="home-page">
    <SequenceHero />
    <section id="chapter" className="site-section chapter-introduction">
      <div className="section-index">THE CHAPTER</div>
      <div><span className="eyebrow">Code · Collab · Conquer</span><h2>A chapter built<br />around <em>code.</em></h2></div>
      <div className="chapter-intro-side"><p>At ABES Engineering College in Ghaziabad, CodeChef ABESEC brings students together through programming challenges, technical events, and shared problem solving.</p><Link className="text-link" to="/team">Meet the team ↗</Link></div>
    </section>
    <section className="site-section home-events">
      <div className="section-heading"><div><span className="eyebrow">CHAPTER EVENTS</span><h2>From the <em>archive.</em></h2></div><Link to="/events" className="text-link">All events ↗</Link></div>
      <EventShowcase events={events.slice(0,3)} featured />
    </section>
    <section className="site-section editorial-band"><span className="eyebrow">THE CHAPTER MOTTO</span><p>Coding Together.<br /><em>Growing Together.</em></p><div><Link className="button-link" to="/events">Explore our events ↗</Link><a className="text-link" href="https://www.codechef.com/practice" target="_blank" rel="noreferrer">Practice on CodeChef ↗</a></div></section>
    <section className="site-section people-preview" aria-labelledby="people-preview-title"><div className="people-showcase"><div className="people-showcase-copy"><span className="eyebrow">THE PEOPLE</span><h2 id="people-preview-title">The people<br /><em>behind the chapter.</em></h2><p>Meet the students who organize the events, solve problems together, and keep CodeChef ABESEC moving.</p><Link className="text-link" to="/team">Explore the team & alumni ↗</Link></div><div className="people-showcase-images">{team.slice(0,4).map(([name,role,photo,url]) => <a href={url} target="_blank" rel="noreferrer" className="home-profile" key={name} aria-label={`View ${name} on LinkedIn`}><img src={`/${photo}`} alt="" loading="lazy" /><span className="home-profile-info"><span><small>{role}</small><strong>{name}</strong></span><span className="home-profile-arrow" aria-hidden="true">↗</span></span></a>)}</div></div></section>
    <section className="site-section achievement-preview"><div><span className="eyebrow">ACHIEVEMENTS</span><h2>Those who<br /><em>cooked.</em></h2><Link className="text-link" to="/achievements">View achievements ↗</Link></div><div className="achievement-lines">{achievements.map(([name,badge]) => <div key={name}><span>{name}</span><strong>{badge}</strong></div>)}</div></section>
  </main>;
}
