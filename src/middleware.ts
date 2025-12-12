// middleware.ts
import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req: NextRequestWithAuth) {
    const pathname = req.nextUrl.pathname;
    const searchParams = req.nextUrl.searchParams.toString();
    const token = req.nextauth.token;

    console.log("Middleware Pathname:", pathname);
    console.log("Middleware Search Params:", searchParams);
    console.log("Full URL:", req.nextUrl.href);

    const role =
      typeof token?.role === "string" ? token.role.toUpperCase() : undefined;

    const userId = token?.userId as string | undefined;

    // 1) Logged in but missing user id or role -> always go to dealer step 1
    if (token && !role && !pathname.startsWith("/auth")) {
      return NextResponse.redirect(
        new URL("/auth/signup/dealer?step=1", req.url)
      );
    }

    const isAdmin = role === "ADMIN";
    const isUser = role === "USER";
    const isDealer = role === "DEALER" || role === "SALESPERSON";

    // 2) Role-based protection for protected routes

    // Block non-admins from admin routes
    if (pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Block non-dealers/non-admins from dealer routes
    if (pathname.startsWith("/dealer") && !isDealer && !isAdmin) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Block non-users/non-admins from user routes (UPDATED)
    if (pathname.startsWith("/user") && !isUser && !isAdmin) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // Block non-dealers/non-admins from dashboard routes
    if (pathname.startsWith("/dashboard") && !isDealer && !isAdmin) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // 3) Default: allow and preserve query params
    console.log("Allowing request to proceed with params:", searchParams);
    return NextResponse.next();
  },
  {
    secret: process.env.SECRET,
    callbacks: {
      authorized: ({ req, token }) => {
        const pathname = req.nextUrl.pathname;

        const isPublicRoute =
          pathname.startsWith("/find-your-car") ||
          pathname.startsWith("/sell-your-car") ||
          pathname === "/" ||
          pathname.startsWith("/auth");

        // 1) Public routes → always allowed
        if (isPublicRoute) return true;

        // 2) Protected routes → require token
        return !!token;
      },
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);

export const config = {
  matcher: [
    "/",
    "/user/:path*",
    "/admin/:path*",
    "/dealer/:path*",
    "/find-your-car/:path*",
    "/sell-your-car/:path*",
    "/dashboard/:path*",
    "/auth/:path*",
  ],
};
