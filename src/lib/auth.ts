import NextAuth, { type NextAuthOptions, type DefaultSession, type DefaultSession as Session, getServerSession } from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import CredentialsProvider from 'next-auth/providers/credentials';
// import { compare } from 'bcryptjs';  // Uncomment this when you set up bcrypt

declare module 'next-auth' {
  interface Session extends DefaultSession {
    user: {
      id: string;
      role?: string;
      accessToken?: string;
      refreshToken?: string;
      username?: string;
    } & DefaultSession['user'];
  }

  interface User {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    accessToken?: string;
    refreshToken?: string;
    username?: string;
    role?: string;
    user?: {
      id: string;
      name?: string | null;
      email?: string | null;
      image?: string | null;
      role?: string;
    };
  }
}

// Dummy user data - Ganti dengan koneksi ke database Anda
const users = [
  {
    id: '1',
    name: 'Admin',
    email: 'admin@tebulink.com',
    password: 'password123', // Password harus di-hash di produksi
    role: 'admin',
  },
  {
    id: '2',
    name: 'Daniel',
    username: 'daniel',
    email: 'daniel@temp.local',
    password: 'RisetDaniel123', // Temporary access
    role: 'user',
  },
];

const authConfig: NextAuthOptions = {
  // Configure authentication providers
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email dan password harus diisi');
        }

        // Cari user berdasarkan email atau username
        const identifier = credentials.email;
        const user = users.find((user: any) => user.email === identifier || user.username === identifier);

        if (!user) {
          throw new Error('Email atau password salah');
        }

        // Di produksi, gunakan bcrypt untuk memverifikasi password
        // const isValid = await compare(credentials.password, user.password);
        const isValid = credentials.password === user.password; // Hanya untuk demo

        if (!isValid) {
          throw new Error('Email atau password salah');
        }

        // Return user object without password
        const { password, ...userWithoutPassword } = user;
        return userWithoutPassword;
      },
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  // Customize the session and JWT callbacks if needed
  callbacks: {
    async jwt({ token, user, account }) {
      // Initial sign in
      if (account && user) {
        // For Google OAuth
        if (account.provider === 'google') {
          return {
            ...token,
            id: user.id,
            accessToken: account.access_token,
            refreshToken: account.refresh_token,
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              image: user.image,
            },
          };
        }
        
        // For credentials sign in
        return {
          ...token,
          id: user.id,
          user,
        };
      }
      return token;
    },
    async session({ session, token }) {
      // Send user data to the client
      if (token.user) {
        session.user = {
          ...session.user,
          ...token.user,
          id: token.user.id,
          role: token.user.role,
        };
      } else if (token) {
        session.user = {
          ...session.user,
          id: token.sub || token.id,
          accessToken: token.accessToken,
          refreshToken: token.refreshToken,
          username: token.username,
          role: token.role,
        };
      }
      
      return session;
    },
  },
  session: {
    strategy: 'jwt', // Use JWT strategy for better security
  },
  secret: process.env.NEXTAUTH_SECRET,
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
};

const handler = NextAuth(authConfig);

export { handler as GET, handler as POST };

export const auth = async () => {
  return await getServerSession(authConfig);
};

export const signOut = handler.signOut;

// Export the auth configuration
export { authConfig as authOptions };
