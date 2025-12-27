import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

/**
 * Layout pour protéger les routes client
 * Vérifie que l'utilisateur est connecté et est client
 */
export default async function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/client");
  }

  // Vérifier le rôle
  const { data: userData } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!userData || userData.role !== "client") {
    redirect("/");
  }

  return <>{children}</>;
}

