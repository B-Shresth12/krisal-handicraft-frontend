import { createFileRoute } from '@tanstack/react-router';
import ContentPage from '@/pages/ContentPage';
import { contentPageQueryOptions } from '@/queries/useStoreQueries';

export const Route = createFileRoute('/shipping')({
  loader: ({ context: { queryClient } }) => queryClient.ensureQueryData(contentPageQueryOptions('shipping')),
  head: ({ loaderData }) => ({
    meta: loaderData ? [{ title: `${loaderData.page.title} | Krisal Handicraft` }] : [],
  }),
  component: () => <ContentPage slug="shipping" />,
});
