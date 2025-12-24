"use server";

import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import { revalidatePath } from "next/cache";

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

export async function createOrGetConversation(listingId: number, leadId?: number) {
  const { userId } = await getSession();

  const listing = await prisma.carListing.findUnique({
    where: { id: listingId },
    select: { 
      id: true,
      userId: true,
      make: true,
      model: true,
      year: true,
      thumbnail: true
    }
  });

  if (!listing) throw new Error("Listing not found");

  let buyerId: string;
  let sellerId: string;

  if (userId === listing.userId) {
    if (!leadId) throw new Error("Lead ID required when dealer initiates conversation");
    
    const lead = await prisma.leads.findUnique({
      where: { id: leadId },
      select: { email: true, name: true }
    });

    if (!lead) throw new Error("Lead not found");

    let leadUser = await prisma.user.findUnique({
      where: { email: lead.email }
    });

    if (!leadUser) {
      leadUser = await prisma.user.create({
        data: {
          email: lead.email,
          name: lead.name,
          role: "USER"
        }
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
      dealerId: sellerId
    },
    include: {
      listing: {
        select: {
          id: true,
          make: true,
          model: true,
          year: true,
          thumbnail: true,
          otdPrice: true
        }
      },
      buyer: {
        select: { id: true, name: true, email: true, image: true }
      },
      dealer: {
        select: { id: true, name: true, email: true, image: true }
      },
      messages: {
        orderBy: { createdAt: 'asc' },
        include: {
          sender: {
            select: { id: true, name: true, email: true, image: true }
          }
        }
      }
    }
  });

  if (existingConversation) {
    return existingConversation;
  }

  const newConversation = await prisma.conversation.create({
    data: {
      listingId,
      buyerId,
      dealerId: sellerId
    },
    include: {
      listing: {
        select: {
          id: true,
          make: true,
          model: true,
          year: true,
          thumbnail: true,
          otdPrice: true
        }
      },
      buyer: {
        select: { id: true, name: true, email: true, image: true }
      },
      dealer: {
        select: { id: true, name: true, email: true, image: true }
      },
      messages: {
        orderBy: { createdAt: 'asc' },
        include: {
          sender: {
            select: { id: true, name: true, email: true, image: true }
          }
        }
      }
    }
  });

  revalidatePath('/dealer/messages');
  return newConversation;
}

export async function getAllConversations() {
  const { userId } = await getSession();

  const conversations = await prisma.conversation.findMany({
    where: {
      OR: [
        { buyerId: userId },
        { dealerId: userId }
      ]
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
          images: true
        }
      },
      buyer: {
        select: { id: true, name: true, email: true, image: true }
      },
      dealer: {
        select: { id: true, name: true, email: true, image: true }
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: {
          sender: {
            select: { id: true, name: true, email: true }
          }
        }
      }
    },
    orderBy: { updatedAt: 'desc' }
  });

  return { data: conversations };
}

export async function getConversationMessages(conversationId: string) {
  const { userId } = await getSession();

  const conversation = await prisma.conversation.findFirst({
    where: {
      id: conversationId,
      OR: [
        { buyerId: userId },
        { dealerId: userId }
      ]
    }
  });

  if (!conversation) throw new Error("Conversation not found");

  const messages = await prisma.message.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
    include: {
      sender: {
        select: { id: true, name: true, email: true, image: true }
      }
    }
  });

  // Mark as read
  await prisma.message.updateMany({
    where: {
      conversationId,
      senderId: { not: userId },
      isRead: false
    },
    data: { isRead: true }
  });

  return { data: messages };
}

export async function sendMessage(formData: FormData) {
  const { userId } = await getSession();

  const conversationId = formData.get('conversationId')?.toString();
  const content = formData.get('message')?.toString();

  if (!conversationId || !content?.trim()) {
    return { error: 'Invalid message data' };
  }

  const message = await prisma.message.create({
    data: {
      conversationId,
      senderId: userId,
      content: content.trim()
    },
    include: {
      sender: {
        select: { id: true, name: true, email: true, image: true }
      }
    }
  });

  await prisma.conversation.update({
    where: { id: conversationId },
    data: { updatedAt: new Date() }
  });

  revalidatePath('/dealer/messages');
  return { data: message };
}
