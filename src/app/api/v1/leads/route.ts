import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const context = await getAuthContext(req);
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search");
    const searchKeysParam = searchParams.get("searchKeys");
    const sortBy = searchParams.get("sortBy");

    console.log("🔍 Leads API - Received:", {
      page,
      pageSize,
      search,
      searchKeysParam,
    });

    if (isNaN(page) || page < 1) {
      return NextResponse.json(
        { error: "Invalid page number" },
        { status: 400 },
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
      queryFilters.userId = context.id;
    } else if (context.role === "DEALER" || context.role === "ADMIN") {
      queryFilters.companyId = context.companyId;
    } else if (context.role === "USER") {
      queryFilters.userId = context.id;
    } else {
      if (context.companyId) {
        queryFilters.companyId = context.companyId;
      } else if (context.id) {
        queryFilters.userId = context.id;
      }
    }

    // ✅ Add search filters with proper field type handling
    if (search && search.trim().length > 0) {
      const searchTerm = search.trim();

      // Parse searchKeys or use defaults
      let searchKeys = [
        "name",
        "email",
        "phone",
        "year",
        "make",
        "model",
        "status",
        "priority",
      ];
      if (searchKeysParam) {
        searchKeys = searchKeysParam
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean);
      }

      const searchConditions: any[] = [];

      // ✅ Define which fields are strings vs integers
      const stringFields = [
        "name",
        "email",
        "phone",
        "make",
        "model",
        "status",
        "priority",
      ];
      const intFields = ["year"];

      searchKeys.forEach((key) => {
        if (key === "assignedTo") {
          // ✅ Search in User relation
          searchConditions.push({
            User: {
              name: {
                contains: searchTerm,
                mode: "insensitive" as const,
              },
            },
          });
        } else if (stringFields.includes(key)) {
          // ✅ String fields - use contains
          searchConditions.push({
            [key]: {
              contains: searchTerm,
              mode: "insensitive" as const,
            },
          });
        } else if (intFields.includes(key)) {
          // ✅ Integer fields - check if search is a number, then use equals
          const numValue = parseInt(searchTerm);
          if (!isNaN(numValue)) {
            searchConditions.push({
              [key]: numValue,
            });
          }
        }
      });

      // Only add OR clause if we have conditions
      if (searchConditions.length > 0) {
        queryFilters.OR = searchConditions;
      }
    }

    console.log("🔍 Where clause:", JSON.stringify(queryFilters, null, 2));

    // ✅ Parse sortBy - handle both JSON format and sortBy_ params
    let orderBy: any = { createdAt: "desc" };

    const sortByKeys = Array.from(searchParams.keys()).filter((k) =>
      k.startsWith("sortBy_"),
    );
    if (sortByKeys.length > 0) {
      orderBy = {};
      sortByKeys.forEach((key) => {
        const field = key.replace("sortBy_", "");
        const value = searchParams.get(key);
        if (value) {
          orderBy[field] = value;
        }
      });
    } else if (sortBy) {
      try {
        const parsedSortBy = JSON.parse(sortBy);
        if (parsedSortBy && typeof parsedSortBy === "object") {
          orderBy = parsedSortBy;
        }
      } catch (e) {
        console.error("Invalid sortBy JSON:", e);
      }
    }

    console.log("🔍 Order by:", orderBy);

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
          buyerUserId: true, // NEW
          User: {
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          BuyerUser: {
            // NEW
            select: {
              id: true,
              name: true,
              email: true,
              role: true,
            },
          },
          CarListing: {
            select: {
              id: true,
            },
          },
        },

        skip: (currentPage - 1) * size,
        take: size,
      }),
      prisma.leads.count({ where: queryFilters }),
    ]);

    const totalPages = Math.ceil(totalCount / size);

    console.log(
      "✅ Found:",
      leads.length,
      "Total:",
      totalCount,
      "Pages:",
      totalPages,
    );

    return NextResponse.json({
      currentPage,
      data: leads,
      pageSize: size,
      totalCount,
      totalPages,
    });
  } catch (err) {
    console.error(
      "❌ Error in GET /api/leads:",
      err instanceof Error ? err.stack : err,
    );
    return NextResponse.json({ message: err }, { status: 500 });
  }
}
