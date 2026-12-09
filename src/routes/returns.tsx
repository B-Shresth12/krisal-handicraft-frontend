import { createFileRoute } from '@tanstack/react-router';
import InfoPage from '@/pages/InfoPage';

export const Route = createFileRoute('/returns')({
  head: () => ({ meta: [{ title: "Returns | Krisal Handicraft" }] }),
  component: () => (
    <InfoPage
      title="Returns & Exchanges"
      sections={[
        { heading: "Return window" },
        { heading: "Condition of returned items" },
        { heading: "How to start a return" },
        { heading: "Refunds" },
      ]}
    />
  ),
});
