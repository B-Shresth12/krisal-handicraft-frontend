import { createFileRoute } from '@tanstack/react-router';
import { productQueryOptions, relatedProductsQueryOptions } from '@/queries/useProductQueries';
import ProductDetails from '@/pages/ProductDetails';
import { ProductDetailsSkeleton } from '@/components/common/LoadingState';

export const Route = createFileRoute('/products/$id')({
  loader: async ({ context: { queryClient }, params: { id } }) => {
    const res = await queryClient.ensureQueryData(productQueryOptions(id));
    if (res?.product) {
      await queryClient.ensureQueryData(
        relatedProductsQueryOptions(res.product.id, 4)
      );
    }
    return { name: res?.product?.name };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `${loaderData?.name ?? 'Product Not Found'} | Krisal Handicraft` }],
  }),
  pendingComponent: ProductDetailsSkeleton,
  component: ProductDetails,
});
