import { NextRequest, NextResponse } from 'next/server';
import { upgradeGuestUser } from '@/lib/authService';
import { createSession, getSessionUser } from '@/lib/session';

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionUser(request);
    if (!session) {
      return NextResponse.json({ error: '请先登录' }, { status: 401 });
    }

    const body = await request.json();
    const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
    const newUsername = typeof body?.newUsername === 'string' ? body.newUsername : undefined;

    const { user, usernameChanged } = await upgradeGuestUser(
      session.username,
      newPassword,
      newUsername
    );

    const response = NextResponse.json({
      message: '升级正式账号成功',
      user,
      usernameChanged,
    });

    if (usernameChanged) {
      await createSession(user.username, response);
    }

    return response;
  } catch (error) {
    console.error('升级游客账号失败:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '升级为正式账号失败' },
      { status: 400 }
    );
  }
}
