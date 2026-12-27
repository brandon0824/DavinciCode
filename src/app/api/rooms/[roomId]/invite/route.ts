import { NextRequest, NextResponse } from 'next/server';
import { getRoomInvitePreview } from '@/lib/roomService';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: NextRequest,
  { params }: { params: { roomId: string } }
) {
  try {
    const roomId = params.roomId?.trim();
    if (!roomId) {
      return NextResponse.json({ error: '房间号不能为空' }, { status: 400 });
    }

    const room = await getRoomInvitePreview(roomId);
    if (!room) {
      return NextResponse.json({ error: '房间不存在' }, { status: 404 });
    }

    return NextResponse.json({ room });
  } catch (error) {
    console.error('获取房间邀请预览失败:', error);
    return NextResponse.json({ error: '获取房间信息失败' }, { status: 500 });
  }
}
