import { Link } from '@tanstack/react-router';
import ContactDetails from '@/components/common/ContactDetails';
import InfoPage from '@/pages/InfoPage';
import { useContentPage } from '@/queries/useStoreQueries';
import type { ContentPageSlug } from '@/types/store';

/** Page whose title and body staff edit in the admin (Content → Pages). */
export default function ContentPage({ slug }: { slug: ContentPageSlug }) {
  const { title, content } = useContentPage(slug);

  return (
    <InfoPage title={title}>
      {content ? (
        // The API sanitizes this HTML before sending it.
        <div className="rich-text" dangerouslySetInnerHTML={{ __html: content }} />
      ) : (
        <p className="text-[0.95rem] text-muted-foreground leading-[1.7]">
          We're still writing this page. If you have a question in the meantime,{' '}
          <Link to="/contact" className="text-accent-text underline">
            contact us
          </Link>
          .
        </p>
      )}
      {/* Every policy ends with its "contact us" section; the details come from Store settings. */}
      {slug !== 'about' && <ContactDetails className="mt-4 text-[0.95rem]" />}
    </InfoPage>
  );
}
