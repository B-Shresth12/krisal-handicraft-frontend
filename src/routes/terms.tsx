import { createFileRoute } from '@tanstack/react-router';
import InfoPage from '@/pages/InfoPage';

export const Route = createFileRoute('/terms')({
  head: () => ({ meta: [{ title: "Terms & Conditions | Krisal Handicraft" }] }),
  component: () => (
    <InfoPage
      title="Terms & Conditions"
      sections={[
        { heading: "Orders and payment" },
        { heading: "Pricing and currency" },
        { heading: "Product descriptions" },
        { heading: "Liability" },
      ]}
    />
  ),
});
