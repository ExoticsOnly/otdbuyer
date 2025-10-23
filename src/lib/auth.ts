import { NextRequest } from "next/server";

export interface AuthContext {
  id: string;
  email: string;
  companyId: number;
  role?: string;
}

export function getAuthContext(req: NextRequest): AuthContext {
  return {
    id: req.headers.get("x-user-id") || "",
    email: req.headers.get("x-user-email") || "",
    companyId: parseInt(req.headers.get("x-company-id") || "0"),
    role: req.headers.get("x-user-role") || "",
  };
}

export function checkRole(
  context: AuthContext,
  allowedRoles: string[]
): boolean {
  return allowedRoles.length === 0 || allowedRoles.includes(context.role || "");
}

export const ROLES = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  USER: "User",
};
