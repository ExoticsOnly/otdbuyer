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

    let queryFilters: any = context.companyId
      ? { companyId: context.companyId }
      : {};

    if (search) {
      queryFilters.OR = [
        { email: { contains: search, mode: "insensitive" } },
        { make: { contains: search, mode: "insensitive" } },
        { model: { contains: search, mode: "insensitive" } },
        { name: { contains: search, mode: "insensitive" } },
        { priority: { contains: search, mode: "insensitive" } },
      ];
    }

    const [leads, totalCount] = await prisma.$transaction([
      prisma.leads.findMany({
        where: queryFilters,
        orderBy: { createdAt: "desc" },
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
