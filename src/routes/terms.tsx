import { createFileRoute } from '@tanstack/react-router';
import ContentPage from '@/pages/ContentPage';
import { contentPageQueryOptions } from '@/queries/useStoreQueries';

export const Route = createFileRoute('/terms')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(contentPageQueryOptions('terms')),
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.page.title} | Krisal Handicraft` }] : [],
  }),
  component: () => <ContentPage slug="terms" />,
});
