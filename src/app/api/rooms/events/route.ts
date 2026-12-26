import { NextRequest } from 'next/server';
import { getRoomList } from '@/lib/roomService';
import { getSessionUser } from '@/lib/session';
import { subscribeRoomEvents } from '@/lib/roomEvents';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!(await getSessionUser(request))) {
    return new Response('Unauthorized', { status: 401 });
  }

  const encoder = new TextEncoder();
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  let timeout: ReturnType<typeof setTimeout> | undefined;
  let unsubscribe: (() => void) | undefined;
  let last = '';
  let closed = false;

  const cleanup = () => {
    if (closed) return;
    closed = true;
    if (heartbeat) {
      clearInterval(heartbeat);
      heartbeat = undefined;
    }
    if (timeout) {
      clearTimeout(timeout);
      timeout = undefined;
    }
    if (unsubscribe) {
      unsubscribe();
      unsubscribe = undefined;
    }
    request.signal.removeEventListener('abort', cleanup);
  };

  request.signal.addEventListener('abort', cleanup, { once: true });

  const stream = new ReadableStream({
    async start(controller) {
      const safeEnqueue = (chunk: Uint8Array) => {
        if (closed) return;
        try {
          controller.enqueue(chunk);
        } catch {
          cleanup();
        }
      };

      const push = async () => {
        if (closed) return;
        try {
          const payload = JSON.stringify({ rooms: await getRoomList() });
          if (closed) return;
          if (payload !== last) {
            last = payload;
            safeEnqueue(encoder.encode(`event: rooms\ndata: ${payload}\n\n`));
          } else {
            safeEnqueue(encoder.encode(': heartbeat\n\n'));
          }
        } catch {
          safeEnqueue(encoder.encode(': heartbeat\n\n'));
        }
      };

      if (request.signal.aborted) {
        cleanup();
        try {
          controller.close();
        } catch {
          // already closed
        }
        return;
      }

      await push();
      if (closed) return;

      unsubscribe = subscribeRoomEvents((event) => {
        if (!closed && (!event.roomId || event.kind === 'room')) {
          void push();
        }
      });

      heartbeat = setInterval(() => {
        safeEnqueue(encoder.encode(': heartbeat\n\n'));
      }, 15000);

      timeout = setTimeout(() => {
        cleanup();
        try {
          controller.close();
        } catch {
          // already closed by client
        }
      }, 25000);
    },
    cancel() {
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
