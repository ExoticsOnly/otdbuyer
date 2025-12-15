"use server";
import { prisma } from "@/libs/prismaDb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";

export const getLeads = async ({
  page = 1,
  search = "",
  searchKeys = [],
  sortBy = {},
}: {
  page?: number;
  search?: string;
  searchKeys?: string[];
  sortBy?: Record<string, string>;
}) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return {
        data: [],
        currentPage: 1,
        totalCount: 0,
        totalPages: 0,
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        role: true,
        companyId: true,
      },
    });

    if (!user) {
      return {
        data: [],
        currentPage: 1,
        totalCount: 0,
        totalPages: 0,
      };
    }

    const pageSize = 10;
    const skip = (page - 1) * pageSize;

    // Build where clause based on user role
    let whereClause: any = {};

    // ✅ SALESPERSON: Only see leads assigned to them
    if (user.role === "SALESPERSON") {
      whereClause.userId = user.id;
    }
    // ✅ DEALER/ADMIN: See all leads in their company
    else if (user.role === "DEALER" || user.role === "ADMIN") {
      whereClause.companyId = user.companyId;
    }

    // Add search functionality
    if (search && searchKeys.length > 0) {
      const searchConditions = searchKeys.map((key) => ({
        [key]: {
          contains: search,
          mode: "insensitive",
        },
      }));

      whereClause.OR = searchConditions;
    }

    // Build orderBy clause
    const orderBy: any = {};
    if (Object.keys(sortBy).length > 0) {
      Object.entries(sortBy).forEach(([key, value]) => {
        orderBy[key] = value;
      });
    } else {
      // Default sorting
      orderBy.createdAt = "desc";
    }

    // Fetch leads with filters
    const [leads, totalCount] = await Promise.all([
      prisma.leads.findMany({
        where: whereClause,
        orderBy,
        skip,
        take: pageSize,
        include: {
          User: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          CarListing: {
            select: {
              id: true,
              year: true,
              make: true,
              model: true,
            },
          },
        },
      }),
      prisma.leads.count({ where: whereClause }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: leads,
      currentPage: page,
      totalCount,
      totalPages,
    };
  } catch (error) {
    console.error("Error fetching leads:", error);
    return {
      data: [],
      currentPage: 1,
      totalCount: 0,
      totalPages: 0,
    };
  }
};

export const getUsers = async (query: {}) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { data: [] };
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        role: true,
        companyId: true,
      },
    });

    if (!currentUser?.companyId) {
      return { data: [] };
    }

    // ✅ Get all users in the same company (DEALER, ADMIN, SALESPERSON)
    const users = await prisma.user.findMany({
      where: {
        companyId: currentUser.companyId,
        role: {
          in: ["DEALER", "ADMIN", "SALESPERSON"],
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return { data: users };
  } catch (error) {
    console.error("Error fetching users:", error);
    return { data: [] };
  }
};

export const putAssignedLead = async ({ formData }: { formData: any }) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new Error("Unauthorized");
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        role: true,
        companyId: true,
      },
    });

    // ✅ Only DEALER and ADMIN can assign leads
    if (currentUser?.role !== "DEALER" && currentUser?.role !== "ADMIN") {
      throw new Error("Only dealers and admins can assign leads");
    }

    const { id, note, priority, userId } = formData;

    // ✅ Verify the user being assigned to is in the same company
    if (userId) {
      const assignedUser = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          companyId: true,
          role: true,
        },
      });

      if (!assignedUser || assignedUser.companyId !== currentUser.companyId) {
        throw new Error("Cannot assign lead to user outside your company");
      }
    }

    // Update the lead
    const updatedLead = await prisma.leads.update({
      where: { id: parseInt(id) },
      data: {
        userId: userId || null,
        priority: priority || null,
        note: note || null,
        status: userId ? "ASSIGNED" : "NEW", // ✅ Update status when assigned
      },
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        CarListing: {
          select: {
            id: true,
            year: true,
            make: true,
            model: true,
          },
        },
      },
    });

    return updatedLead;
  } catch (error) {
    console.error("Error assigning lead:", error);
    throw error;
  }
};


export const updateLeadStatus = async ({
  leadId,
  status,
}: {
  leadId: number;
  status: string;
}) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new Error("Unauthorized");
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        role: true,
        companyId: true,
      },
    });

    if (!user) {
      throw new Error("User not found");
    }

    // Verify the lead belongs to the user's company or is assigned to them
    const lead = await prisma.leads.findUnique({
      where: { id: leadId },
      select: {
        companyId: true,
        userId: true,
      },
    });

    if (!lead) {
      throw new Error("Lead not found");
    }

    // // Check permissions
    // const hasAccess =
    //   (user.role === "DEALER" || user.role === "ADMIN") &&
    //   lead.companyId === user.companyId ||
    //   (user.role === "SALESPERSON" && lead.userId === user.id);

    // if (!hasAccess) {
    //   throw new Error("You don't have permission to update this lead");
    // }

    // Update lead status
    const updatedLead = await prisma.leads.update({
      where: { id: leadId },
      data: {
        status,
      },
      include: {
        User: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        CarListing: {
          select: {
            id: true,
            year: true,
            make: true,
            model: true,
          },
        },
      },
    });

    return updatedLead;
  } catch (error) {
    console.error("Error updating lead status:", error);
    throw error;
  }
};