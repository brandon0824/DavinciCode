import type { Metadata } from 'next';
import { buildPageMetadata, SITE_CONTACT_EMAIL, SITE_NAME } from '@/lib/seo';
import SupportClient from './SupportClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Support & Contact',
  description: `Get help with ${SITE_NAME} — account recovery, gameplay rules, bug reports, account deletion, or contact ${SITE_CONTACT_EMAIL}.`,
  path: '/support',
  locale: 'en',
  ogType: 'website',
  ogTitle: `${SITE_NAME} Support — Contact & Player Help`,
  ogDescription: `Questions, bug reports, account deletion, or suggestions for ${SITE_NAME}? Reach out to ${SITE_CONTACT_EMAIL}.`,
});

export default function SupportPage() {
  return <SupportClient />;
}
