import { Compass } from 'lucide-react';
import EmptyState from '@/components/common/EmptyState';

export default function NotFound() {
  return (
    <div className="container py-24 px-6 max-md:px-4">
      <title>Page Not Found | Krisal Handicraft</title>
      <EmptyState
        icon={Compass}
        title="404 — Page Not Found"
        description="The product catalog or page you requested does not exist or has been relocated."
        actionLabel="Return to Storefront"
        actionTo="/"
      />
    </div>
  );
}
