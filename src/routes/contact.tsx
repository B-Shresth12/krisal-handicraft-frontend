import { createFileRoute } from '@tanstack/react-router';
import Contact from '@/pages/Contact';

export const Route = createFileRoute('/contact')({
  head: () => ({ meta: [{ title: 'Contact Us | Krisal Handicraft' }] }),
  component: Contact,
});
