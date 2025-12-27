import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { FormulaireBien } from "@/components/admin/FormulaireBien";

export default async function NouveauBienPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?redirect=/admin/biens/nouveau");
  }

  const { data: userData } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!userData || userData.role !== "admin") {
    redirect("/");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container-custom mx-auto py-8">
        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-gray-900">
            Créer un nouveau bien
          </h1>
          <p className="text-gray-600">
            Remplissez le formulaire ci-dessous pour ajouter un nouveau bien immobilier
          </p>
        </div>

        <FormulaireBien mode="create" userId={user.id} />
      </div>
    </div>
  );
}

