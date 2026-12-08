import { useRef } from 'react';
import { team, alumni } from '../data/chapter';
import useReveal from '../hooks/useReveal';

function Portrait({ person, index, alumniCard = false }) {
  const [name, role, photo, url] = person;
  return <article data-reveal className={`portrait-card ${alumniCard ? 'portrait-alumni' : ''}`}>
    <div className="portrait-photo"><img src={`/${photo}`} alt={name} loading={index < 3 && !alumniCard ? 'eager' : 'lazy'} /></div>
    <div className="portrait-info"><div><span>{role}</span><h3>{name}</h3></div>{url && <a href={url} target="_blank" rel="noreferrer" aria-label={`${name} on LinkedIn`}>↗</a>}</div>
  </article>;
}

export default function TeamPage() {
  const page = useRef(null);
  useReveal(page);
  return <main ref={page} className="site-page showcase-page team-page">
    <header className="team-opening"><span className="eyebrow">CODECHEF ABESEC / THE PEOPLE</span><h1>Made of<br /><em>many minds.</em></h1><div className="team-opening-bottom"><p>The students who organize, build, design, and keep the chapter moving.</p><a href="#current-team" className="showcase-jump">Meet the team <span aria-hidden="true">↘</span></a></div><div className="team-opening-portraits" aria-hidden="true">{team.slice(0, 4).map(([name,,photo]) => <img key={name} src={`/${photo}`} alt="" />)}</div></header>
    <section className="team-collection" id="current-team" aria-labelledby="current-team-title"><div className="collection-heading"><span className="eyebrow">CURRENT TEAM</span><h2 id="current-team-title">The people<br /><em>behind the chapter.</em></h2></div><div className="portrait-grid">{team.map((person, index) => <Portrait person={person} index={index} key={`${person[0]}-${index}`} />)}</div></section>
    <section className="alumni-collection" aria-labelledby="alumni-title"><div className="collection-heading"><span className="eyebrow">PAST PRESIDENTS</span><h2 id="alumni-title">The chapter<br /><em>through the years.</em></h2><p>Former presidents featured by CodeChef ABESEC.</p></div><div className="alumni-grid">{alumni.map((person, index) => <Portrait person={person} index={index} alumniCard key={person[0]} />)}</div></section>
  </main>;
}
