// app/(protected)/layout.tsx
import { getCurrentUser } from "@/lib/firebase/serverApp";
import { redirect } from "next/navigation";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { currentUser } = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  return <>{children}</>;
}
