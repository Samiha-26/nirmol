import { getConnectedAuth, resetAuthConnection } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

async function handleAuthRequest(req: Request, method: "GET" | "POST") {
  try {
    const authInstance = await getConnectedAuth();
    const handlers = toNextJsHandler(authInstance);
    return await handlers[method](req);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("Topology is closed") || msg.includes("Server selection timed out")) {
      resetAuthConnection();
      const freshAuth = await getConnectedAuth();
      const handlers = toNextJsHandler(freshAuth);
      return await handlers[method](req);
    }
    throw err;
  }
}

export async function GET(req: Request) {
  return handleAuthRequest(req, "GET");
}

export async function POST(req: Request) {
  return handleAuthRequest(req, "POST");
}
