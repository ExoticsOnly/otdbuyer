"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import { revalidatePath } from "next/cache";
import { unstable_noStore as noStore } from "next/cache";
import { sendSMS, formatPhoneNumberToE164 } from "@/lib/sms";

async function getSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Error("Unauthorized");
  }

  const userId = (session.user as any).id;
  if (!userId) {
    throw new Error("User ID not found in session");
  }

  return { userId, session };
}

export async function createOrGetConversation(
  listingId: number,
  leadId?: number,
) {
  const { userId } = await getSession();

  const listing = await prisma.carListing.findUnique({
    where: { id: listingId },
    select: {
      id: true,
      userId: true,
      make: true,
      model: true,
      year: true,
      thumbnail: true,
      otdPrice: true,
    },
  });

  if (!listing) throw new Error("Listing not found");

  let buyerId: string;
  let sellerId: string;

  if (userId === listing.userId) {
    if (!leadId)
      throw new Error("Lead ID required when dealer initiates conversation");

    const lead = await prisma.leads.findUnique({
      where: { id: leadId },
      select: { email: true, name: true },
    });

    if (!lead) throw new Error("Lead not found");

    let leadUser = await prisma.user.findUnique({
      where: { email: lead.email },
    });

    if (!leadUser) {
      leadUser = await prisma.user.create({
        data: {
          email: lead.email,
          name: lead.name,
          role: "USER",
        },
      });
    }

    buyerId = leadUser.id;
    sellerId = userId;
  } else {
    buyerId = userId;
    sellerId = listing.userId!;
  }

  const existingConversation = await prisma.conversation.findFirst({
    where: {
      listingId,
      buyerId,
      dealerId: sellerId,
    },
    include: {
      listing: {
        select: {
          id: true,
          make: true,
          model: true,
          year: true,
          thumbnail: true,
          otdPrice: true,
          images: true,
        },
      },
      buyer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
      dealer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              role: true, // 🆕 Include role
              status: true, // 🆕 Include status
            },
          },
        },
      },
      _count: {
        select: {
          messages: {
            where: {
              isRead: false,
              senderId: {
                not: userId,
              },
            },
          },
        },
      },
    },
  });

  if (existingConversation) {
    return existingConversation;
  }

  const newConversation = await prisma.conversation.create({
    data: {
      listingId,
      buyerId,
      dealerId: sellerId,
    },
    include: {
      listing: {
        select: {
          id: true,
          make: true,
          model: true,
          year: true,
          thumbnail: true,
          otdPrice: true,
          images: true,
        },
      },
      buyer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
      dealer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              role: true, // 🆕 Include role
              status: true, // 🆕 Include status
            },
          },
        },
      },
      _count: {
        select: {
          messages: {
            where: {
              isRead: false,
              senderId: {
                not: userId,
              },
            },
          },
        },
      },
    },
  });

  revalidatePath("/dealer/messages");
  revalidatePath("/messages");
  return newConversation;
}

export async function getAllConversations() {
  noStore(); // 🆕 Disable caching for this function

  const { userId } = await getSession();

  console.log(
    "[getAllConversations] Fetching conversations for user:",
    userId,
    "at",
    new Date().toISOString(),
  );

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [{ buyerId: userId }, { dealerId: userId }],
    },
    include: {
      listing: {
        select: {
          id: true,
          make: true,
          model: true,
          year: true,
          thumbnail: true,
          otdPrice: true,
          images: true,
        },
      },
      buyer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          status: true,
        },
      },
      dealer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true,
          status: true,
        },
      },
      messages: {
        orderBy: { createdAt: "desc" },
        take: 1,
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
      },
      _count: {
        select: {
          messages: {
            where: {
              isRead: false,
              senderId: {
                not: userId,
              },
            },
          },
        },
      },
    },
    orderBy: { updatedAt: "desc" },
  });

  console.log(
    "[getAllConversations] Found conversations:",
    conversations.length,
  );

  // 🆕 Log the messages for debugging
  conversations.forEach((conv, idx) => {
    if (conv.messages?.[0]) {
      console.log(
        `[getAllConversations] Conversation ${idx} last message:`,
        conv.messages[0].content,
      );
    }
  });

  return { data: conversations };
}

export async function getConversationMessages(conversationId: string) {
  const { userId } = await getSession();

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ buyerId: userId }, { dealerId: userId }],
    },
    include: {
      listing: {
        select: {
          id: true,
          make: true,
          model: true,
          year: true,
          thumbnail: true,
          otdPrice: true,
          images: true,
        },
      },
      buyer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
      dealer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
    },
  });

  if (!conversation) throw new Error("Conversation not found");

  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: "asc" },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
    },
  });

  // Mark all unread messages as read
  await prisma.message.updateMany({
    where: {
      conversationId,
      senderId: { not: userId },
      isRead: false,
    },
    data: { isRead: true },
  });

  // Revalidate to update unread counts
  revalidatePath("/dealer/messages");
  revalidatePath("/messages");

  return { data: { conversation, messages } };
}

