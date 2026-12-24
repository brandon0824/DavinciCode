import type { Metadata } from 'next';
import RoomClient from './RoomClient';

export const dynamic = 'force-dynamic';

export function generateMetadata({
  params,
}: {
  params: { roomId: string };
}): Metadata {
  const safeRoomId = encodeURIComponent(params.roomId).slice(0, 24);
  return {
    title: `Room #${params.roomId}`,
    description: `Join live Da Vinci Code Online match room #${params.roomId} for 2–4 player real-time tile deduction.`,
    alternates: {
      canonical: `/room/${safeRoomId}`,
    },
    robots: {
      index: false,
      follow: false,
      nocache: true,
      googleBot: {
        index: false,
        follow: false,
      },
    },
  };
}

export default function RoomPage({ params }: { params: { roomId: string } }) {
  return <RoomClient params={params} />;
}
