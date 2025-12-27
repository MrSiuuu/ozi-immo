-- ============================================================================
-- OZ IMMO - CONFIGURATION SUPABASE STORAGE
-- ============================================================================
-- Ce script configure les politiques de stockage pour le bucket biens-media
-- 
-- IMPORTANT : Vous devez d'abord créer le bucket manuellement :
-- 1. Allez dans Supabase → Storage
-- 2. Cliquez sur "New bucket"
-- 3. Nom : "biens-media"
-- 4. Public bucket : OUI (pour que les photos soient accessibles publiquement)
-- 5. File size limit : 10 MB (ou plus selon vos besoins)
-- 6. Allowed MIME types : image/*, video/*
-- 
-- Ensuite, exécutez ce script pour configurer les politiques
-- ============================================================================

-- ============================================================================
-- POLITIQUES DE STOCKAGE POUR LE BUCKET "biens-media"
-- ============================================================================

-- Politique 1 : Lecture publique (tout le monde peut voir les médias)
-- Permet à n'importe qui de lire les fichiers du bucket
CREATE POLICY "Lecture publique des médias"
ON storage.objects
FOR SELECT
USING (
    bucket_id = 'biens-media' AND
    -- Vérifier que le bien associé est en ligne
    EXISTS (
        SELECT 1 FROM public.medias m
        JOIN public.biens b ON m.bien_id = b.id
        WHERE m.url LIKE '%' || storage.objects.name || '%'
        AND b.en_ligne = TRUE
    )
);

-- Politique 2 : Écriture admin uniquement (seuls les admins peuvent uploader)
-- Permet aux admins de créer/uploader des fichiers
CREATE POLICY "Admins peuvent uploader des médias"
ON storage.objects
FOR INSERT
WITH CHECK (
    bucket_id = 'biens-media' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- Politique 3 : Modification admin uniquement
-- Permet aux admins de modifier les fichiers (renommer, etc.)
CREATE POLICY "Admins peuvent modifier les médias"
ON storage.objects
FOR UPDATE
USING (
    bucket_id = 'biens-media' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid() AND role = 'admin'
    )
)
WITH CHECK (
    bucket_id = 'biens-media' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- Politique 4 : Suppression admin uniquement
-- Permet aux admins de supprimer les fichiers
CREATE POLICY "Admins peuvent supprimer les médias"
ON storage.objects
FOR DELETE
USING (
    bucket_id = 'biens-media' AND
    EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid() AND role = 'admin'
    )
);

-- ============================================================================
-- NOTES IMPORTANTES
-- ============================================================================
-- 
-- 1. Le bucket "biens-media" doit être créé AVANT d'exécuter ce script
-- 2. Le bucket doit être PUBLIC pour que les images soient accessibles
-- 3. Les politiques vérifient que :
--    - Les médias visibles publiquement sont associés à des biens en ligne
--    - Seuls les admins peuvent uploader/modifier/supprimer
-- 
-- ============================================================================

