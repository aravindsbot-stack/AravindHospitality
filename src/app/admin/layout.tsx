import { isAuthenticated } from "@/lib/auth";
import { AdminSidebar } from "@/components/admin-sidebar";
import { AdminLoginForm } from "@/components/admin-login-form";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const authenticated = await isAuthenticated();

  if (!authenticated) {
    return <AdminLoginForm />;
  }

  return (
    <div className="min-h-screen flex bg-muted/30">
      <AdminSidebar />
      <main className="flex-1 p-6 md:p-8 md:ml-0 overflow-auto">
        <div className="max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
