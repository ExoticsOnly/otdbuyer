import { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

const SECRET = process.env.SECRET || "your-secret-key";

export interface AuthContext {
  id: string;
  email: string;
  companyId: number;
  role?: string;
}

export function getAuthContext(req: NextRequest): AuthContext {
  // Read JWT directly from cookies
  const token = req.cookies.get("otdjwt")?.value;

  if (!token) {
    return {
      id: "",
      email: "",
      companyId: 0,
      role: "",
    };
  }

  try {
    const decoded = jwt.verify(token, SECRET) as any;

    return {
      id: decoded.id || "",
      email: decoded.email || "",
      companyId: decoded.companyId || 0,
      role: decoded.role || "",
    };
  } catch (err) {
    console.error("JWT verification failed:", err);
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
  ADMIN: "DEALER",
  MANAGER: "Manager",
  USER: "USER",
};
