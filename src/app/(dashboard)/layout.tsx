import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { MainLayout } from "@/components/layout";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  // Get user profile
  const { data: profile } = await supabase
    .from("users")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const userData = {
    email: user.email || "",
    full_name: profile?.full_name || null,
  };

  return <MainLayout user={userData}>{children}</MainLayout>;
}
