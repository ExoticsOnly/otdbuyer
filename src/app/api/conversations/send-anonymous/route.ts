import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendSMS, formatPhoneNumberToE164 } from "@/lib/sms";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    console.log(
      "[send-anonymous] 📥 Received request body:",
      JSON.stringify(body, null, 2),
    );

    // 🔧 FIX: Accept both 'message' and 'content' fields
    const { conversationId, message, content, anonymousUserId } = body;
    const messageContent = message || content; // Use whichever is provided

    // Detailed validation logging
    if (!conversationId) {
      console.error("[send-anonymous] ❌ Missing conversationId");
      return NextResponse.json(
        { error: "Missing conversationId" },
        { status: 400 },
      );
    }

    if (!messageContent || !messageContent.trim()) {
      console.error("[send-anonymous] ❌ Missing or empty message/content");
      return NextResponse.json(
        { error: "Missing or empty message" },
        { status: 400 },
      );
    }

    if (!anonymousUserId) {
      console.error("[send-anonymous] ❌ Missing anonymousUserId");
      return NextResponse.json(
        { error: "Missing anonymousUserId" },
        { status: 400 },
      );
    }

    console.log("[send-anonymous] ✅ Validation passed:", {
      conversationId: conversationId.substring(0, 8) + "...",
      messageLength: messageContent.length,
      anonymousUserId: anonymousUserId.substring(0, 8) + "...",
    });

    // Get conversation details
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
      include: {
        dealer: {
          select: {
            id: true,
            name: true,
            phone: true,
            role: true,
          },
        },
        buyer: {
          select: {
            id: true,
            status: true,
          },
        },
        listing: {
          select: {
            make: true,
            model: true,
            year: true,
          },
        },
      },
    });

    if (!conversation) {
      console.error(
        "[send-anonymous] ❌ Conversation not found:",
        conversationId,
      );
      return NextResponse.json(
        { error: "Conversation not found" },
        { status: 404 },
      );
    }

    console.log("[send-anonymous] 📋 Conversation found:", {
      id: conversation.id.substring(0, 8) + "...",
      buyerId: conversation.buyerId.substring(0, 8) + "...",
      dealerId: conversation.dealerId.substring(0, 8) + "...",
    });

    // Verify the anonymous user is the buyer
    if (conversation.buyerId !== anonymousUserId) {
      console.error("[send-anonymous] ❌ Unauthorized:", {
        conversationBuyerId: conversation.buyerId.substring(0, 8) + "...",
        providedUserId: anonymousUserId.substring(0, 8) + "...",
      });
      return NextResponse.json(
        { error: "Unauthorized: You are not part of this conversation" },
        { status: 403 },
      );
    }

    console.log("[send-anonymous] ✅ Authorization passed");

    // Create the message
    const newMessage = await prisma.message.create({
      data: {
        conversationId,
        senderId: anonymousUserId,
        content: messageContent.trim(),
        isRead: false,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
            status: true,
          },
        },
      },
    });

    console.log(
      "[send-anonymous] ✅ Message created:",
      newMessage.id.substring(0, 8) + "...",
    );

    // Update conversation timestamp
    const updatedConversation = await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    console.log(
      "[send-anonymous] ✅ Conversation updated at:",
      updatedConversation.updatedAt,
    );

    // Send SMS to dealer if they have a phone number
    if (conversation.dealer.phone) {
      const vehicleInfo = `${conversation.listing.year} ${conversation.listing.make} ${conversation.listing.model}`;
      const messagePreview =
        messageContent.length > 50
          ? messageContent.substring(0, 50) + "..."
          : messageContent;

      const smsMessage = `New message about ${vehicleInfo}: "${messagePreview}". Reply at your dashboard.`;

      console.log("[send-anonymous] 📱 Preparing SMS for dealer");
      console.log(
        "[send-anonymous] Dealer phone (raw):",
        conversation.dealer.phone,
      );

      // Send SMS asynchronously (don't block response)
      setImmediate(async () => {
        try {
          const formattedPhone = formatPhoneNumberToE164(
            conversation.dealer.phone!,
          );
          console.log("[send-anonymous] 📱 Formatted phone:", formattedPhone);

          const result = await sendSMS({
            phoneNumber: formattedPhone,
            message: smsMessage,
            type: "Transactional",
          });

          if (result.success) {
            console.log(
              "[send-anonymous] ✅ SMS sent successfully:",
              result.messageId,
            );
          } else {
            console.error("[send-anonymous] ❌ SMS failed:", result.error);
          }
        } catch (err) {
          console.error("[send-anonymous] ❌ SMS error:", err);
        }
      });
    } else {
      console.log(
        "[send-anonymous] ℹ️ Dealer has no phone number, skipping SMS",
      );
    }

    return NextResponse.json({
      success: true,
      message: newMessage,
      conversationUpdatedAt: updatedConversation.updatedAt,
    });
  } catch (error: any) {
    console.error("[send-anonymous] ❌ Unexpected error:", error);
    console.error("[send-anonymous] Error stack:", error.stack);

    return NextResponse.json(
      {
        error: "Failed to send message",
        details: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}
