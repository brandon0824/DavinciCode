import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { JsonLd } from '@/components/JsonLd';
import {
  buildHomeJsonLd,
  buildPageMetadata,
  SITE_DEFAULT_DESCRIPTION,
  SITE_NAME,
} from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: `${SITE_NAME} · Free Coda Board Game (达芬奇密码)`,
  },
  description: SITE_DEFAULT_DESCRIPTION,
  path: '/',
  enPath: '/',
  zhPath: '/zh',
  koPath: '/ko',
  jaPath: '/ja',
  locale: 'en',
  ogType: 'website',
  ogTitle: `${SITE_NAME} · Free Multiplayer Deduction Board Game`,
  ogDescription: SITE_DEFAULT_DESCRIPTION,
});

export default function HomePage() {
  return (
    <>
      <JsonLd data={buildHomeJsonLd()} />
      <HomeClient />
    </>
  );
}
