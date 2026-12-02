import { Toaster as SonnerToaster, type ToasterProps } from 'sonner';

export function Toaster(props: ToasterProps) {
  return (
    <SonnerToaster
      position="bottom-right"
      duration={3000}
      toastOptions={{
        classNames: {
          toast:
            'bg-card text-card-foreground border border-border shadow-lg rounded-sm font-sans text-[0.84375rem]',
          title: 'font-medium text-foreground',
          description: 'text-muted-foreground',
          success: 'border-border text-foreground [&>[data-icon]]:text-accent-hover',
          error: 'border-error/40 text-foreground [&>[data-icon]]:text-error',
          info: 'border-border text-foreground [&>[data-icon]]:text-muted-foreground',
        },
      }}
      {...props}
    />
  );
}
