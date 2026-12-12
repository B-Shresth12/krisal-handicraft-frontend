import { createFileRoute } from '@tanstack/react-router';
import ContentPage from '@/pages/ContentPage';
import { contentPageQueryOptions } from '@/queries/useStoreQueries';

export const Route = createFileRoute('/privacy')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(contentPageQueryOptions('privacy')),
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.page.title} | Krisal Handicraft` }] : [],
  }),
  component: () => <ContentPage slug="privacy" />,
});
