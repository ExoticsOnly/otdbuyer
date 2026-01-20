import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext(request);

    if (!authContext.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { conversationId, messageIds } = body;

    if (conversationId) {
      // Mark all messages in conversation as read
      await prisma.message.updateMany({
        where: {
          conversationId,
          senderId: {
            not: authContext.id,
          },
          isRead: false,
        },
        data: {
          isRead: true,
        },
      });
    } else if (messageIds && Array.isArray(messageIds)) {
      // Mark specific messages as read
      await prisma.message.updateMany({
        where: {
          id: {
            in: messageIds,
          },
          senderId: {
            not: authContext.id,
          },
        },
        data: {
          isRead: true,
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Error marking messages as read:", error);
    return NextResponse.json(
      { error: "Failed to mark messages as read" },
      { status: 500 },
    );
  }
}
