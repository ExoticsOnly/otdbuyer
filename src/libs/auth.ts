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
    jwt: async (payload: any) => {
      const { token, trigger, session, user, account } = payload;

      // Assign default role for new OAuth users
      // if (account && user && !user.role) {
      //   token.role = "USER";
      // }

      // Handle session updates (e.g., when company is created)
      if (trigger === "update") {
        // Fetch latest user data with company
        if (session?.user?.email) {
          const updatedUser = await prisma.user.findUnique({
            where: { email: session.user.email },
            include: { Company: true },
          });

          if (updatedUser) {
            token.companyId = updatedUser.companyId;
            token.company = updatedUser.Company;
            token.status = updatedUser.status; // ✅ Update status
          }
        }

        return {
          ...token,
          ...session.user,
          picture: session.user.image,
          image: session.user.image,
          priceId: session.user.priceId,
          currentPeriodEnd: session.user.currentPeriodEnd,
          subscriptionId: session.user.subscriptionId,
          customerId: session.user.customerId,
          status: session.user.status, // ✅ Update status
        };
      }

      // Initial login - add user data including company
      if (user) {
        // Fetch company data if user is a DEALER
        let companyData = null;
        if (user.companyId) {
          companyData = await prisma.company.findUnique({
            where: { id: user.companyId },
          });
        }

        return {
          ...token,
          userId: user.id,
          priceId: user.priceId,
          currentPeriodEnd: user.currentPeriodEnd,
          subscriptionId: user.subscriptionId,
          role: user.role || null,
          picture: user.image,
          image: user.image,
          companyId: user.companyId || null,
          company: companyData || (user as any).Company || null, // From include in authorize
          status: user.status || null, // ✅ Add status
        };
      }

      return token;
    },

    session: async ({ session, token }) => {
      if (session?.user) {
        return {
          ...session,
          user: {
            ...session.user,
            id: token.sub,
            priceId: token.priceId,
            currentPeriodEnd: token.currentPeriodEnd,
            subscriptionId: token.subscriptionId,
            role: token.role || null,
            image: token.picture,
            companyId: token.companyId || null,
            company: token.company || null,
            status: token.status || null, // ✅ Add status to session
          },
        };
      }
      return session;
    },
  },

  // debug: process.env.NODE_ENV === "development",
};

export const getAuthSession = async () => {
  return getServerSession(authOptions);
};
