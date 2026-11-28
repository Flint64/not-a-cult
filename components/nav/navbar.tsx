"use client";

import Image from "next/image";
// import { ChevronDown, LogOut, Users, Settings, Menu } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuGroup,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from "@/components/ui/dropdown-menu";
// import {
//   Sheet,
//   SheetContent,
//   SheetHeader,
//   SheetTitle,
//   SheetTrigger,
// } from "@/components/ui/sheet";
// import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Link from "next/link";
import { useState } from "react";
// import { useSession } from "@/hooks/use-session";
// import { signOut } from "@/lib/firebase/actions";
// import ThemeSelector from "../ui/themeChanger";
// import { cn } from "@/lib/utils";

export type UserRole = "admin" | "user";

interface VisibilityRule {
  roles?: UserRole[];
}

interface NavigationSubItem {
  title: string;
  url: string;
  visibility?: VisibilityRule;
}

interface NavigationItem {
  title: string;
  url?: string;
  items?: NavigationSubItem[];
  visibility?: VisibilityRule;
}

// Add top-level nav links and dropdowns here
const navigationItems: NavigationItem[] = [
  {
    title: "All Recipes",
    url: "/",
  },
  {
    title: "Add Recipe",
    url: "/recipe/",
  },
];

export function Navbar({
  initialUser,
  role,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialUser?: any;
  role?: UserRole;
}) {
  //   const user = useSession(initialUser);
  //   const [sheetOpen, setSheetOpen] = useState(false);
  const [active, setActive] = useState<string>("All Recipes");

  //   const navItems: NavigationItem[] = [
  //     ...navigationItems,
  //     ...(user ? [{ title: "My Recipes", url: `/?userId=${user.uid}` }] : []),
  //     ...(user
  //       ? [{ title: "Favorites", url: `/?userId=${user.uid}&favorites=true` }]
  //       : []),
  //   ];

  return (
    <header className="sticky top-0 z-50 flex h-16 shrink-0 items-center justify-between px-4 bg-primary font-noto-serif">
      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="flex items-center gap-4"
          onClick={() => {
            setActive("All Recipes");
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
    </header>
  );
}
