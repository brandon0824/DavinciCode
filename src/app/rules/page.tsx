import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildPageMetadata, buildRulesJsonLd } from '@/lib/seo';
import RulesClient from './RulesClient';

export const metadata: Metadata = buildPageMetadata({
  title: 'Rules & How to Play (Coda / Algo)',
  description:
    'Learn Da Vinci Code (Coda / Algo) rules in 3 minutes: 26 Black & White 0–11 tiles, dual wildcards (-), Black-left-of-White ordering, 2–4P setup, and FAQ.',
  path: '/rules',
  enPath: '/rules',
  zhPath: '/zh/rules',
  koPath: '/ko/rules',
  jaPath: '/ja/rules',
  locale: 'en',
  ogType: 'article',
  ogTitle: 'Da Vinci Code Rules & FAQ — Official 26-Tile Guide',
  ogDescription:
    'Official 2–4 player Da Vinci Code (Coda / Algo) rules: 26 Black & White 0–11 tiles, dual wildcards (-), Black-left-of-White ordering, 5-step turn flow, and FAQ.',
  articleSection: 'Board Game Rules',
  articleTags: ['Da Vinci Code rules', 'Coda rules', 'Algo rules', 'wildcard tile rules'],
});

export default function RulesPage() {
  return (
    <>
      <JsonLd data={buildRulesJsonLd()} />
      <RulesClient forcedLocale="en" />
    </>
  );
}
