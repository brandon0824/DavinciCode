import type { Metadata } from 'next';
import HomeClient from './HomeClient';
import { JsonLd } from '@/components/JsonLd';
import {
  buildHomeJsonLd,
  buildPageMetadata,
  SITE_DEFAULT_DESCRIPTION,
} from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: {
    absolute: 'Da Vinci Code Game Online — Free Multiplayer Board Game',
  },
  description: SITE_DEFAULT_DESCRIPTION,
  path: '/',
  enPath: '/',
  zhPath: '/zh',
  koPath: '/ko',
  jaPath: '/ja',
  locale: 'en',
  ogType: 'website',
  ogTitle: 'Da Vinci Code Game Online — Free Multiplayer Board Game',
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
