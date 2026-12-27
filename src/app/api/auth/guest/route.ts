import { NextRequest, NextResponse } from 'next/server';
import { createGuestUser } from '@/lib/authService';
import { createSession } from '@/lib/session';

const WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_GUESTS_PER_IP = 10;
const rateBuckets = new Map<string, number[]>();

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const now = Date.now();
    const recent = (rateBuckets.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
    if (recent.length >= MAX_GUESTS_PER_IP) {
      return NextResponse.json(
        { error: '游客创建过于频繁，请稍后再试' },
        { status: 429 }
      );
    }

    let nickname: string | undefined;
    try {
      const body = await request.json();
      if (body && typeof body.nickname === 'string') {
        nickname = body.nickname;
      }
    } catch {
      // empty body is fine — auto-generate Guest_XXXX
    }

    const user = await createGuestUser(nickname);
    recent.push(now);
    rateBuckets.set(ip, recent);

    const response = NextResponse.json({
      message: '游客登录成功',
      user,
    });
    await createSession(user.username, response);
    return response;
  } catch (error) {
    console.error('创建游客账号错误:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '创建游客账号失败，请稍后重试' },
      { status: 400 }
    );
  }
}
