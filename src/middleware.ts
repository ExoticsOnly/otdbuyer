import { withAuth, NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function middleware(req: NextRequestWithAuth) {
    const pathname = req.nextUrl?.pathname;
    const role =
      typeof req.nextauth.token?.role === "string"
        ? req.nextauth.token.role.toUpperCase()
        : undefined; // Convert to uppercase if role is a string

    // If no role assigned yet, redirect to home
    if (!role) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    const isAdmin = role === "ADMIN";
    const isUser = role === "USER";

    // Block non-admins from admin routes
    if (pathname.startsWith("/admin") && !isAdmin) {
      return NextResponse.redirect(new URL("/user/find-your-car?page=1", req.url));
    }

    // Block non-users from user routes
    if (pathname.startsWith("/user") && !isUser) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    return NextResponse.next();
  },
  {
    secret: process.env.SECRET,
    callbacks: {
      authorized: ({ token }) => {
        return !!token;
      },
    },
    pages: {
      signIn: "/auth/signin",
    },
  }
);

export const config = {
  matcher: ["/user/:path*", "/admin/:path*"],
};
