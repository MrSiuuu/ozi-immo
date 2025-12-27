-- ============================================================================
-- OZ IMMO - CORRECTION RÉCURSION INFINIE DANS LES POLITIQUES RLS
-- ============================================================================
-- Ce script corrige uniquement les politiques RLS qui causent une récursion infinie
-- Exécutez ce script APRÈS avoir exécuté schema-complet.sql
-- 
-- Problème : Les politiques RLS faisaient un SELECT sur public.users pour vérifier
--            le rôle admin, ce qui créait une récursion infinie sur la table users.
-- 
-- Solution : Utiliser la fonction is_admin() avec SECURITY DEFINER qui contourne RLS
-- ============================================================================

-- Vérifier que la fonction is_admin existe (elle devrait déjà exister)
-- Si elle n'existe pas, elle sera créée
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users
        WHERE id = user_id AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- CORRECTION DES POLITIQUES RLS
-- ============================================================================

-- 1. CORRECTION POLITIQUE SUR USERS (récursion infinie)
-- Supprimer l'ancienne politique problématique
DROP POLICY IF EXISTS "Admins peuvent tout faire sur users" ON public.users;

-- Créer la nouvelle politique utilisant la fonction is_admin()
CREATE POLICY "Admins peuvent tout faire sur users"
    ON public.users
    FOR ALL
    USING (is_admin(auth.uid()));

-- 2. CORRECTION POLITIQUE SUR BIENS (optimisation)
DROP POLICY IF EXISTS "Admins peuvent tout faire sur biens" ON public.biens;

CREATE POLICY "Admins peuvent tout faire sur biens"
    ON public.biens
    FOR ALL
    USING (is_admin(auth.uid()));

-- 3. CORRECTION POLITIQUE SUR MEDIAS (optimisation)
DROP POLICY IF EXISTS "Admins peuvent tout faire sur medias" ON public.medias;

CREATE POLICY "Admins peuvent tout faire sur medias"
    ON public.medias
    FOR ALL
    USING (is_admin(auth.uid()));

-- 4. CORRECTION POLITIQUE SUR DEMANDES (optimisation)
DROP POLICY IF EXISTS "Admins peuvent tout faire sur demandes" ON public.demandes;

CREATE POLICY "Admins peuvent tout faire sur demandes"
    ON public.demandes
    FOR ALL
    USING (is_admin(auth.uid()));

-- ============================================================================
-- VÉRIFICATION
-- ============================================================================
-- Après avoir exécuté ce script, testez :
-- 1. Connexion en tant qu'admin → devrait fonctionner
-- 2. Connexion en tant que client → devrait fonctionner
-- 3. Plus d'erreur "infinite recursion detected"
-- ============================================================================

