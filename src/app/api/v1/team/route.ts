import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext, checkRole, ROLES } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const context = await getAuthContext(req);
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "10");
    const search = searchParams.get("search");

    let queryFilters: any = { companyId: context.companyId };

    if (search) {
      queryFilters = {
        AND: [
          { companyId: context.companyId },
          {
            OR: [
              { email: { contains: search, mode: "insensitive" } },
              { name: { contains: search, mode: "insensitive" } },
            ],
          },
        ],
      };
    }

    const [team, totalCount] = await prisma.$transaction([
      prisma.user.findMany({
        where: queryFilters,
        orderBy: { name: "desc" },
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          status: true,
        },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.user.count({ where: queryFilters }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return NextResponse.json({
      currentPage: page,
      data: team,
      pageSize,
      totalCount,
      totalPages,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    if (!checkRole(context, [ROLES.ADMIN])) {
      return NextResponse.json(
        { message: "Unauthorized - missing permissions" },
        { status: 401 },
      );
    }

    const { email, name, role } = await req.json();

    if (!email || !name || !role) {
      return NextResponse.json(
        { message: "Missing data from request" },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { message: "Email already in use" },
        { status: 400 },
      );
    }

    const newUser = await prisma.user.create({
      data: {
        companyId: context.companyId,
        email,
        name,
        role,
      },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        role: true,
      },
    });

    return NextResponse.json(newUser);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const context = await getAuthContext(req);
    const body = await req.json();

    if (
      !context.role ||
      (!context.role.includes(ROLES.ADMIN) && context.id !== body.id)
    ) {
      return NextResponse.json(
        { message: "You do not have permissions to edit other users" },
        { status: 400 },
      );
    }

    const companyId = context.companyId || body.companyId;
    delete body.companyId;

    const updatedUser = await prisma.user.update({
      where: { id: body.id },
      data: {
        ...body,
        Company: {
          connect: { id: companyId },
        },
      },
      select: {
        id: true,
        address: true,
        email: true,
        name: true,
        phone: true,
        role: true,
        status: true,
      },
    });

    return NextResponse.json(updatedUser);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    if (!checkRole(context, [ROLES.ADMIN])) {
      return NextResponse.json(
        { message: "Unauthorized - missing permissions" },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("id");

    await prisma.user.update({
      where: { id: userId!, companyId: context.companyId },
      data: { companyId: null },
    });

    return NextResponse.json({
      message: "User successfully removed from company.",
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}
