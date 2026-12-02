import { useCallback } from 'react';
import { toast } from 'sonner';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastFacadeValue {
  showToast: (message: string, type?: ToastType, duration?: number) => void;
  addToast: (message: string, type?: ToastType, duration?: number) => void;
}

export function useToast(): ToastFacadeValue {
  const showToast = useCallback(
    (message: string, type: ToastType = 'success', duration = 3000) => {
      if (type === 'error') {
        toast.error(message, { duration });
      } else if (type === 'info') {
        toast.info(message, { duration });
      } else {
        toast.success(message, { duration });
      }
    },
    []
  );

  return {
    showToast,
    addToast: showToast,
  };
}
