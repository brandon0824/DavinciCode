import type { Metadata } from 'next';
import { buildPageMetadata, SITE_CONTACT_EMAIL, SITE_NAME } from '@/lib/seo';
import CopyrightClient from './CopyrightClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Copyright & IP Notice',
  description: `Copyright help, independent fan-project trademark notice, and content removal requests for ${SITE_NAME}. Contact ${SITE_CONTACT_EMAIL}.`,
  path: '/copyright',
  locale: 'en',
  ogType: 'website',
  ogTitle: `Copyright & IP Help — ${SITE_NAME}`,
  ogDescription: `Request a removal, submit a trademark inquiry, or contact the operator of ${SITE_NAME} at ${SITE_CONTACT_EMAIL}.`,
});

export default function CopyrightPage() {
  return <CopyrightClient />;
}
