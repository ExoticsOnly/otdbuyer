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
    const companyId = context.companyId;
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

    console.log("Company ID from context:", context);
    let queryFilters: any = context.companyId
      ? { companyId: context.companyId }
      : { companyId: 0 };

    const searchKeys = searchParams.get("searchKeys");

    if (search) {
      let keysToSearch = ["make", "model", "vin"]; // Default keys

      if (searchKeys) {
        try {
          const parsedKeys = JSON.parse(searchKeys);
          if (Array.isArray(parsedKeys) && parsedKeys.length > 0) {
            // Filter out any non-string keys to handle legacy/stale state
            keysToSearch = parsedKeys.filter(k => typeof k === 'string');
            
            // If filtering resulted in empty array, revert to default
            if (keysToSearch.length === 0) {
               keysToSearch = ["make", "model", "vin"];
            }
          }
        } catch (e) {
          console.error("Error parsing searchKeys", e);
        }
      }

      queryFilters[searchType] = keysToSearch.map((key) => {
        // Handle numeric fields if necessary, but for now assuming string search
        // If key is 'year' or 'stock', we might need special handling if they are Int in DB
        // But 'contains' only works on strings. For Ints, we'd need 'equals' with parsed int.
        if (key === 'year' || key === 'stock') {
           const numVal = parseInt(search);
           if (!isNaN(numVal)) {
             return { [key]: { equals: numVal } };
           }
           return {}; // Invalid number for numeric field, ignore
        }
        return { [key]: { contains: search, mode: "insensitive" } };
      });
      
      // Filter out empty objects from numeric parsing failures
      queryFilters[searchType] = queryFilters[searchType].filter((obj: any) => Object.keys(obj).length > 0);
      
      if (queryFilters[searchType].length === 0) {
          delete queryFilters[searchType]; // No valid filters
      }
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
          thumbnail: true,
          images: true,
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
