// app/(protected)/layout.tsx
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/firebase/serverApp";
import { Spinner } from "@/components/ui/spinner";

async function AuthGate({ children }: { children: React.ReactNode }) {
  const { currentUser } = await getCurrentUser();

  if (!currentUser) {
    redirect("/login");
  }

  return <>{children}</>;
}

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="p-6 w-full flex justify-center mt-10">
          <Spinner className="size-20 text-white" />
        </div>
      }
    >
      <AuthGate>{children}</AuthGate>
    </Suspense>
  );
}
