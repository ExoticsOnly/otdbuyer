import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getAuthContext } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { conversationId: string } }
) {
  try {
    // Try to get authenticated user
    const authContext = await getAuthContext(request);
    
    // Check for anonymous user ID in query params or headers
    const { searchParams } = new URL(request.url);
    const anonymousUserId = searchParams.get('anonymousUserId') || 
                           request.headers.get('x-anonymous-user-id');
    
    // Determine the current user ID (authenticated or anonymous)
    const currentUserId = authContext.id || anonymousUserId;
    
    if (!currentUserId) {
      console.log('[API] No user ID found - unauthorized');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { conversationId } = params;

    console.log('[API] Fetching messages for conversation:', conversationId);
    console.log('[API] User ID:', currentUserId, 'Is Anonymous:', !authContext.id);

    // Verify user is part of conversation
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { buyerId: currentUserId },
          { dealerId: currentUserId }
        ]
      }
    });

    if (!conversation) {
      console.log('[API] Conversation not found or unauthorized');
      return NextResponse.json(
        { error: 'Conversation not found' },
        { status: 404 }
      );
    }

    // Get all messages
    const messages = await prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true
          }
        }
      }
    });

    console.log('[API] Found messages:', messages.length);

    // Mark unread messages as read
    await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: currentUserId },
        isRead: false
      },
      data: { isRead: true }
    });

    return NextResponse.json({ messages });
  } catch (error: any) {
    console.error('[API] Error fetching messages:', error);
    return NextResponse.json(
      { error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}
