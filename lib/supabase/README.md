# Configuration Supabase

## Variables d'environnement requises

Créez un fichier `.env.local` à la racine du projet avec :

```env
NEXT_PUBLIC_SUPABASE_URL=votre_url_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_anon_key
SUPABASE_SERVICE_ROLE_KEY=votre_service_role_key
```

## Où trouver ces valeurs ?

1. Allez sur https://supabase.com
2. Connectez-vous à votre projet
3. Allez dans **Settings** > **API**
4. Copiez :
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (⚠️ gardez-la secrète !)

## Clients disponibles

### `createBrowserClient()` - Côté client
Utilisé dans les composants React côté client (useEffect, event handlers, etc.)

```typescript
import { createBrowserClient } from "@/lib/supabase";

const supabase = createBrowserClient();
```

### `createServerClient()` - Côté serveur
Utilisé dans les Server Components et Server Actions

```typescript
import { createServerClient } from "@/lib/supabase";

const supabase = await createServerClient();
```

### `createAdminClient()` - Admin (service role)
⚠️ **UNIQUEMENT côté serveur** - Bypass les RLS

```typescript
import { createAdminClient } from "@/lib/supabase";

const supabase = createAdminClient();
```

## Sécurité

- ⚠️ **NE JAMAIS** exposer `SUPABASE_SERVICE_ROLE_KEY` côté client
- ⚠️ Utiliser `createAdminClient()` uniquement dans Server Actions ou API Routes
- ✅ Utiliser les RLS (Row Level Security) pour protéger vos données
- ✅ Utiliser `createBrowserClient()` ou `createServerClient()` pour les opérations normales

