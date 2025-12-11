import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const context = await getAuthContext(req);
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search");
    const sortBy = searchParams.get("sortBy");

    if (isNaN(page) || page < 1) {
      return NextResponse.json(
        { error: "Invalid page number" },
        { status: 400 }
      );
    }

    if (isNaN(pageSize) || pageSize < 1) {
      return NextResponse.json({ error: "Invalid page size" }, { status: 400 });
    }

    const currentPage = page;
    const size = pageSize;

    // ✅ Filter based on role
    let queryFilters: any = {};

    if (context.role === "SALESPERSON") {
      // ✅ SALESPERSON: Only see leads assigned to them
      queryFilters.userId = context.id;
    } else if (context.role === "DEALER" || context.role === "ADMIN") {
      // ✅ DEALER/ADMIN: See all leads in their company
      queryFilters.companyId = context.companyId;
    } else if (context.role === "USER") {
      // User: get leads only for their own listings
      queryFilters.userId = context.id;
    } else {
      // Fallback: use companyId if available, otherwise userId
      if (context.companyId) {
        queryFilters.companyId = context.companyId;
      } else if (context.id) {
        queryFilters.userId = context.id;
      }
    }

    // ✅ Add search filters
    if (search) {
      queryFilters.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { make: { contains: search, mode: "insensitive" } },
        { model: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
        { priority: { contains: search, mode: "insensitive" } },
      ];
    }

    // ✅ Parse sortBy if provided
    let orderBy: any = { createdAt: "desc" }; // default
    if (sortBy) {
      try {
        const parsedSortBy = JSON.parse(sortBy);
        if (parsedSortBy && typeof parsedSortBy === "object") {
          orderBy = parsedSortBy;
        }
      } catch (e) {
        console.error("Invalid sortBy JSON:", e);
      }
    }

    const [leads, totalCount] = await prisma.$transaction([
      prisma.leads.findMany({
        where: queryFilters,
        orderBy,
        select: {
          id: true,
          companyId: true,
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
          // ✅ Include User relation to show assigned person's name
          User: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
        },
        skip: (currentPage - 1) * size,
        take: size,
      }),
      prisma.leads.count({ where: queryFilters }),
    ]);

    const totalPages = Math.ceil(totalCount / size);

    return NextResponse.json({
      currentPage,
      data: leads,
      pageSize: size,
      totalCount,
      totalPages,
    });
  } catch (err) {
    console.error(err instanceof Error ? err.stack : err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}
