import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req: NextRequestWithAuth) {
    const pathname = req.nextUrl?.pathname;
    const token = req.nextauth.token;
    const role =
      typeof token?.role === "string"
        ? token.role.toUpperCase()
        : undefined;

    console.log("Middleware Role:", role);
    console.log("Middleware Pathname:", pathname);

    // If signed up but no role, redirect to signup step 2
    if (token && !role && !pathname.startsWith("/auth")) {
      return NextResponse.redirect(new URL("/auth/signup/dealer?step=1", req.url));
    }

    const isAdmin = role === "ADMIN";
    const isUser = role === "USER";
    const isDealer = role === "DEALER";

    // Block non-admins from admin routes
    if (pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/find-your-car?page=1", req.url));
    }

    // Block non-users from user routes
    if (pathname.startsWith("/user") && !isUser && !isDealer) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    // Block non-dealers from dealer routes (if you have any)
    if (pathname.startsWith("/dashboard") && !isDealer && !isAdmin) {
      return NextResponse.redirect(new URL("/find-your-car?page=1", req.url));
    }

    return NextResponse.next();
  },
  {
    secret: process.env.SECRET,
    callbacks: {
      authorized: ({ req, token }) => {
        const pathname = req.nextUrl.pathname;
        
        // Allow unauthenticated access to find-your-car and sell-your-car
        if (
          pathname.startsWith("/find-your-car") ||
          pathname.startsWith("/sell-your-car") ||
          pathname === "/" // Allow access to root path
        ) {
          return true;
        }

        // For all other routes, require authentication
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
    "/",  // Add root path to matcher
    "/user/:path*",
    "/admin/:path*",
    "/find-your-car/:path*",
    "/sell-your-car/:path*",
    "/dashboard/:path*",
  ],
};
