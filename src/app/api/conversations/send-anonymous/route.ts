import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { conversationId, content, anonymousUserId } = body;

    if (!conversationId || !content?.trim() || !anonymousUserId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Verify the conversation exists and user is part of it
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        OR: [
          { buyerId: anonymousUserId },
          { dealerId: anonymousUserId }
        ]
      },
      include: {
        buyer: {
          select: { id: true, role: true, status: true }
        }
      }
    });

    if (!conversation) {
      return NextResponse.json(
        { error: 'Conversation not found' },
        { status: 404 }
      );
    }

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: anonymousUserId },
      select: { id: true, role: true, status: true }
    });

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    // 🆕 Use transaction to ensure both operations succeed
    const [message, updatedConversation] = await prisma.$transaction([
      // Create message
      prisma.message.create({
        data: {
          conversationId,
          senderId: anonymousUserId,
          content: content.trim(),
          isRead: false
        },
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
      }),
      // Update conversation timestamp - CRITICAL for sorting
      prisma.conversation.update({
        where: { id: conversationId },
        data: { 
          updatedAt: new Date() // Force update timestamp
        }
      })
    ]);

    console.log('[send-anonymous] Message sent and conversation updated:', {
      conversationId,
      messageId: message.id,
      conversationUpdatedAt: updatedConversation.updatedAt
    });

    return NextResponse.json(message);
  } catch (error: any) {
    console.error('Error sending anonymous message:', error);
    return NextResponse.json(
      { error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
