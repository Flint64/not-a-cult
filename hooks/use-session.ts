"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { setCookie, deleteCookie } from "cookies-next";
import { onIdTokenChanged, User } from "firebase/auth";
import { auth } from "@/lib/firebase/clientApp";

export type SessionUser = { uid: string; email: string | null };

export function useSession(initialUser?: SessionUser) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | undefined>(initialUser);
  const serverUid = useRef(initialUser?.uid);

  useEffect(() => {
    return onIdTokenChanged(auth, async (fbUser) => {
      if (fbUser) {
        const idToken = await fbUser.getIdToken();
        await setCookie("__session", idToken, { maxAge: 3600 });
      } else {
        await deleteCookie("__session");
      }
      setUser(fbUser ? { uid: fbUser.uid, email: fbUser.email } : undefined);

      if (serverUid.current !== fbUser?.uid) {
        serverUid.current = fbUser?.uid;
        router.refresh();
      }
    });
  }, [router]);

  return user;
}
