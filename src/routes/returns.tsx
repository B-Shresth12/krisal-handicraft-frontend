import { createFileRoute } from '@tanstack/react-router';
import ContentPage from '@/pages/ContentPage';
import { contentPageQueryOptions } from '@/queries/useStoreQueries';

export const Route = createFileRoute('/returns')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(contentPageQueryOptions('returns')),
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.page.title} | Krisal Handicraft` }] : [],
  }),
  component: () => <ContentPage slug="returns" />,
});
