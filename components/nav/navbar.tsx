"use client";

import Image from "next/image";
import Link from "next/link";
import { SessionUser, useSession } from "@/hooks/use-session";
import { Button } from "../ui/button";
import { LogOut } from "lucide-react";
import { signOut } from "@/lib/firebase/actions";

export function Navbar({ initialUser }: { initialUser?: SessionUser }) {
  const user = useSession(initialUser);

  return (
    <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between px-4 bg-primary font-noto-serif">
      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="flex items-center gap-4"
          onClick={() => {
            // setActive("All Recipes");
          }}
        >
          <Image
            src="/images/not_a_cult.jpg"
            alt={""}
            height={"50"}
            width={"50"}
          />
          <h1 className="text-white text-2xl cursor-pointer">Not a Cult</h1>
        </Link>
      </div>

      <div>
        {user && (
          <div>
            <Button onClick={signOut} className="cursor-pointer">
              <LogOut />
              Log out
            </Button>
          </div>
        )}

        {!user && (
          <Button variant="ghost" className="h-8 text-white">
            <Link href={"/login"}>Log In</Link>
          </Button>
        )}
      </div>
    </header>
  );
}
