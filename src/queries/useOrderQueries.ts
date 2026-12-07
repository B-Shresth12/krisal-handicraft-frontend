import { useMutation } from '@tanstack/react-query';
import { orderService } from '@/services/orderService';

export function useOrderLookup() {
  return useMutation({
    mutationFn: ({ reference, email }: { reference: string; email: string }) =>
      orderService.lookupOrder(reference, email),
  });
}
