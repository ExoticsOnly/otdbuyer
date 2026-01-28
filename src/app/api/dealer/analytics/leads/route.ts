import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { subDays, differenceInMinutes } from "date-fns";

export async function GET(req: NextRequest) {
    try {
        const { id, role } = await getAuthContext(req);

        if (!id || role !== "DEALER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(req.url);
        const period = parseInt(searchParams.get("period") || "30");
        const startDate = subDays(new Date(), period);

        // Get all leads
        const leads = await prisma.leads.findMany({
            where: {
                userId: id,
                createdAt: { gte: startDate },
            },
            include: {
                CarListing: {
                    select: {
                        id: true,
                        make: true,
                        model: true,
                        year: true,
                        viewCount: true,
                        saveCount: true,
                        leadCount: true,
                        sale: true,
                    },
                },
            },
        });

        // Calculate funnel metrics
        const totalViews = await prisma.listingView.count({
            where: {
                listing: { userId: id },
                viewedAt: { gte: startDate },
            },
        });

        const totalSaves = await prisma.carListing.aggregate({
            where: {
                userId: id,
                dateAdded: { gte: startDate },
            },
            _sum: { saveCount: true },
        });

        const totalLeads = leads.length;

        const totalSales = await prisma.listingSale.count({
            where: {
                listing: { userId: id },
                soldAt: { gte: startDate },
            },
        });

        const funnelData = [
            { stage: "Views", count: totalViews, conversion: 100 },
            {
                stage: "Saves",
                count: totalSaves._sum.saveCount || 0,
                conversion: totalViews > 0 ? ((totalSaves._sum.saveCount || 0) / totalViews) * 100 : 0
            },
            {
                stage: "Leads",
                count: totalLeads,
                conversion: totalViews > 0 ? (totalLeads / totalViews) * 100 : 0
            },
            {
                stage: "Sales",
                count: totalSales,
                conversion: totalLeads > 0 ? (totalSales / totalLeads) * 100 : 0
            },
        ];

        // Leads by vehicle
        const leadsByVehicle = await prisma.leads.groupBy({
            by: ["listingId"],
            where: {
                userId: id,
                createdAt: { gte: startDate },
                listingId: { not: null },
            },
            _count: { id: true },
            orderBy: { _count: { id: "desc" } },
            take: 10,
        });

        const vehicleDetails = await prisma.carListing.findMany({
            where: { id: { in: leadsByVehicle.map(l => l.listingId!).filter(Boolean) } },
            select: { id: true, make: true, model: true, year: true },
        });

        const leadsWithVehicles = leadsByVehicle.map(lead => {
            const vehicle = vehicleDetails.find(v => v.id === lead.listingId);
            return {
                listingId: lead.listingId,
                vehicle: vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : "Unknown",
                leadCount: lead._count.id,
            };
        });

        // Calculate average response time (placeholder - you'd need message timestamps)
        // For now, assuming you respond to leads via messages
        const conversations = await prisma.conversation.findMany({
            where: {
                dealerId: id,
                createdAt: { gte: startDate },
            },
            include: {
                messages: {
                    orderBy: { createdAt: "asc" },
                    take: 2,
                },
            },
        });

        let totalResponseTime = 0;
        let responseCount = 0;

        conversations.forEach(conv => {
            if (conv.messages.length >= 2) {
                const firstMsg = conv.messages[0];
                const secondMsg = conv.messages[1];

                // If dealer responded
                if (secondMsg.senderId === id) {
                    const responseTime = differenceInMinutes(
                        new Date(secondMsg.createdAt),
                        new Date(firstMsg.createdAt)
                    );
                    totalResponseTime += responseTime;
                    responseCount++;
                }
            }
        });

        const avgResponseTimeMinutes = responseCount > 0
            ? Math.round(totalResponseTime / responseCount)
            : 0;

        const avgResponseTime = {
            hours: Math.floor(avgResponseTimeMinutes / 60),
            minutes: avgResponseTimeMinutes % 60,
        };

        // Lead source breakdown (simplified)
        const leadsByType = await prisma.leads.groupBy({
            by: ["type"],
            where: {
                userId: id,
                createdAt: { gte: startDate },
            },
            _count: { id: true },
        });

        return NextResponse.json({
            funnel: funnelData,
            leadsByVehicle: leadsWithVehicles,
            metrics: {
                activeLeads: leads.filter(l => l.status === "new" || l.status === "contacted").length,
                avgResponseTime,
                conversionRate: totalLeads > 0 ? ((totalSales / totalLeads) * 100).toFixed(1) : "0.0",
            },
            leadsBySource: leadsByType.map(l => ({
                source: l.type,
                count: l._count.id,
            })),
        });
    } catch (error: any) {
        console.error("Leads analytics error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch leads analytics" },
            { status: 500 }
        );
    }
}
