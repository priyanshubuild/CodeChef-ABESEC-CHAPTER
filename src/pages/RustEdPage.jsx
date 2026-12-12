import EventStoryPage from '../components/EventStoryPage';

export default function RustEdPage() {
  return (
    <EventStoryPage
      title="Rust -"
      accent="Ed"
      eyebrow="CHAPTER ARCHIVE / RUST / WORKSHOP"
      tagline="Code with Power, Build with Clout, Rust It Out!"
      poster="/event-posters/rust-ed.webp"
      sections={[
        {
          image: '/rust4.webp',
          alt: 'Rust-Ed workshop stage',
          paragraphs: [
            "Rust-Ed was an exciting gathering dedicated to the Rust programming language, bringing together a vibrant community of developers and enthusiasts, where speakers shared knowledge, best practices, and innovative techniques that showcase Rust's strengths in creating reliable and efficient software.",
          ],
        },
        {
          image: '/rust1.webp',
          alt: 'Rust-Ed auditorium session',
          paragraphs: [
            'Overall, Rust-Ed was a milestone event, reinforcing the importance of Rust in modern systems programming while equipping attendees with practical tools and insights for their coding journeys.',
          ],
        },
      ]}
      gallery={['/rust2.webp', '/rust3.webp', '/rust7.webp']}
    />
  );
}
