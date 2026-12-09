import { createFileRoute } from '@tanstack/react-router';
import InfoPage from '@/pages/InfoPage';
import { useBootstrap } from '@/queries/useStoreQueries';

function About() {
  const { about } = useBootstrap().store;
  // Empty settings leave the body undefined, so InfoPage shows its placeholder.
  const story = about.storyParagraphs.join('\n\n') || undefined;
  const artisans =
    about.teamMembers.map((m) => `${m.name}, ${m.role}. ${m.bio}`).join('\n\n') || undefined;

  return (
    <InfoPage
      title={about.headline || 'About Krisal Handicraft'}
      intro="A family workshop in Kathmandu making singing bowls, gongs and ritual instruments by hand."
      sections={[
        { heading: 'Our story', body: story },
        { heading: 'Our artisans', body: artisans },
        { heading: 'How each piece is made' },
      ]}
    />
  );
}

export const Route = createFileRoute('/about')({
  head: () => ({ meta: [{ title: 'About Us | Krisal Handicraft' }] }),
  component: About,
});
