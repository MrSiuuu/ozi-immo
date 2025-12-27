-- ============================================================================
-- OZ IMMO - SCHÉMA DE BASE DE DONNÉES COMPLET
-- ============================================================================
-- Ce fichier contient TOUT le schéma nécessaire pour l'application OZ immo
-- Exécutez-le dans l'ordre dans Supabase SQL Editor (tout d'un coup)
-- ============================================================================

-- ============================================================================
-- 1. EXTENSIONS
-- ============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 2. ENUMS (Types personnalisés)
-- ============================================================================

-- Type de bien immobilier
CREATE TYPE bien_type AS ENUM ('vente', 'location', 'sejour');

-- Statut d'un bien
CREATE TYPE bien_statut AS ENUM ('disponible', 'loue', 'vendu');

-- Type de demande
CREATE TYPE demande_type AS ENUM ('visite', 'reservation', 'candidature');

-- Statut d'une demande
CREATE TYPE demande_statut AS ENUM ('en_attente', 'traitee', 'annulee');

-- Rôle utilisateur
CREATE TYPE user_role AS ENUM ('admin', 'client');

-- Type de média
CREATE TYPE media_type AS ENUM ('photo', 'video');

-- ============================================================================
-- 3. TABLE USERS (Extension de auth.users)
-- ============================================================================
-- Cette table étend auth.users avec des informations supplémentaires
-- Un trigger crée automatiquement une entrée ici quand un user s'inscrit

CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    role user_role NOT NULL DEFAULT 'client',
    nom TEXT,
    telephone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour recherche rapide
CREATE INDEX idx_users_email ON public.users(email);
CREATE INDEX idx_users_role ON public.users(role);

-- Trigger pour mettre à jour updated_at automatiquement
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Fonction pour empêcher un utilisateur de changer son propre rôle
CREATE OR REPLACE FUNCTION prevent_role_change()
RETURNS TRIGGER AS $$
BEGIN
    -- Si l'utilisateur essaie de changer son propre rôle, lever une exception
    IF OLD.role != NEW.role AND auth.uid() = NEW.id THEN
        RAISE EXCEPTION 'Vous ne pouvez pas modifier votre propre rôle';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Supprimer les triggers s'ils existent déjà
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
DROP TRIGGER IF EXISTS prevent_users_role_change ON public.users;

-- Trigger pour updated_at
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Trigger pour empêcher le changement de rôle
CREATE TRIGGER prevent_users_role_change
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION prevent_role_change();

-- Fonction pour créer automatiquement un user dans public.users lors de l'inscription
-- Supprimer d'abord si elle existe pour éviter les conflits
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, role)
    VALUES (
        NEW.id,
        NEW.email,
        'client' -- Par défaut, tous les nouveaux users sont des clients
    )
    ON CONFLICT (id) DO NOTHING; -- Évite les erreurs si l'user existe déjà
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger sur auth.users pour créer automatiquement dans public.users
-- Supprimer le trigger s'il existe déjà avant de le créer
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- 4. TABLE BIENS (Biens immobiliers)
-- ============================================================================

CREATE TABLE public.biens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titre TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    description TEXT NOT NULL,
    type bien_type NOT NULL,
    prix NUMERIC(12, 2) NOT NULL CHECK (prix >= 0),
    ville TEXT NOT NULL,
    quartier TEXT NOT NULL,
    adresse TEXT,
    superficie NUMERIC(8, 2) CHECK (superficie > 0),
    pieces INTEGER NOT NULL CHECK (pieces > 0),
    chambres INTEGER NOT NULL CHECK (chambres > 0),
    salles_de_bain INTEGER CHECK (salles_de_bain >= 0),
    statut bien_statut NOT NULL DEFAULT 'disponible',
    premium BOOLEAN NOT NULL DEFAULT FALSE,
    en_ligne BOOLEAN NOT NULL DEFAULT FALSE,
    latitude NUMERIC(10, 8),
    longitude NUMERIC(11, 8),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_by UUID NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT
);

