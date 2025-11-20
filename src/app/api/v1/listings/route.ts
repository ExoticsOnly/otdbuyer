import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const context = getAuthContext(req);
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search");
    const searchType = searchParams.get("searchType") || "OR";

    const currentPage = page;
    const size = pageSize;

    if (isNaN(currentPage) || currentPage < 1) {
      return NextResponse.json(
        { error: "Invalid page number" },
        { status: 400 }
      );
    }

    if (isNaN(size) || size < 1) {
      return NextResponse.json({ error: "Invalid page size" }, { status: 400 });
    }

    let queryFilters: any = context.companyId
      ? { companyId: context.companyId }
      : {};

    if (search) {
      queryFilters[searchType] = [
        { make: { contains: search, mode: "insensitive" } },
        { model: { contains: search, mode: "insensitive" } },
        { vin: { contains: search, mode: "insensitive" } },
      ];
    }

    const sortBy = searchParams.get("sortBy");

    let orderBy: any = { dateAdded: "desc" };

    if (sortBy) {
      try {
        const parsedSort = JSON.parse(sortBy);
        // Convert object { key1: val1, key2: val2 } to array [{ key1: val1 }, { key2: val2 }]
        // This ensures Prisma handles multiple sort criteria correctly
        if (Object.keys(parsedSort).length > 0) {
          orderBy = Object.entries(parsedSort).map(([key, value]) => ({
            [key]: value,
          }));
        }
      } catch (e) {
        console.error("Error parsing sortBy", e);
      }
    }

    const [carListings, totalCount] = await prisma.$transaction([
      prisma.carListing.findMany({
        where: queryFilters,
        orderBy,
        select: {
          id: true,
          dateAdded: true,
          inquiries: true,
          listingPrice: true,
          make: true,
          mileage: true,
          model: true,
          otdPrice: true,
          status: true,
          stock: true,
          year: true,
          vin: true,
          thumbnail: true
        },
        skip: (currentPage - 1) * size,
        take: size,
      }),
      prisma.carListing.count({ where: queryFilters }),
    ]);

    const totalPages = Math.ceil(totalCount / size);

    return NextResponse.json({
      currentPage,
      data: carListings,
      pageSize: size,
      totalCount,
      totalPages,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}
