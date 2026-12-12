import EventStoryPage from '../components/EventStoryPage';

export default function TError3Page() {
  return (
    <EventStoryPage
      title="T-Error"
      accent="3.0"
      eyebrow="CHAPTER ARCHIVE / DEBUGGING COMPETITION"
      tagline="Find the bug, be the hero."
      poster="/event-posters/t-error.webp"
      sections={[
        {
          image: '/TERROR1.webp',
          alt: 'T-Error 3.0 debugging round',
          paragraphs: [
            'T-Error 3.0 was a thrilling debugging competition where participants raced against the clock to find and fix critical bugs in complex codebases. It was a true test of analytical skills, patience, and deep programming knowledge.',
          ],
        },
        {
          image: '/TERROR2.webp',
          alt: 'T-Error 3.0 finalists',
          paragraphs: [
            'This event challenged developers to think like detectives, meticulously tracing errors and implementing elegant solutions under pressure. T-Error 3.0 celebrated the unsung heroes of software development—the master debuggers.',
          ],
        },
      ]}
      gallery={['/TERROR3.webp', '/TERROR4.webp']}
    />
  );
}
