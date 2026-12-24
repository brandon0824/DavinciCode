import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { JsonLd } from '@/components/JsonLd';
import {
  buildHomeJsonLd,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: `Da Vinci Code Online · Multiplayer Deduction Board Game | ${SITE_NAME}`,
  description: SITE_DEFAULT_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `Da Vinci Code Online · Multiplayer Deduction Board Game`,
    description: SITE_DEFAULT_DESCRIPTION,
    url: '/',
  },
};

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildHomeJsonLd()} />
      <HomeClient />
    </>
  );
}
