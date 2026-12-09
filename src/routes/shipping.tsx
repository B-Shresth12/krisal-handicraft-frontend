import { createFileRoute } from '@tanstack/react-router';
import InfoPage from '@/pages/InfoPage';

export const Route = createFileRoute('/shipping')({
  head: () => ({ meta: [{ title: "Delivery & Packing | Krisal Handicraft" }] }),
  component: () => (
    <InfoPage
      title="Delivery & Protective Packing"
      intro="Delivery is free on every order. Every piece is wrapped in multi-layer protective cushioning before it leaves our Kathmandu workshop."
      sections={[
        { heading: "Delivery areas and times" },
        { heading: "Packing" },
        { heading: "Tracking your order", body: "Use the Track Your Order page with the reference from your order confirmation and the email you ordered with." },
      ]}
    />
  ),
});
