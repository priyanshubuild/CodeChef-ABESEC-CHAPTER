import EventStoryPage from '../components/EventStoryPage';

export default function HeadNodePage() {
  return (
    <EventStoryPage
      title="Head"
      accent="Node"
      eyebrow="CHAPTER ARCHIVE / SENIORS / JUNIORS"
      tagline="Insight Exchange: Guiding Through Experience."
      poster="/event-posters/head-node.webp"
      sections={[
        {
          image: '/hn1.webp',
          alt: 'Head Node knowledge exchange',
          paragraphs: [
            'A dynamic exchange of knowledge and experience as seasoned seniors shared insights, answered queries, and guided juniors for a collaborative learning experience.',
          ],
        },
      ]}
      gallery={['/hn2.webp', '/hn3.webp', '/hn4.webp']}
    />
  );
}
