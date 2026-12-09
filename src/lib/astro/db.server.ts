/**
 * Base de La Roulotte : table astro_consultations dans le projet Supabase « sites-frederic-barbey ».
 * Serveur uniquement : la clé secrète ne quitte jamais le serveur.
 */
import { createClient } from "@supabase/supabase-js";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
let client: any = null;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function roulotteDb(): any {
  if (client) return client;
  const url = process.env["ROULOTTE_SUPABASE_URL"] ?? process.env["SUPABASE_URL"];
  const key = process.env["ROULOTTE_SUPABASE_SERVICE_KEY"] ?? process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) throw new Error("Base de La Roulotte non configurée.");
  client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}
