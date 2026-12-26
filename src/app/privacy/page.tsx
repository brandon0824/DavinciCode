import type { Metadata } from 'next';
import { buildPageMetadata, SITE_CONTACT_EMAIL, SITE_NAME } from '@/lib/seo';
import PrivacyClient from './PrivacyClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy',
  description: `Read the ${SITE_NAME} Privacy Policy to see what minimal data we collect (hashed accounts, match stats, cookieless analytics) and how to contact ${SITE_CONTACT_EMAIL}.`,
  path: '/privacy',
  locale: 'en',
  ogType: 'website',
  ogTitle: `Privacy Policy — ${SITE_NAME}`,
  ogDescription: `Learn how ${SITE_NAME} handles account credentials, match history, cookies, and privacy-first analytics.`,
});

export default function PrivacyPage() {
  return <PrivacyClient />;
}
