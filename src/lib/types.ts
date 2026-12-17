/** Isi kado final yang disimpan di Supabase dan dibaca penerima. */
export type GiftData = {
  v: 1;
  photoUrl: string;
  title: string;
  notes: string[];
  praises: string[];
  lead: string;
  letter: string;
  /** Nomor WhatsApp format internasional tanpa "+", mis. 62812xxxxxxx. null = tombol tidak muncul. */
  whatsapp: string | null;
  /** Opsional: kado lama tidak punya field ini. */
  intro?: { style: IntroStyle; line: string };
  coupons?: string[];
  memories?: Memory[];
  secret?: string;
  song?: Song;
};

export type IntroStyle = "meteor" | "petals" | "stars";
export type Memory = { title: string; date: string; story: string; photoUrl?: string };
export type Song = { url: string; title: string; artist: string };
export type Stage = "intro" | "gallery" | "notes" | "praise" | "memory" | "coupon" | "letter" | "secret";

export const STAGES: Stage[] = ["intro", "gallery", "notes", "praise", "memory", "coupon", "letter", "secret"];

/** Sama seperti GiftData, tapi foto boleh belum ada (dipakai pratinjau di editor). */
export type PreviewData = Omit<GiftData, "photoUrl"> & { photoUrl: string | null };
