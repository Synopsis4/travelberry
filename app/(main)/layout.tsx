import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { BottomNav } from "@/components/layout/BottomNav";
import { PresenceTracker } from "@/components/layout/PresenceTracker";

export default async function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Get user profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="min-h-screen bg-gray-50">
      <PresenceTracker />
      <Header
        user={{
          id: user.id,
          username: profile?.username || "user",
          avatar_url: profile?.avatar_url,
        }}
      />
      <Sidebar
        user={{
          id: user.id,
          username: profile?.username || "user",
          avatar_url: profile?.avatar_url,
        }}
      />

      {/* Main Content Area */}
      <main className="pt-16 pb-20 lg:pb-8 lg:pl-80">{children}</main>

      <BottomNav />
    </div>
  );
}
