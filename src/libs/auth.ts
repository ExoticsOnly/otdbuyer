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



// Extend the default session and JWT types
declare module "next-auth" {
  interface Session extends DefaultSession {
    user: User &
    DefaultSession["user"] & {
      companyId?: number | null;
      company?: Company | null;
      status?: string | null; // ✅ Add status
    };
  }

  interface JWT {
    companyId?: number | null;
    company?: Company | null;
    status?: string | null; // ✅ Add status
  }
}

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: "/auth/signin",
  },
  adapter: PrismaAdapter(prisma),
  secret: process.env.SECRET,
  session: {
    strategy: "jwt",
  },

  providers: [
    CredentialsProvider({
      name: "credentials",
      id: "credentials",
      credentials: {
        email: { label: "Email", type: "text", placeholder: "Jhondoe" },
        password: { label: "Password", type: "password" },
        username: { label: "Username", type: "text", placeholder: "Jhon Doe" },
      },

      async authorize(credentials) {
        // check to see if email and password is there
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Please enter an email or password");
        }

        // check to see if user already exist
        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email,
          },
          include: {
            Company: true, // Include company data if exists
          },
        });

        // if user was not found
        if (!user || !user?.password) {
          throw new Error("No user found");
        }

        // check to see if passwords match
        const passwordMatch = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!passwordMatch) {
          throw new Error("Incorrect password");
        }

        return user;
      },
    }),

    CredentialsProvider({
      name: "impersonate",
      id: "impersonate",
      credentials: {
        adminEmail: {
          label: "Admin Email",
          type: "text",
          placeholder: "Jhondoe@gmail.com",
        },
        userEmail: {
          label: "User Email",
          type: "text",
          placeholder: "Jhondoe@gmail.com",
        },
      },

      async authorize(credentials) {
        // check to see if email and password is there
        if (!credentials?.adminEmail || !credentials?.userEmail) {
          throw new Error("User email or Admin email is missing");
        }

        const admin = await prisma.user.findUnique({
          where: {
            email: credentials.adminEmail.toLocaleLowerCase(),
          },
        });

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.userEmail.toLocaleLowerCase(),
          },
          include: {
            Company: true, // Include company data
          },
        });

        if (!admin || admin.role !== "ADMIN") {
          throw new Error("Access denied");
        }

        // if user was not found
        if (!user) {
          throw new Error("No user found");
        }
        return user;
      },
    }),

    CredentialsProvider({
      name: "fetchSession",
      id: "fetchSession",
      credentials: {
        email: {
          label: "User Email",
          type: "text",
          placeholder: "Jhondoe@gmail.com",
        },
      },

      async authorize(credentials) {
        // check to see if email and password is there
        if (!credentials?.email) {
          throw new Error("User email is missing");
        }

        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email.toLocaleLowerCase(),
          },
          include: {
            Company: true, // Include company data
          },
        });

        // if user was not found
        if (!user) {
          throw new Error("No user found");
        }
        return user;
      },
    }),

    CredentialsProvider({
      name: "stripe-session",
      id: "stripe-session",
      credentials: {
        session_id: { label: "Checkout session id", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials?.session_id) {
          throw new Error("Missing session_id");
        }

        // ✅ verify with Stripe (server-side)
        const checkout = await stripe.checkout.sessions.retrieve(credentials.session_id);

        // Checkout Session object fields include `status` and `payment_status`. [web:308]
        if (checkout.status !== "complete") {
          throw new Error("Checkout not complete");
        }

        // payment_status is one of paid/unpaid/no_payment_required. [web:308]
        if (checkout.payment_status !== "paid") {
          throw new Error("Payment not successful");
        }

        const email =
          checkout.customer_details?.email?.toLowerCase() ||
          checkout.metadata?.email?.toLowerCase();

        if (!email) {
          throw new Error("No email on checkout session");
        }

        const user = await prisma.user.findUnique({
          where: { email },
          include: { Company: true },
        });

        if (!user) {
          throw new Error("No user found for this email");
        }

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
    async jwt({ token, trigger, user, session }) {
      // Initial login
      if (user) {
        const u = user as any;
        token.userId = u.id;
        token.role = u.role ?? null;
        token.companyId = u.companyId ?? null;
        token.status = u.status ?? null;
      }


      // Client calls useSession().update()
      if (trigger === "update") {
        // IMPORTANT: session may be undefined/empty [web:89]
        const email = token.email as string | undefined;
        if (!email) return token;

        const updatedUser = await prisma.user.findUnique({
          where: { email },
          include: { Company: true },
        });

        if (updatedUser) {
          token.companyId = updatedUser.companyId;
          token.company = updatedUser.Company;
          token.status = updatedUser.status;
          token.role = updatedUser.role;
        }

        return token; // don't merge session.user here
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.sub; // or token.userId if you prefer
        (session.user as any).companyId = token.companyId ?? null;
        (session.user as any).company = token.company ?? null;
        (session.user as any).status = token.status ?? null;
        (session.user as any).role = (token as any).role ?? null;
      }
      return session;
    },
  },

  // debug: process.env.NODE_ENV === "development",
};

export const getAuthSession = async () => {
  return getServerSession(authOptions);
};
