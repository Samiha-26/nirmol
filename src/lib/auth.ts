import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const resolveBaseURL = () => {
  const envUrl = process.env.BETTER_AUTH_URL || "";
  if (envUrl && envUrl.startsWith("https://")) {
    return envUrl;
  }
  const nextPublicUrl = process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "";
  if (nextPublicUrl && nextPublicUrl.startsWith("https://")) {
    return nextPublicUrl;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return envUrl || "http://localhost:3000";
};

function buildAuth(client: MongoClient) {
  const db = client.db(process.env.DB_NAME || "nirmol");

  return betterAuth({
    database: mongodbAdapter(db, {
      client,
      transaction: false,
    }),
    secret: process.env.BETTER_AUTH_SECRET || "nirmol_dev_auth_secret_key",
    baseURL: resolveBaseURL(),
    trustedOrigins: [
      "http://localhost:3000",
      "http://localhost:5000",
      "https://*.vercel.app",
      process.env.BETTER_AUTH_URL || "",
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "",
      process.env.NEXT_PUBLIC_API_URL || "",
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "",
      process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : "",
    ].filter(Boolean),
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "customer",
          input: false, // Public signup can ONLY create customer accounts
        },
        phone: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        address: {
          type: "string",
          required: false,
          defaultValue: "",
          input: true,
        },
        isActive: {
          type: "boolean",
          required: false,
          defaultValue: true,
          input: false,
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 6,
    },
    account: {
      accountLinking: {
        enabled: true,
        trustedProviders: ["google"],
        requireLocalEmailVerified: false,
      },
    },
    socialProviders: {
      ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: process.env.GOOGLE_CLIENT_ID,
              clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            },
          }
        : {}),
    },
    plugins: [jwt()],
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
    },
  });
}

type AuthInstance = ReturnType<typeof buildAuth>;

interface AuthState {
  client: MongoClient;
  connectPromise: Promise<MongoClient> | null;
  auth: AuthInstance;
  closed: boolean;
}

const globalForAuth = globalThis as unknown as {
  __nirmolAuthState?: AuthState;
};

function createAuthState(): AuthState {
  const client = new MongoClient(process.env.MONGODB_URL as string, {
    maxPoolSize: 10,
    minPoolSize: 0,
    maxIdleTimeMS: 10000,
    serverSelectionTimeoutMS: 10000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 20000,
    retryWrites: true,
    retryReads: true,
  });

  const state: AuthState = {
    client,
    connectPromise: null,
    auth: buildAuth(client),
    closed: false,
  };

  // Automatically invalidate cached instance if MongoDB closes the topology
  client.on("topologyClosed", () => {
    state.closed = true;
    if (globalForAuth.__nirmolAuthState === state) {
      globalForAuth.__nirmolAuthState = undefined;
    }
  });

  return state;
}

export async function getConnectedAuth(): Promise<AuthInstance> {
  if (!globalForAuth.__nirmolAuthState || globalForAuth.__nirmolAuthState.closed) {
    globalForAuth.__nirmolAuthState = createAuthState();
  }

  const state = globalForAuth.__nirmolAuthState;

  if (!state.connectPromise) {
    state.connectPromise = state.client.connect().catch((err) => {
      // Reset so the next request gets a fresh MongoClient instead of MongoTopologyClosedError
      state.closed = true;
      state.connectPromise = null;
      if (globalForAuth.__nirmolAuthState === state) {
        globalForAuth.__nirmolAuthState = undefined;
      }
      state.client.close().catch(() => {});
      throw err;
    });
  }

  await state.connectPromise;
  return state.auth;
}

export function resetAuthConnection() {
  const prev = globalForAuth.__nirmolAuthState;
  globalForAuth.__nirmolAuthState = undefined;
  if (prev) {
    prev.closed = true;
    prev.client.close().catch(() => {});
  }
}

// Type export for better-auth client inference
export type auth = AuthInstance;
