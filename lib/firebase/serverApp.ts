// enforces that this code can only be called on the server
// https://nextjs.org/docs/app/building-your-application/rendering/composition-patterns#keeping-server-only-code-out-of-the-client-environment
import "server-only";

import { cookies } from "next/headers";
import {
  initializeServerApp,
  initializeApp,
  FirebaseServerApp,
} from "firebase/app";
import { getAuth, connectAuthEmulator, Auth } from "firebase/auth";
import { firebaseConfig } from "./config";
import { getStorage, connectStorageEmulator } from "firebase/storage";

// Cache the base Firebase app (doesn't change per request)
const globalForFirebase = globalThis as unknown as {
  firebaseApp?: ReturnType<typeof initializeApp>;
};

if (!globalForFirebase.firebaseApp) {
  globalForFirebase.firebaseApp = initializeApp(firebaseConfig);
}

const firebaseApp = globalForFirebase.firebaseApp;

// Cache for server apps keyed by auth token (with TTL)
const serverAppCache = new Map<
  string,
  { app: FirebaseServerApp; auth: Auth; timestamp: number }
>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

// Cleanup old entries periodically
function cleanupCache() {
  const now = Date.now();
  for (const [key, value] of serverAppCache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      serverAppCache.delete(key);
    }
  }
}

// Returns an authenticated client SDK instance for use in Server Side Rendering
// and Static Site Generation
export async function getCurrentUser() {
  const authIdToken = (await cookies()).get("__session")?.value;
  const cacheKey = authIdToken ?? "anonymous";

  // Check cache first
  const cached = serverAppCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    await cached.auth.authStateReady();
    return {
      firebaseServerApp: cached.app,
      currentUser: cached.auth.currentUser,
    };
  }

  // Cleanup old entries occasionally
  if (serverAppCache.size > 100) {
    cleanupCache();
  }

  // Firebase Server App is a new feature in the JS SDK that allows you to
  // instantiate the SDK with credentials retrieved from the client & has
  // other affordances for use in server environments.
  const firebaseServerApp = initializeServerApp(firebaseApp, {
    authIdToken,
  });

  const auth = getAuth(firebaseServerApp);
  const storage = getStorage(firebaseServerApp);

  if (process.env.NODE_ENV === "development") {
    // local auth emulator
    connectAuthEmulator(auth, "http://localhost:9099");

    // local storage emulator
    connectStorageEmulator(storage, "127.0.0.1", 9199);
  }

  await auth.authStateReady();

  // Cache the result
  serverAppCache.set(cacheKey, {
    app: firebaseServerApp,
    auth,
    timestamp: Date.now(),
  });

  return { firebaseServerApp, currentUser: auth.currentUser };
}
