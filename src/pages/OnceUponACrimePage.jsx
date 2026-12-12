import EventStoryPage from '../components/EventStoryPage';

export default function OnceUponACrimePage() {
  return (
    <EventStoryPage
      title="Once Upon A"
      accent="Crime"
      eyebrow="CHAPTER ARCHIVE / LOGIC / CAMPUS CHALLENGE"
      tagline="A Murder Mystery of Logic & Code."
      poster="/event-posters/once-upon-a-crime.webp"
      sections={[
        {
          image: '/OUAC1.webp',
          alt: 'Once Upon A Crime Round 1',
          heading: 'Round 1: Whodunnit?',
          paragraphs: [
            'Case closed! A Murder Mystery pitted logic & code against a cunning culprit. Participants unraveled puzzles, cracked quizzes, and honed teamwork in a thrilling 2-day event.',
            'With their detective hats firmly in place, individuals following the mystery faced a quiz with questions covering various domains.',
          ],
        },
        {
          image: '/OUAC2.webp',
          alt: 'Once Upon A Crime Round 2 winners',
          heading: 'Round 2: Once Upon a Crime',
          paragraphs: [
            'Following the thrilling whodunnit reveal, the stakes were raised with a high-energy treasure hunt. Armed with cryptic clues and hints across campus, teams embarked on a fast-paced race against time to uncover the hidden culprit.',
          ],
        },
      ]}
    />
  );
}
