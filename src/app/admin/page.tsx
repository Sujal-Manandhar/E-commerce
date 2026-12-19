import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getCurrentSession } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/admin/login");
  }

  if (session.role !== "ADMIN" && session.role !== "STAFF") {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
        <ShieldAlert className="h-10 w-10 text-destructive" aria-hidden="true" />
        <h1 className="mt-4 font-display text-3xl font-semibold text-foreground">
          Administrator Access Required
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account ({session.email}) does not have administrator permissions.
        </p>
        <div className="mt-6 flex gap-3">
          <Button asChild variant="outline">
            <Link href="/">Return to Storefront</Link>
          </Button>
          <Button asChild variant="accent">
            <Link href="/admin/login">Sign In as Admin</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <AdminDashboard />;
}
