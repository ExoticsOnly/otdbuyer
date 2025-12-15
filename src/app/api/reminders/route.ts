import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { prisma } from "@/libs/prismaDb";
import { authOptions } from "@/libs/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { 
      fullName, 
      email, 
      phone,
      followUpDate, 
      followUpMethod, 
      note, 
      leadId 
    } = body;

    // Validation
    if (!fullName || !email || !followUpDate || !followUpMethod) {
      return NextResponse.json(
        { error: "Missing required fields: fullName, email, followUpDate, followUpMethod" },
        { status: 400 }
      );
    }

    // // Validate date is in the future
    const scheduleDate = new Date(followUpDate);
    // if (scheduleDate <= new Date()) {
    //   return NextResponse.json(
    //     { error: "Follow-up date must be in the future" },
    //     { status: 400 }
    //   );
    // }

    // Create reminder
    const reminder = await prisma.followUpReminder.create({
      data: {
        userId: session.user.id,
        leadId: leadId || null,
        fullName,
        email,
        phone: phone || null,
        followUpDate: scheduleDate,
        followUpMethod,
        note: note || null,
        status: "PENDING",
      },
      include: {
        lead: {
          select: {
            year: true,
            make: true,
            model: true,
          },
        },
      },
    });

    return NextResponse.json(
      { 
        message: "Reminder created successfully", 
        reminder 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating reminder:", error);
    return NextResponse.json(
      { error: "Failed to create reminder" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "PENDING";
    const limit = parseInt(searchParams.get("limit") || "50");

    const reminders = await prisma.followUpReminder.findMany({
      where: {
        userId: session.user.id,
        status,
      },
      include: {
        lead: {
          select: {
            year: true,
            make: true,
            model: true,
          },
        },
      },
      orderBy: {
        followUpDate: "asc",
      },
      take: limit,
    });

    return NextResponse.json({ reminders }, { status: 200 });
  } catch (error) {
    console.error("Error fetching reminders:", error);
    return NextResponse.json(
      { error: "Failed to fetch reminders" },
      { status: 500 }
    );
  }
}
