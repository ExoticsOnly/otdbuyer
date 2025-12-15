import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext, checkRole, ROLES } from "@/lib/auth";

export async function PUT(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    // if (!checkRole(context, [ROLES.ADMIN, ROLES.MANAGER])) {
    //   return NextResponse.json(
    //     { message: "Unauthorized - missing permissions" },
    //     { status: 401 }
    //   );
    // }

    const leadData = await req.json();

    if (!leadData.hasOwnProperty("id")) {
      return NextResponse.json(
        { message: "Missing required data for updating lead." },
        { status: 400 }
      );
    }

    const { id, ...updateData } = leadData;

    // If follow-up is being scheduled/updated, force status to Follow-Up.
    if (updateData.followupDate) {
      updateData.status = "Follow-Up";
    }

    const updatedLead = await prisma.leads.update({
      where: { id: parseInt(id) },
      data: updateData,
      select: {
        id: true,
        createdAt: true,
        email: true,
        followupDate: true,
        followupMethod: true,
        make: true,
        model: true,
        name: true,
        note: true,
        phone: true,
        priority: true,
        status: true,
        type: true,
        year: true,
        userId: true,
      },
    });

    return NextResponse.json(updatedLead);
  } catch (err) {
    console.error(err instanceof Error ? err.stack : err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}
