import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";

const SECRET = process.env.SECRET || "your-secret-key";

export interface AuthContext {
  id: string;
  email: string;
  companyId: number;
  role?: string;
  name?: string;
}

export async function getAuthContext(req: NextRequest): Promise<AuthContext> {
  try {
    // App Router: pass only authOptions; NextAuth gets cookies from the request context
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      return {
        id: "",
        email: "",
        companyId: 0,
        role: "",
      };
    }

    // These fields come from your jwt/session callbacks
    const id = (session.user as any).id || "";
    const email = session.user.email || "";
    const companyId = ((session.user as any).companyId as number) || 0;
    const role = ((session.user as any).role as string) || "";
    const name = ((session.user as any).name as string) || "";

    return {
      id,
      email,
      companyId,
      role,
      name
    };
  } catch (err) {
    console.error("getAuthContext (NextAuth) failed:", err);
    return {
      id: "",
      email: "",
      companyId: 0,
      role: "",
    };
  }
}

export function checkRole(
  context: AuthContext,
  allowedRoles: string[]
): boolean {
  return allowedRoles.length === 0 || allowedRoles.includes(context.role || "");
}

export const ROLES = {
  ADMIN: "DEALER" ,
  MANAGER: "Manager",
  USER: "USER",
};
