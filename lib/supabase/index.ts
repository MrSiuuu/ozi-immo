/**
 * Export centralisé des clients Supabase
 * 
 * NOTE: Ne pas exporter le serveur depuis ici pour éviter les erreurs
 * dans les composants clients. Les Server Components doivent importer
 * directement depuis "./server"
 */

export { createClient as createBrowserClient } from "./client";
export { createAdminClient } from "./admin";

