"use client";

import Image from "next/image";
import Link from "next/link";
import { SessionUser, useSession } from "@/hooks/use-session";
import { Button } from "../ui/button";
import { LogOut, Menu } from "lucide-react";
import { signOut } from "@/lib/firebase/actions";
import { useEffect, useState, useSyncExternalStore } from "react";
import { cn } from "cn";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { useRouter, usePathname } from "next/navigation";

const subscribe = () => () => {}; // the day never "pushes" updates
const getClientDay = () => new Date().getDay();
const getServerDay = () => -1;

const navbarLinks = [
  { name: "Media Catalog", href: "/" },
  { name: "My List", href: "/my-list" },
  { name: "Tuesday", href: "/tuesday" },
  { name: "Thursday", href: "/thursday" },
  { name: "Saturday", href: "/saturday" },
  { name: "Wheel", href: "/wheel" },
];

const DAY_ROUTES: Record<number, string> = {
  2: "/tuesday",
  4: "/thursday",
  6: "/saturday",
};

export function Navbar({ initialUser }: { initialUser?: SessionUser }) {
  const user = useSession(initialUser);

  const [sheetOpen, setSheetOpen] = useState(false);
  const today = useSyncExternalStore(subscribe, getClientDay, getServerDay);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const router = useRouter();

  const pathname = usePathname();

  useEffect(() => {
    if (today < 0) return; // still hydrating

    try {
      if (sessionStorage.getItem("checkDay")) return;
      sessionStorage.setItem("checkDay", "true");
    } catch {
      return; // storage unavailable
    }

    const route = DAY_ROUTES[today];
    if (route) router.push(route);
  }, [today, router]);

  return (
    <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between px-4 bg-primary font-noto-serif">
      <div className="flex items-center gap-4 min-w-fit">
        <Link href="/" className="flex items-center gap-4">
          <Image
            src="/images/not_a_cult.jpg"
            alt={"Not a Cult Logo"}
            height={"50"}
            width={"50"}
          />
          <h1 className="text-white text-2xl cursor-pointer">Not a Cult</h1>
        </Link>
      </div>

      {user && (
        <div className="md:justify-start justify-center md:w-full ml-5 text-white p-2">
          {/* Desktop links: hidden on mobile */}
          <nav className="hidden md:flex gap-4 dark">
            {navbarLinks.map((link) => (
              <Button
                key={link.name}
                variant="nav"
                nativeButton={false}
                render={<Link href={link.href} />}
                onClick={() => setSheetOpen(false)}
                className={cn("justify-start", {
                  "text-black bg-muted-foreground-light! hover:bg-white!":
                    isActive(link.href),
                })}
              >
                {link.name}
              </Button>
            ))}
          </nav>

          {/* Mobile menu: hidden on md and up */}
          <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="md:hidden text-white"
                  aria-label="Open menu"
                />
              }
            >
              <Menu className="h-5 w-5" />
            </SheetTrigger>
            <SheetContent side="left" className="w-2/3 dark">
              <SheetHeader>
                <SheetTitle>Navigation</SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-2 mt-4 px-4">
                {navbarLinks.map((link, index) => (
                  <Button
                    key={index}
                    variant="nav"
                    nativeButton={false}
                    render={<Link href={link.href} />}
                    onClick={() => setSheetOpen(false)}
                    className={cn("justify-start", {
                      "text-black bg-muted-foreground-light! hover:bg-white!":
                        isActive(link.href),
                    })}
                  >
                    {link.name}
                  </Button>
                ))}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      )}

      <div>
        {user && (
          <div>
            <Button
              onClick={signOut}
              className="cursor-pointer hover:bg-muted-foreground-light hover:text-black"
            >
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
