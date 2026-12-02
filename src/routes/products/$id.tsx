import { createFileRoute } from '@tanstack/react-router';
import { productQueryOptions, relatedProductsQueryOptions } from '@/queries/useProductQueries';
import ProductDetails from '@/pages/ProductDetails';

export const Route = createFileRoute('/products/$id')({
  loader: async ({ context: { queryClient }, params: { id } }) => {
    const res = await queryClient.ensureQueryData(productQueryOptions(id));
    if (res?.product) {
      await queryClient.ensureQueryData(
        relatedProductsQueryOptions(res.product.id, res.product.categorySlug, 4)
      );
    }
  },
  component: ProductDetails,
});
