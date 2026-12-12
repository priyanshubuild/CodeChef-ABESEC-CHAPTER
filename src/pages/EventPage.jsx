import { useRef } from 'react';
import EventShowcase from '../components/EventShowcase';
import { events } from '../data/chapter';
import useLenis from '../hooks/useLenis';
import useReveal from '../hooks/useReveal';

export default function EventPage() {
  useLenis();
  const page = useRef(null);
  useReveal(page);
  return <main ref={page} className="site-page events-page showcase-page">
    <section id="event-archive" className="event-archive" aria-labelledby="archive-title">
      <div className="archive-intro"><div><h1 id="archive-title">Events worth <em>remembering.</em></h1></div><p>Competitions, workshops, and shared moments. Choose a poster to explore the photographs and story behind it.</p></div>
      <EventShowcase events={events} />
    </section>
  </main>;
}
