// libs/auth.ts
import { prisma } from "@/libs/prismaDb";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { type NextAuthOptions, DefaultSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GitHubProvider from "next-auth/providers/github";
import GoogleProvider from "next-auth/providers/google";
import EmailProvider from "next-auth/providers/email";
import { getServerSession } from "next-auth";
import bcrypt from "bcrypt";
import { User, Company } from "@prisma/client";
import { stripe } from "@/lib/stripe";

declare module "next-auth" {
  interface Session extends DefaultSession {
    user: User &
      DefaultSession["user"] & {
        companyId?: number | null;
        company?: Company | null;
        status?: string | null;
      };
  }

  interface JWT {
    userId?: string | number;
    role?: string | null;
    companyId?: number | null;
    company?: Company | null;
    status?: string | null;
  }
}

export const authOptions: NextAuthOptions = {
  pages: { signIn: "/auth/signin" },
  adapter: PrismaAdapter(prisma),
  secret: process.env.SECRET,
  session: { strategy: "jwt" },

  providers: [
    CredentialsProvider({
      name: "credentials",
      id: "credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" },
        username: { label: "Username", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter an email or password");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { Company: true },
        });

        if (!user || !user.password) throw new Error("No user found");

        const ok = await bcrypt.compare(credentials.password, user.password);
        if (!ok) throw new Error("Incorrect password");

        return user;
      },
    }),

    CredentialsProvider({
      name: "impersonate",
      id: "impersonate",
      credentials: {
        adminEmail: { label: "Admin Email", type: "text" },
        userEmail: { label: "User Email", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.adminEmail || !credentials?.userEmail) {
          throw new Error("User email or Admin email is missing");
        }

        const admin = await prisma.user.findUnique({
          where: { email: credentials.adminEmail.toLowerCase() },
        });

        if (!admin || admin.role !== "ADMIN") throw new Error("Access denied");

        const user = await prisma.user.findUnique({
          where: { email: credentials.userEmail.toLowerCase() },
          include: { Company: true },
        });

        if (!user) throw new Error("No user found");
        return user;
      },
    }),

    CredentialsProvider({
      name: "fetchSession",
      id: "fetchSession",
      credentials: { email: { label: "User Email", type: "text" } },
      async authorize(credentials) {
        if (!credentials?.email) throw new Error("User email is missing");

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase() },
          include: { Company: true },
        });

        if (!user) throw new Error("No user found");
        return user;
      },
    }),

    CredentialsProvider({
      name: "stripe-session",
      id: "stripe-session",
      credentials: { session_id: { label: "Checkout session id", type: "text" } },
      async authorize(credentials) {
        if (!credentials?.session_id) throw new Error("Missing session_id");

        const checkout = await stripe.checkout.sessions.retrieve(
          credentials.session_id
        );

        // Checkout Session fields (status, payment_status, client_reference_id, metadata) are on the Session object. [web:31]
        if (checkout.status !== "complete") throw new Error("Checkout not complete");
        if (checkout.payment_status !== "paid") throw new Error("Payment not successful");

        const userIdRaw = checkout.client_reference_id || checkout.metadata?.userId;
        const accountEmail = checkout.metadata?.accountEmail?.toLowerCase();

        let user: any = null;

        if (userIdRaw) {
          const idStr = String(userIdRaw);
          user =
            (idStr.match(/^\d+$/)
              ? await prisma.user.findUnique({
                  where: { id: Number(idStr) as any },
                  include: { Company: true },
                })
              : await prisma.user.findUnique({
                  where: { id: idStr as any },
                  include: { Company: true },
                })) ?? null;
        }

        if (!user && accountEmail) {
          user = await prisma.user.findUnique({
            where: { email: accountEmail },
            include: { Company: true },
          });
        }

        if (!user) throw new Error("No user found for this checkout");
        return user;
      },
    }),

    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: Number(process.env.EMAIL_SERVER_PORT),
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),

    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID || "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET || "",
    }),

    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
  ],

  callbacks: {
    async jwt({ token, trigger, user }) {
      // ✅ Initial login (including stripe-session login)
      if (user) {
        const u = user as any;

        token.userId = String(u.id);
        token.sub = String(u.id);       // ensure session.user.id is stable. [web:20]
        token.email = u.email ?? token.email; // ensure update() has email. [web:20]

        token.role = u.role ?? null;
        token.companyId = u.companyId ?? null;
        token.status = u.status ?? null;
        token.company = u.Company ?? null;
      }

      // ✅ useSession().update() refreshes token from DB
      if (trigger === "update") {
        const email = token.email as string | undefined;
        if (!email) return token;

        const updatedUser = await prisma.user.findUnique({
          where: { email },
          include: { Company: true },
        });

        if (updatedUser) {
          token.userId = String(updatedUser.id);
          token.sub = String(updatedUser.id);

          token.companyId = updatedUser.companyId ?? null;
          token.company = updatedUser.Company ?? null;
          token.status = updatedUser.status ?? null;
          token.role = updatedUser.role ?? null;
        }

        return token;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        // ✅ use token.userId first (your custom field), fallback to token.sub. [web:20]
        (session.user as any).id = (token as any).userId ?? token.sub;

        (session.user as any).companyId = (token as any).companyId ?? null;
        (session.user as any).company = (token as any).company ?? null;
        (session.user as any).status = (token as any).status ?? null;
        (session.user as any).role = (token as any).role ?? null;
      }
      return session;
    },
  },
};

export const getAuthSession = async () => getServerSession(authOptions);
