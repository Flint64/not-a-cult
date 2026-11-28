"use client";

import { useState, useEffect } from "react";

export function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="flex h-8 shrink-0 justify-center items-center border-b px-4 bg-primary text-white text-sm fixed bottom-0 w-full border-bottom border-primary">
      <p>© {year ?? ""} Not a Cult. All rights reserved.</p>
    </footer>
  );
}
