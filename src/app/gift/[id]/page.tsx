import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import GiftView from "./GiftView";
import { sanitizeGift } from "@/lib/defaults";
import { photoPrefix, SUPABASE_URL } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ada kado buat kamu 🎁",
  description: "Seseorang menyiapkan sesuatu khusus untukmu.",
  robots: { index: false, follow: false },
};

export default async function GiftPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-z0-9]{8,16}$/.test(id) || !SUPABASE_URL) notFound();

  const sb = createClient(SUPABASE_URL, (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "").trim(), {
    auth: { persistSession: false },
  });
  const { data } = await sb.rpc("get_gift", { p_id: id });
  const gift = sanitizeGift(data, photoPrefix());
  if (!gift) notFound();

  return <GiftView data={gift} />;
}
