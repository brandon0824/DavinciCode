import type { MetadataRoute } from 'next';
import { SITE_DEFAULT_DESCRIPTION, SITE_NAME, SITE_SHORT_NAME } from '@/lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    scope: '/',
    name: SITE_NAME,
    short_name: SITE_SHORT_NAME,
    description: SITE_DEFAULT_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#091213',
    theme_color: '#0f766e',
    lang: 'en',
    categories: ['games', 'entertainment', 'puzzle'],
    shortcuts: [
      {
        name: 'Play Lobby',
        short_name: 'Play',
        description: 'Create or join a live 2–4 player Da Vinci Code match room',
        url: '/',
        icons: [{ src: '/icon-96x96.png', sizes: '96x96', type: 'image/png' }],
      },
      {
        name: 'Rules & FAQ',
        short_name: 'Rules',
        description: 'Official 26-tile Da Vinci Code (Coda) rules and turn guide',
        url: '/rules',
        icons: [{ src: '/icon-96x96.png', sizes: '96x96', type: 'image/png' }],
      },
      {
        name: 'Strategy Guide',
        short_name: 'Strategy',
        description: 'Hypergeometric tile odds, draw strategy, and wildcard tactics',
        url: '/strategy',
        icons: [{ src: '/icon-96x96.png', sizes: '96x96', type: 'image/png' }],
      },
      {
        name: 'Deduction Puzzles',
        short_name: 'Puzzles',
        description: '5 worked Da Vinci Code logic puzzles with proofs',
        url: '/puzzles',
        icons: [{ src: '/icon-96x96.png', sizes: '96x96', type: 'image/png' }],
      },
    ],
    icons: [
      {
        src: '/icon-48x48.png',
        sizes: '48x48',
        type: 'image/png',
      },
      {
        src: '/icon-96x96.png',
        sizes: '96x96',
        type: 'image/png',
      },
      {
        src: '/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
