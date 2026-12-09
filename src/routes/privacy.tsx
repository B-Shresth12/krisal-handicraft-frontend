import { createFileRoute } from '@tanstack/react-router';
import InfoPage from '@/pages/InfoPage';

export const Route = createFileRoute('/privacy')({
  head: () => ({ meta: [{ title: "Privacy Policy | Krisal Handicraft" }] }),
  component: () => (
    <InfoPage
      title="Privacy Policy"
      sections={[
        { heading: "What we collect" },
        { heading: "How we use your information" },
        { heading: "Newsletter" },
        { heading: "Your choices" },
      ]}
    />
  ),
});
