import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getBienByIdAdmin } from "@/lib/supabase/admin/biens";
import { getMediasByBienId } from "@/lib/supabase/biens";
import { FormulaireBien } from "@/components/admin/FormulaireBien";
import { GestionMedias } from "@/components/admin/GestionMedias";

interface ModifierBienPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function ModifierBienPage({
  params,
}: ModifierBienPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(`/login?redirect=/admin/biens/${id}/modifier`);
  }

  const { data: userData } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!userData || userData.role !== "admin") {
    redirect("/");
  }

  // Récupérer le bien et ses médias
  const { data: bien, error } = await getBienByIdAdmin(id);
  const { data: medias } = bien ? await getMediasByBienId(bien.id) : { data: [] };

  if (error || !bien) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom mx-auto py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Modifier le bien
          </h1>
          <p className="text-gray-600">{bien.titre}</p>
        </div>

        <div className="space-y-6">
          <FormulaireBien mode="edit" bien={bien} userId={user.id} />
          <GestionMedias bienId={bien.id} medias={medias || []} />
        </div>
      </div>
    </div>
  );
}

