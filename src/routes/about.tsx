import { createFileRoute } from '@tanstack/react-router';
import InfoPage from '@/pages/InfoPage';

export const Route = createFileRoute('/about')({
  head: () => ({ meta: [{ title: "About Us | Krisal Handicraft" }] }),
  component: () => (
    <InfoPage
      title="About Krisal Handicraft"
      intro="A family workshop in Kathmandu making singing bowls, gongs and ritual instruments by hand."
      sections={[
        { heading: "Our story" },
        { heading: "Our artisans" },
        { heading: "How each piece is made" },
      ]}
    />
  ),
});
