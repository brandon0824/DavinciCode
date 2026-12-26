import type { Metadata } from 'next';
import { buildPageMetadata, SITE_CONTACT_EMAIL, SITE_NAME } from '@/lib/seo';
import TermsClient from './TermsClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms of Use',
  description: `Read the Terms of Use for ${SITE_NAME} — free multiplayer gameplay guidelines, fair-play rules, intellectual property notice, and contact ${SITE_CONTACT_EMAIL}.`,
  path: '/terms',
  locale: 'en',
  ogType: 'website',
  ogTitle: `Terms of Use — ${SITE_NAME}`,
  ogDescription: `Fair-play guidelines, account terms, and service conditions for ${SITE_NAME}.`,
});

export default function TermsPage() {
  return <TermsClient />;
}
