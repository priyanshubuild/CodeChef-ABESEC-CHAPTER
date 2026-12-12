import EventStoryPage from '../components/EventStoryPage';

export default function CodeClash2024Page() {
  return (
    <EventStoryPage
      title="Clash Of Coders"
      accent="4.0"
      eyebrow="CHAPTER ARCHIVE / COMPETITIVE PROGRAMMING"
      tagline="Where Champions Are Coded."
      poster="/event-posters/clash-of-coders.webp"
      sections={[
        {
          image: '/event-photos/COC1.jpg',
          alt: 'Clash Of Coders 4.0 arena',
          paragraphs: [
            'Clash Of Coders 4.0 was the ultimate arena for competitive programmers. Participants battled through a series of intense coding challenges, testing their problem-solving skills, speed, and efficiency. The event brought together the brightest minds to compete for glory and recognition.',
          ],
        },
        {
          image: '/event-photos/COC2.jpg',
          alt: 'Clash Of Coders 4.0 participants',
          paragraphs: [
            'From mind-bending algorithms to complex data structures, CodeClash pushed every contestant to their limits. It was an electrifying showcase of talent and a celebration of the competitive spirit that drives the world of programming forward.',
          ],
        },
      ]}
      gallery={['/event-photos/COC3.jpg', '/COC4.jpeg', '/COC5.jpeg', '/event-photos/COC6.jpg']}
    />
  );
}
