"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { Bien } from "@/types";
import { useAuth } from "@/hooks/useAuth";

interface BoutonsCTAProps {
  bien: Bien;
}

export function BoutonsCTA({ bien }: BoutonsCTAProps) {
  const router = useRouter();
  const { user, loading } = useAuth();

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "+22500000000";
  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL || process.env.ADMIN_EMAIL || "contact@ozimmo.ci";

  const typeLabels = {
    vente: "Acheter",
    location: "Louer",
    sejour: "Réserver",
  };

  const typeActions = {
    vente: "visite",
    location: "candidature",
    sejour: "reservation",
  };

  const handleDemanderVisite = () => {
    if (user) {
      // Rediriger vers le formulaire de demande (sera créé dans Phase 3)
      router.push(`/client/demandes/nouvelle?bien=${bien.id}&type=${typeActions[bien.type]}`);
    } else {
      // Rediriger vers login avec redirect
      const redirectUrl = encodeURIComponent(`/client/demandes/nouvelle?bien=${bien.id}&type=${typeActions[bien.type]}`);
      router.push(`/login?redirect=${redirectUrl}`);
    }
  };

  const handleWhatsApp = () => {
    const message = encodeURIComponent(
      `Bonjour, je suis intéressé(e) par le bien "${bien.titre}" (${bien.type === "vente" ? "à vendre" : bien.type === "location" ? "à louer" : "séjour"}).`
    );
    window.open(`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}?text=${message}`, "_blank");
  };

  const handleEmail = () => {
    const subject = encodeURIComponent(`Demande d'information - ${bien.titre}`);
    const body = encodeURIComponent(
      `Bonjour,\n\nJe suis intéressé(e) par le bien "${bien.titre}" (${bien.type === "vente" ? "à vendre" : bien.type === "location" ? "à louer" : "séjour"}).\n\nPouvez-vous me contacter pour plus d'informations ?\n\nCordialement`
    );
    window.location.href = `mailto:${adminEmail}?subject=${subject}&body=${body}`;
  };

  const handlePartage = (plateforme: "whatsapp" | "facebook") => {
    const url = encodeURIComponent(`${window.location.origin}/biens/${bien.slug}`);
    const texte = encodeURIComponent(`Découvrez ce bien : ${bien.titre}`);

    if (plateforme === "whatsapp") {
      window.open(`https://wa.me/?text=${texte}%20${url}`, "_blank");
    } else if (plateforme === "facebook") {
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank");
    }
  };

  if (bien.statut !== "disponible") {
    return (
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
        <p className="text-lg font-semibold text-gray-700">
          Ce bien n'est plus disponible
        </p>
        <p className="mt-2 text-sm text-gray-600">
          {bien.statut === "loue" ? "Ce bien a été loué." : "Ce bien a été vendu."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Actions principales */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          onClick={handleDemanderVisite}
          variant="primary"
          size="lg"
          className="flex-1"
        >
          {bien.type === "vente"
            ? "Demander une visite"
            : bien.type === "location"
            ? "Postuler"
            : "Réserver"}
        </Button>
        <Button
          onClick={handleWhatsApp}
          variant="secondary"
          size="lg"
          className="flex-1"
        >
          📱 WhatsApp
        </Button>
      </div>

      {/* Actions secondaires */}
      <div className="flex flex-wrap gap-2">
        <Button onClick={handleEmail} variant="outline" size="sm">
          ✉️ Email
        </Button>
        <Button
          onClick={() => handlePartage("whatsapp")}
          variant="outline"
          size="sm"
        >
          📤 Partager WhatsApp
        </Button>
        <Button
          onClick={() => handlePartage("facebook")}
          variant="outline"
          size="sm"
        >
          📘 Partager Facebook
        </Button>
      </div>
    </div>
  );
}

