import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthContext } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    console.log('[API] Unread count endpoint called');
    
    const authContext = await getAuthContext(request);
    
    if (!authContext.id) {
      console.log('[API] Unauthorized - no user ID');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('[API] Fetching unread count for user:', authContext.id);

    // Count unread messages where current user is NOT the sender
    const unreadCount = await prisma.message.count({
      where: {
        isRead: false,
        senderId: {
          not: authContext.id
        },
        conversation: {
          OR: [
            { buyerId: authContext.id },
            { dealerId: authContext.id }
          ]
        }
      }
    });

    console.log('[API] Total unread count:', unreadCount);

    // Get unread count per conversation
    const conversationsWithUnread = await prisma.conversation.findMany({
      where: {
        OR: [
          { buyerId: authContext.id },
          { dealerId: authContext.id }
        ]
      },
      select: {
        id: true,
        _count: {
          select: {
            messages: {
              where: {
                isRead: false,
                senderId: {
                  not: authContext.id
                }
              }
            }
          }
        }
      }
    });

    const unreadByConversation = conversationsWithUnread.reduce((acc, conv) => {
      if (conv._count.messages > 0) {
        acc[conv.id] = conv._count.messages;
      }
      return acc;
    }, {} as Record<string, number>);

    console.log('[API] Unread by conversation:', unreadByConversation);

    return NextResponse.json({
      total: unreadCount,
      byConversation: unreadByConversation
    });
  } catch (error: any) {
    console.error('[API] Error fetching unread count:', error);
    return NextResponse.json(
      { error: 'Failed to fetch unread count' },
      { status: 500 }
    );
  }
}
