import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/libs/prismaDb";
import { sendEmail } from "@/libs/email";
import { followUpReminderTemplate } from "@/libs/emails/followupReminder";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    // Verify request is authorized
    const authHeader = req.headers.get("x-api-key");
    
    if (authHeader !== process.env.CRON_SECRET) {
      console.error("Unauthorized cron request");
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const now = new Date();
    console.log(`[Cron] Checking reminders at: ${now.toISOString()}`);
    
    // Find all pending reminders that are due
    const dueReminders = await prisma.followUpReminder.findMany({
      where: {
        status: "PENDING",
        followUpDate: {
          lte: now,
        },
      },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
        lead: {
          select: {
            year: true,
            make: true,
            model: true,
          },
        },
      },
      take: 100, // Process max 100 at a time
    });

    console.log(`[Cron] Found ${dueReminders.length} due reminders`);

    const results = {
      sent: 0,
      failed: 0,
      errors: [] as string[],
    };

    // Process each reminder
    for (const reminder of dueReminders) {
      try {
        console.log(`[Cron] Processing reminder ${reminder.id} for user ${reminder.userId}`);

        // Send email to the user (not the lead)
        await sendEmail({
          to: reminder.user.email!,
          subject: `🔔 Follow-Up Reminder: ${reminder.fullName}`,
          html: followUpReminderTemplate({
            userName: reminder.user.name || "User",
            leadName: reminder.fullName,
            leadEmail: reminder.email,
            leadPhone: reminder.phone || undefined,
            followUpMethod: reminder.followUpMethod,
            note: reminder.note || undefined,
            followUpDate: reminder.followUpDate.toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            }),
            carInfo: reminder.lead ? {
              year: reminder.lead.year || undefined,
              make: reminder.lead.make || undefined,
              model: reminder.lead.model || undefined,
            } : undefined,
          }),
        });

        // Update reminder status to SENT
        await prisma.followUpReminder.update({
          where: { id: reminder.id },
          data: {
            status: "SENT",
            sentAt: new Date(),
          },
        });

        results.sent++;
        console.log(`[Cron] Successfully sent reminder ${reminder.id}`);
      } catch (error) {
        console.error(`[Cron] Failed to send reminder ${reminder.id}:`, error);
        
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        results.failed++;
        results.errors.push(`Reminder ${reminder.id}: ${errorMessage}`);

        // Update reminder with failure
        await prisma.followUpReminder.update({
          where: { id: reminder.id },
          data: {
            status: "FAILED",
            failureReason: errorMessage,
          },
        });
      }
    }

    console.log(`[Cron] Completed: ${results.sent} sent, ${results.failed} failed`);

    return NextResponse.json({
      message: "Reminder check complete",
      results,
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("[Cron] Error checking reminders:", error);
    return NextResponse.json(
      { 
        error: "Failed to check reminders",
        details: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

// For local testing
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("x-api-key");
  
  if (authHeader !== process.env.CRON_SECRET) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Redirect to POST
  return POST(req);
}
