// middleware.ts
import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req: NextRequestWithAuth) {
    const pathname = req.nextUrl.pathname;
    const token = req.nextauth.token;

    const role =
      typeof token?.role === "string" ? token.role.toUpperCase() : undefined;

    // adjust this field name to whatever you store in the JWT
    const userId = token?.userId as string | undefined;

    console.log("Middleware Role:", role);
    console.log("Middleware Pathname:", pathname);
    console.log("Middleware UserId:", userId);

    // 1) Logged in but missing user id or role -> always go to dealer step 3
    if (token && (!userId || !role) && !pathname.startsWith("/auth")) {
      return NextResponse.redirect(
        new URL("/auth/signup/dealer?step=1", req.url)
      );
    }

    const isAdmin = role === "ADMIN";
    const isUser = role === "USER";
    const isDealer = role === "DEALER";

    // 2) Role-based protection for protected routes

    // Block non-admins from admin routes
    if (pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    // Block non-users from user routes
    if (pathname.startsWith("/user") && !isUser && !isDealer) {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    // Block non-dealers/non-admins from dashboard routes
    if (pathname.startsWith("/dashboard") && !isDealer && !isAdmin) {
      return NextResponse.redirect(new URL("/auth/signin", req.url));
    }

    // 3) Default: allow
    return NextResponse.next();
  },
  {
    // Prefer NEXTAUTH_SECRET env var in both NextAuth and middleware config [web:3]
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

        // 2) Protected routes (/user, /admin, /dashboard) → require token
        // `matcher` below ensures middleware only runs on these and the public routes
        return !!token;
      },
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);

// 3) Decide where this middleware runs [web:3][web:40]
export const config = {
  matcher: [
    "/",
    "/user/:path*",
    "/admin/:path*",
    "/find-your-car/:path*",
    "/sell-your-car/:path*",
    "/dashboard/:path*",
    "/auth/:path*",
  ],
};
