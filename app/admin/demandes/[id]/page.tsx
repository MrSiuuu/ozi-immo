import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getDemandeByIdAdmin } from "@/lib/supabase/admin/demandes";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui";
import { Badge, Button } from "@/components/ui";
import { formatDate } from "@/lib/utils";
import { DemandeDetailsAdmin } from "@/components/admin/DemandeDetailsAdmin";
import Link from "next/link";

interface DemandeDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function DemandeDetailsPage({
  params,
}: DemandeDetailsPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: userData } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!userData || userData.role !== "admin") {
    notFound();
  }

  // Récupérer la demande
  const { data: demande, error } = await getDemandeByIdAdmin(id);

  if (error || !demande) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom mx-auto py-8">
        <div className="mb-6">
          <Link href="/admin/demandes">
            <Button variant="ghost" size="sm">
              ← Retour aux demandes
            </Button>
          </Link>
        </div>

        <DemandeDetailsAdmin demande={demande} />
      </div>
    </div>
  );
}

