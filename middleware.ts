import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

const SECRET = process.env.SECRET || "your-secret-key";

export function middleware(req: NextRequest) {
  const token = req.cookies.get("otdjwt")?.value;
  const pathname = req.nextUrl.pathname;

  // Public routes that don't require authentication
  const publicRoutes = [
    "/api/v1/login",
    "/api/v1/signup-code",
    "/api/v1/signup-user",
    "/api/v1/accept-invite",
  ];

  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // Verify token for protected routes
  if (!token) {
    return NextResponse.json(
      { message: "Unauthorized - missing token" },
      { status: 401 }
    );
  }

  try {
    const decoded = jwt.verify(token, SECRET) as any;

    // Add user info to request headers
    const requestHeaders = new Headers(req.headers);
    requestHeaders.set("x-user-id", decoded.id);
    requestHeaders.set("x-user-email", decoded.email);
    requestHeaders.set("x-company-id", decoded.companyId);
    requestHeaders.set("x-user-role", decoded.role);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  } catch (err: any) {
    if (err.name === "TokenExpiredError") {
      return NextResponse.json(
        { err: "Token expired, please log in again" },
        { status: 403 }
      );
    }
    return NextResponse.json({ err: "Invalid token" }, { status: 403 });
  }
}

export const config = {
  matcher: "/api/v1/:path*",
};
