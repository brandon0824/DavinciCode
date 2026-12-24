import type { Metadata } from 'next';
import { JsonLd } from '@/components/JsonLd';
import { buildRulesJsonLd } from '@/lib/seo';
import RulesClient from './RulesClient';

export const metadata: Metadata = {
  title: 'Rules & FAQ — How to Play Da Vinci Code (Coda) Online',
  description:
    'Learn Da Vinci Code (Coda) in 3 minutes: 26 Black & White 0–11 tiles, dual wildcards (-), Black-left-of-White ordering, private setup, turn flow, and FAQ. 达芬奇密码完整规则与常见问题。',
  alternates: {
    canonical: '/rules',
  },
  openGraph: {
    title: 'Da Vinci Code Rules & FAQ | 达芬奇密码完整游戏规则',
    description:
      'Learn Da Vinci Code (Coda) in 3 minutes: 26 Black & White 0–11 tiles, dual wildcards (-), Black-left-of-White ordering, private setup, and full turn flow.',
    url: '/rules',
    type: 'article',
  },
};

export default function RulesPage() {
  return (
    <>
      <JsonLd data={buildRulesJsonLd()} />
      <RulesClient />
    </>
  );
}
