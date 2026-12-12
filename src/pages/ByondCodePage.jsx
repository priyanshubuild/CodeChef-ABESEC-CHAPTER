import EventStoryPage from '../components/EventStoryPage';

export default function ByondCodePage() {
  return (
    <EventStoryPage
      title="Beyond"
      accent="Code"
      eyebrow="CHAPTER ARCHIVE / LEARNING / COMMUNITY"
      tagline="Expert Guidance for Complex Problems."
      poster="/event-posters/beyond-code.webp"
      sections={[
        {
          image: '/bc1.webp',
          alt: 'Beyond Code interactive session',
          paragraphs: [
            'With his expertise, Ishan guided the students through practical solutions, helping them understand complex problems more clearly. The interactive nature of the session encouraged everyone to participate actively and share their experiences.',
          ],
        },
        {
          image: '/bc2.webp',
          alt: 'Beyond Code community Q&A',
          paragraphs: [
            'This session not only enhanced their understanding of technology but also fostered a strong sense of community among peers.',
          ],
        },
      ]}
    />
  );
}
