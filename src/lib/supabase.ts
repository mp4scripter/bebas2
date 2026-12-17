import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Ambil origin-nya saja, supaya "https://xxx.supabase.co/" atau ".../rest/v1/" tetap valid.
function cleanUrl(raw: string): string {
  try {
    return new URL(raw.trim()).origin;
  } catch {
    return raw.trim().replace(/\/+$/, "");
  }
}
export const SUPABASE_URL = cleanUrl(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "");
const KEY = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim();
export const BUCKET = "gift-assets";

let client: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (!SUPABASE_URL || !KEY) {
    throw new Error("Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.");
  }
  client ??= createClient(SUPABASE_URL, KEY, { auth: { persistSession: false } });
  return client;
}

/** 10 karakter acak, tanpa huruf/angka yang mirip (0/o, 1/l/i). */
export function makeId(): string {
  const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
}

export const photoPrefix = () => `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;