-- Index pour performance (filtres et recherche)
CREATE INDEX idx_biens_slug ON public.biens(slug);
CREATE INDEX idx_biens_type ON public.biens(type);
CREATE INDEX idx_biens_ville ON public.biens(ville);
CREATE INDEX idx_biens_quartier ON public.biens(quartier);
CREATE INDEX idx_biens_en_ligne ON public.biens(en_ligne) WHERE en_ligne = TRUE;
CREATE INDEX idx_biens_premium ON public.biens(premium) WHERE premium = TRUE;
CREATE INDEX idx_biens_statut ON public.biens(statut);
CREATE INDEX idx_biens_created_at ON public.biens(created_at DESC);
CREATE INDEX idx_biens_prix ON public.biens(prix);
CREATE INDEX idx_biens_created_by ON public.biens(created_by);
CREATE INDEX idx_biens_chambres ON public.biens(chambres);
CREATE INDEX idx_biens_superficie ON public.biens(superficie) WHERE superficie IS NOT NULL;

-- Trigger pour updated_at
DROP TRIGGER IF EXISTS update_biens_updated_at ON public.biens;
CREATE TRIGGER update_biens_updated_at
    BEFORE UPDATE ON public.biens
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 5. TABLE MEDIAS (Photos et vidéos des biens)
-- ============================================================================

CREATE TABLE public.medias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bien_id UUID NOT NULL REFERENCES public.biens(id) ON DELETE CASCADE,
    type media_type NOT NULL,
    url TEXT NOT NULL,
    ordre INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour performance
CREATE INDEX idx_medias_bien_id ON public.medias(bien_id);
CREATE INDEX idx_medias_ordre ON public.medias(bien_id, ordre);

-- Contrainte : maximum 10 photos par bien
DROP FUNCTION IF EXISTS check_max_photos() CASCADE;
CREATE OR REPLACE FUNCTION check_max_photos()
RETURNS TRIGGER AS $$
DECLARE
    photo_count INTEGER;
BEGIN
    IF NEW.type = 'photo' THEN
        SELECT COUNT(*) INTO photo_count
        FROM public.medias
        WHERE bien_id = NEW.bien_id AND type = 'photo';
        
        IF photo_count >= 10 THEN
            RAISE EXCEPTION 'Un bien ne peut avoir que 10 photos maximum';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS check_max_photos_trigger ON public.medias;
CREATE TRIGGER check_max_photos_trigger
    BEFORE INSERT ON public.medias
    FOR EACH ROW
    EXECUTE FUNCTION check_max_photos();

-- ============================================================================
-- 6. TABLE DEMANDES (Demandes de visite/réservation/candidature)
-- ============================================================================

CREATE TABLE public.demandes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bien_id UUID NOT NULL REFERENCES public.biens(id) ON DELETE RESTRICT,
    client_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
    type demande_type NOT NULL,
    nom TEXT NOT NULL,
    email TEXT NOT NULL,
    telephone TEXT NOT NULL,
    message TEXT,
    date_souhaitee DATE,
    statut demande_statut NOT NULL DEFAULT 'en_attente',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index pour performance
CREATE INDEX idx_demandes_bien_id ON public.demandes(bien_id);
CREATE INDEX idx_demandes_client_id ON public.demandes(client_id);
CREATE INDEX idx_demandes_statut ON public.demandes(statut);
CREATE INDEX idx_demandes_created_at ON public.demandes(created_at DESC);
CREATE INDEX idx_demandes_type ON public.demandes(type);
CREATE INDEX idx_demandes_email ON public.demandes(email);

-- Trigger pour updated_at
DROP TRIGGER IF EXISTS update_demandes_updated_at ON public.demandes;
CREATE TRIGGER update_demandes_updated_at
    BEFORE UPDATE ON public.demandes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- 7. ROW LEVEL SECURITY (RLS) - POLITIQUES DE SÉCURITÉ
-- ============================================================================

-- Activer RLS sur toutes les tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.demandes ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- 7.1 POLITIQUES USERS
-- ============================================================================

