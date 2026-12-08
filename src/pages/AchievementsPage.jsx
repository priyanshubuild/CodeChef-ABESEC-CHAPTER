import { useRef } from 'react';
import { achievements } from '../data/chapter';
import useReveal from '../hooks/useReveal';

export default function AchievementsPage() {
  const page = useRef(null);
  useReveal(page);
  return <main ref={page} className="site-page showcase-page achievements-page">
    <header className="achievements-opening"><span className="eyebrow">CODECHEF ABESEC / ACHIEVEMENTS</span><h1>Those who<br /><em>cooked.</em></h1><p>Real outcomes from people featured by the chapter. Each result has a person and a story behind it.</p></header>
    <section className="achievements-collection" aria-label="Chapter achievements"><div className="collection-heading"><span className="eyebrow">THE HIGHLIGHTS</span><h2>Work beyond<br /><em>the classroom.</em></h2></div><div className="achievement-gallery">{achievements.map(([name,badge,image,link,description], index) => <article data-reveal className="achievement-feature" key={name}>
      <div className="achievement-visual"><img src={`/${image}`} alt={name} loading={index === 0 ? 'eager' : 'lazy'} /></div>
      <div className="achievement-story"><span className="eyebrow">{badge}</span><h3>{name}</h3><p>{description}</p><a href={link} target="_blank" rel="noreferrer" className="showcase-jump">View profile <span aria-hidden="true">↗</span></a></div>
    </article>)}</div></section>
  </main>;
}
