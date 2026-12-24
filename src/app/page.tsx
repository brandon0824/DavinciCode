import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { JsonLd } from '@/components/JsonLd';
import {
  buildHomeJsonLd,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
} from '@/lib/seo';

export const metadata: Metadata = {
  title: `${SITE_NAME} · Free Multiplayer Deduction Board Game (Coda / 达芬奇密码)`,
  description: SITE_DEFAULT_DESCRIPTION,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: `${SITE_NAME} · Free Multiplayer Deduction Board Game`,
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