-- Les admins peuvent tout voir et modifier
DROP POLICY IF EXISTS "Admins peuvent tout faire sur users" ON public.users;
CREATE POLICY "Admins peuvent tout faire sur users"
    ON public.users
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Les users peuvent voir leur propre profil
DROP POLICY IF EXISTS "Users peuvent voir leur propre profil" ON public.users;
CREATE POLICY "Users peuvent voir leur propre profil"
    ON public.users
    FOR SELECT
    USING (auth.uid() = id);

-- Les users peuvent modifier leur propre profil (le rôle est protégé par un trigger)
DROP POLICY IF EXISTS "Users peuvent modifier leur propre profil" ON public.users;
CREATE POLICY "Users peuvent modifier leur propre profil"
    ON public.users
    FOR UPDATE
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- ============================================================================
-- 7.2 POLITIQUES BIENS
-- ============================================================================

-- Lecture publique : tout le monde peut voir les biens en ligne
DROP POLICY IF EXISTS "Lecture publique des biens en ligne" ON public.biens;
CREATE POLICY "Lecture publique des biens en ligne"
    ON public.biens
    FOR SELECT
    USING (en_ligne = TRUE);

-- Les admins peuvent tout faire sur les biens
DROP POLICY IF EXISTS "Admins peuvent tout faire sur biens" ON public.biens;
CREATE POLICY "Admins peuvent tout faire sur biens"
    ON public.biens
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================================================
-- 7.3 POLITIQUES MEDIAS
-- ============================================================================

-- Lecture publique : tout le monde peut voir les médias des biens en ligne
DROP POLICY IF EXISTS "Lecture publique des médias" ON public.medias;
CREATE POLICY "Lecture publique des médias"
    ON public.medias
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.biens
            WHERE biens.id = medias.bien_id AND biens.en_ligne = TRUE
        )
    );

-- Les admins peuvent tout faire sur les médias
DROP POLICY IF EXISTS "Admins peuvent tout faire sur medias" ON public.medias;
CREATE POLICY "Admins peuvent tout faire sur medias"
    ON public.medias
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- ============================================================================
-- 7.4 POLITIQUES DEMANDES
-- ============================================================================

-- Les admins peuvent tout voir et modifier
DROP POLICY IF EXISTS "Admins peuvent tout faire sur demandes" ON public.demandes;
CREATE POLICY "Admins peuvent tout faire sur demandes"
    ON public.demandes
    FOR ALL
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Les clients connectés peuvent voir leurs propres demandes
DROP POLICY IF EXISTS "Clients peuvent voir leurs demandes" ON public.demandes;
CREATE POLICY "Clients peuvent voir leurs demandes"
    ON public.demandes
    FOR SELECT
    USING (
        client_id IS NOT NULL AND
        client_id = auth.uid()
    );

-- Tout le monde (même non connecté) peut créer une demande
DROP POLICY IF EXISTS "Tout le monde peut créer une demande" ON public.demandes;
CREATE POLICY "Tout le monde peut créer une demande"
    ON public.demandes
    FOR INSERT
    WITH CHECK (TRUE);

-- Les clients connectés peuvent modifier leurs propres demandes (si en attente)
DROP POLICY IF EXISTS "Clients peuvent modifier leurs demandes" ON public.demandes;
CREATE POLICY "Clients peuvent modifier leurs demandes"
    ON public.demandes
    FOR UPDATE
    USING (
        client_id IS NOT NULL AND
        client_id = auth.uid() AND
        statut = 'en_attente'
    )
    WITH CHECK (
        client_id = auth.uid() AND
        statut = 'en_attente'
    );

-- ============================================================================
-- 8. FONCTIONS UTILITAIRES
-- ============================================================================

-- Fonction pour obtenir le rôle d'un user
CREATE OR REPLACE FUNCTION public.get_user_role(user_id UUID)
RETURNS user_role AS $$
DECLARE
    user_role_val user_role;
BEGIN
    SELECT role INTO user_role_val
    FROM public.users
    WHERE id = user_id;
    
    RETURN COALESCE(user_role_val, 'client'::user_role);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour vérifier si un user est admin
