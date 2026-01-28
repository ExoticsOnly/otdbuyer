import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { subDays, differenceInMinutes } from "date-fns";

export async function GET(req: NextRequest) {
    try {
        const { id, role } = await getAuthContext(req);

        if (!id || (role !== "DEALER" && role !== "USER")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ Get user's company
        const user = await prisma.user.findUnique({
            where: { id },
            select: { companyId: true },
        });

        // ✅ Build where clauses - use companyId if available, otherwise userId
        const listingWhere = user?.companyId 
            ? { companyId: user.companyId }
            : { userId: id };

        const leadsWhere = user?.companyId
            ? { companyId: user.companyId }
            : { userId: id };

        const { searchParams } = new URL(req.url);
        const period = parseInt(searchParams.get("period") || "30");
        const startDate = subDays(new Date(), period);

        // ✅ Get all leads (using flexible where clause and timeline)
        const leads = await prisma.leads.findMany({
            where: {
                ...leadsWhere,  // ✅ Use flexible where clause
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

        // ✅ Calculate funnel metrics (using flexible where clause and timeline)
        const totalViews = await prisma.listingView.count({
            where: {
                listing: listingWhere,  // ✅ Use flexible where clause
                viewedAt: { gte: startDate },
            },
        });

        const totalSaves = await prisma.carListing.aggregate({
            where: {
                ...listingWhere,  // ✅ Use flexible where clause
                dateAdded: { gte: startDate },
            },
            _sum: { saveCount: true },
        });

        const totalLeads = leads.length;

        const totalSales = await prisma.listingSale.count({
            where: {
                listing: listingWhere,  // ✅ Use flexible where clause
                soldAt: { gte: startDate },
            },
        });

        const funnelData = [
            { stage: "Views", count: totalViews, conversion: 100 },
            {
                stage: "Saves",
                count: totalSaves._sum.saveCount || 0,
                conversion: totalViews > 0 ? Number((((totalSaves._sum.saveCount || 0) / totalViews) * 100).toFixed(1)) : 0
            },
            {
                stage: "Leads",
                count: totalLeads,
                conversion: totalViews > 0 ? Number(((totalLeads / totalViews) * 100).toFixed(1)) : 0
            },
            {
                stage: "Sales",
                count: totalSales,
                conversion: totalLeads > 0 ? Number(((totalSales / totalLeads) * 100).toFixed(1)) : 0
            },
        ];

        // ✅ Leads by vehicle (using flexible where clause and timeline)
        const leadsByVehicle = await prisma.leads.groupBy({
            by: ["listingId"],
            where: {
                ...leadsWhere,  // ✅ Use flexible where clause
                createdAt: { gte: startDate },
                listingId: { not: null },
            },
            _count: { id: true },
            orderBy: { _count: { id: "desc" } },
            take: 10,
        });

        const vehicleDetails = await prisma.carListing.findMany({
            where: { 
                id: { in: leadsByVehicle.map(l => l.listingId!).filter(Boolean) },
                ...listingWhere,  // ✅ Use flexible where clause for security
            },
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

        // ✅ Calculate average response time (using timeline)
        const conversations = await prisma.conversation.findMany({
            where: {
                dealerId: id,  // Keep as userId since this is dealer-specific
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

        // ✅ Lead status breakdown (within timeline)
        const leadsByStatus = await prisma.leads.groupBy({
            by: ["status"],
            where: {
                ...leadsWhere,  // ✅ Use flexible where clause
                createdAt: { gte: startDate },
            },
            _count: { id: true },
        });

        // ✅ Lead source breakdown (within timeline)
        const leadsByType = await prisma.leads.groupBy({
            by: ["type"],
            where: {
                ...leadsWhere,  // ✅ Use flexible where clause
                createdAt: { gte: startDate },
            },
            _count: { id: true },
        });

        // ✅ Response rate calculation
        const respondedLeads = leads.filter(l => 
            l.status !== "new" && l.status !== "archived"
        ).length;

        const responseRate = totalLeads > 0 
            ? Number(((respondedLeads / totalLeads) * 100).toFixed(1))
            : 0;

        // ✅ Hot leads (recent, not yet contacted)
        const hotLeads = leads.filter(l => {
            const hoursSinceCreated = differenceInMinutes(new Date(), new Date(l.createdAt)) / 60;
            return l.status === "new" && hoursSinceCreated <= 24;
        });

        return NextResponse.json({
            funnel: funnelData,
            leadsByVehicle: leadsWithVehicles,
            metrics: {
                activeLeads: leads.filter(l => l.status === "new" || l.status === "contacted").length,
                avgResponseTime,
                conversionRate: totalLeads > 0 ? ((totalSales / totalLeads) * 100).toFixed(1) : "0.0",
                responseRate,
                hotLeadsCount: hotLeads.length,
            },
            leadsBySource: leadsByType.map(l => ({
                source: l.type || "Direct",
                count: l._count.id,
            })),
            leadsByStatus: leadsByStatus.map(l => ({
                status: l.status,
                count: l._count.id,
            })),
            hotLeads: hotLeads.slice(0, 5).map(lead => ({
                id: lead.id,
                name: lead.name,
                email: lead.email,
                phone: lead.phone,
                vehicle: lead.CarListing 
                    ? `${lead.CarListing.year} ${lead.CarListing.make} ${lead.CarListing.model}`
                    : "Unknown",
                createdAt: lead.createdAt,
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