export async function sendMessage(formData: FormData) {
  const { userId } = await getSession();

  const conversationId = formData.get("conversationId")?.toString();
  const content = formData.get("message")?.toString();

  if (!conversationId || !content?.trim()) {
    return { error: "Invalid message data" };
  }

  // Get conversation details to identify recipient
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    include: {
      buyer: {
        select: {
          id: true,
          name: true,
          phone: true,
          role: true,
        },
      },
      dealer: {
        select: {
          id: true,
          name: true,
          phone: true,
          role: true,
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
    return { error: "Conversation not found" };
  }

  // Create the message
  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId: userId,
      content: content.trim(),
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

  // Update conversation timestamp
  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() },
  });

  // Determine recipient (the person who DIDN'T send the message)
  const recipient =
    userId === conversation.dealerId ? conversation.buyer : conversation.dealer;
  const isRecipientDealer = recipient.id === conversation.dealerId;

  console.log("[sendMessage] 📤 Message sent from:", userId);
  console.log(
    "[sendMessage] 📨 Recipient:",
    recipient.id,
    "Is Dealer:",
    isRecipientDealer,
  );

  // Send SMS notification if recipient is a dealer and has a phone number
  if (isRecipientDealer && recipient.phone) {
    const senderName = message.sender.name || "A buyer";
    const vehicleInfo = `${conversation.listing.year} ${conversation.listing.make} ${conversation.listing.model}`;

    // Truncate message if too long (SMS has 160 char limit for single message)
    const messagePreview =
      content.length > 50 ? content.substring(0, 50) + "..." : content;

    const smsMessage = `New message from ${senderName} about ${vehicleInfo}: "${messagePreview}". Reply at your dashboard.`;

    try {
      const formattedPhone = formatPhoneNumberToE164(recipient.phone);

      console.log("[sendMessage] 📱 Sending SMS to dealer:", formattedPhone);

      // Send SMS asynchronously (don't wait for it to complete)
      sendSMS({
        phoneNumber: formattedPhone,
        message: smsMessage,
        type: "Transactional", // Important notification
      })
        .then((result) => {
          if (result.success) {
            console.log(
              "[sendMessage] ✅ SMS notification sent successfully:",
              result.messageId,
            );
          } else {
            console.error(
              "[sendMessage] ❌ Failed to send SMS notification:",
              result.error,
            );
          }
        })
        .catch((err) => {
          console.error("[sendMessage] ❌ SMS error:", err);
        });
    } catch (err) {
      console.error("[sendMessage] ❌ Error processing SMS:", err);
      // Don't fail the message send if SMS fails
    }
  } else {
    if (!isRecipientDealer) {
      console.log("[sendMessage] ℹ️ Recipient is buyer, skipping SMS");
    } else if (!recipient.phone) {
      console.log("[sendMessage] ⚠️ Dealer has no phone number, skipping SMS");
    }
  }

  revalidatePath("/dealer/messages");
  revalidatePath("/messages");

  return { data: message };
}

// Get unread count for a specific user
export async function getUnreadCount() {
  const { userId } = await getSession();

  const unreadCount = await prisma.message.count({
    where: {
      isRead: false,
      senderId: {
        not: userId,
      },
      conversation: {
        OR: [{ buyerId: userId }, { dealerId: userId }],
      },
    },
  });

  // Get unread count per conversation
  const conversationsWithUnread = await prisma.conversation.findMany({
    where: {
      OR: [{ buyerId: userId }, { dealerId: userId }],
    },
    select: {
      id: true,
      _count: {
        select: {
          messages: {
            where: {
              isRead: false,
              senderId: {
                not: userId,
              },
            },
          },
        },
      },
    },
  });

  const unreadByConversation = conversationsWithUnread.reduce(
    (acc, conv) => {
      if (conv._count.messages > 0) {
        acc[conv.id] = conv._count.messages;
      }
      return acc;
    },
    {} as Record<string, number>,
  );

  return {
    total: unreadCount,
    byConversation: unreadByConversation,
  };
}

// Mark messages as read
export async function markMessagesAsRead(conversationId: string) {
  const { userId } = await getSession();

  // Verify user is part of conversation
  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ buyerId: userId }, { dealerId: userId }],
    },
  });

  if (!conversation) {
    return { error: "Conversation not found" };
  }

  await prisma.message.updateMany({
    where: {
      conversationId,
      senderId: {
        not: userId,
      },
      isRead: false,
    },
    data: {
      isRead: true,
    },
  });

  revalidatePath("/dealer/messages");
  revalidatePath("/messages");

  return { success: true };
}

// Get conversation by ID with all details
export async function getConversationById(conversationId: string) {
  const { userId } = await getSession();

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [{ buyerId: userId }, { dealerId: userId }],
    },
    include: {
      listing: {
        select: {
          id: true,
          make: true,
          model: true,
          year: true,
          thumbnail: true,
          otdPrice: true,
          images: true,
        },
      },
      buyer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
      dealer: {
        select: {
          id: true,
          name: true,
          email: true,
          image: true,
          role: true, // 🆕 Include role
          status: true, // 🆕 Include status
        },
      },
      messages: {
        orderBy: { createdAt: "asc" },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
              role: true, // 🆕 Include role
              status: true, // 🆕 Include status
            },
          },
        },
      },
      _count: {
        select: {
          messages: {
            where: {
              isRead: false,
              senderId: {
                not: userId,
              },
            },
          },
        },
      },
    },
  });

  if (!conversation) {
    return { error: "Conversation not found" };
  }

  return { data: conversation };
}