CREATE OR REPLACE FUNCTION public.is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.users
        WHERE id = user_id AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Fonction pour obtenir les statistiques du dashboard admin
CREATE OR REPLACE FUNCTION public.get_dashboard_stats()
RETURNS TABLE (
    total_biens BIGINT,
    biens_en_ligne BIGINT,
    biens_premium BIGINT,
    demandes_7j BIGINT,
    demandes_30j BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        (SELECT COUNT(*) FROM public.biens)::BIGINT as total_biens,
        (SELECT COUNT(*) FROM public.biens WHERE en_ligne = TRUE)::BIGINT as biens_en_ligne,
        (SELECT COUNT(*) FROM public.biens WHERE premium = TRUE)::BIGINT as biens_premium,
        (SELECT COUNT(*) FROM public.demandes WHERE created_at >= NOW() - INTERVAL '7 days')::BIGINT as demandes_7j,
        (SELECT COUNT(*) FROM public.demandes WHERE created_at >= NOW() - INTERVAL '30 days')::BIGINT as demandes_30j;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- 9. VUES UTILES (Optionnel - pour faciliter les requêtes)
-- ============================================================================

-- Vue pour les biens avec leurs médias principaux
CREATE OR REPLACE VIEW public.biens_avec_media_principal AS
SELECT 
    b.*,
    m.url as image_principale_url,
    m.ordre as image_principale_ordre
FROM public.biens b
LEFT JOIN LATERAL (
    SELECT url, ordre
    FROM public.medias
    WHERE bien_id = b.id AND type = 'photo'
    ORDER BY ordre ASC
    LIMIT 1
) m ON TRUE;

-- Vue pour les demandes avec informations du bien
CREATE OR REPLACE VIEW public.demandes_avec_bien AS
SELECT 
    d.*,
    b.titre as bien_titre,
    b.slug as bien_slug,
    b.prix as bien_prix,
    b.type as bien_type
FROM public.demandes d
LEFT JOIN public.biens b ON d.bien_id = b.id;

-- ============================================================================
-- 10. COMMENTAIRES SUR LES TABLES (Documentation)
-- ============================================================================

COMMENT ON TABLE public.users IS 'Extension de auth.users avec rôle et informations supplémentaires';
COMMENT ON TABLE public.biens IS 'Biens immobiliers (vente, location, séjour)';
COMMENT ON TABLE public.medias IS 'Photos (max 10) et vidéos (max 1) des biens';
COMMENT ON TABLE public.demandes IS 'Demandes de visite, réservation ou candidature';

COMMENT ON COLUMN public.biens.en_ligne IS 'Si FALSE, le bien n est pas visible publiquement';
COMMENT ON COLUMN public.biens.premium IS 'Bien mis en avant (premium)';
COMMENT ON COLUMN public.biens.slug IS 'URL-friendly unique (ex: appartement-3-pieces-cocody)';
COMMENT ON COLUMN public.demandes.client_id IS 'NULL si demande anonyme (sans compte)';

-- ============================================================================
-- FIN DU SCHÉMA
-- ============================================================================
-- 
-- APRÈS AVOIR EXÉCUTÉ CE SCRIPT :
-- 
-- 1. Créez votre premier user admin dans auth.users (via Supabase Auth)
-- 2. Mettez à jour public.users pour lui donner le rôle 'admin' :
-- 
--    UPDATE public.users
--    SET role = 'admin', nom = 'Administrateur'
--    WHERE email = 'votre-email@exemple.com';
-- 
--    OU si l'user n'existe pas encore dans public.users :
-- 
--    INSERT INTO public.users (id, email, role, nom)
--    VALUES (
--        'UUID_DE_L_USER_AUTH', -- Remplacez par l'UUID de l'user créé dans auth.users
--        'admin@ozimmo.ci',
--        'admin',
--        'Administrateur'
--    );
-- 
-- 3. Testez les politiques RLS en créant des biens et des demandes
-- 
-- ============================================================================

