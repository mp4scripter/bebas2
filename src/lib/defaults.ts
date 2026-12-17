import type { GiftData, IntroStyle, Memory } from "./types";

export const MAX_NOTES = 6;
export const MAX_PRAISES = 8;
export const DEFAULT_NOTE_COUNT = 4;
export const DEFAULT_PRAISE_COUNT = 5;

export const DEFAULT_TITLE = "Kamu hari ini";

export const DEFAULT_NOTES = [
  "Senyumnya",
  "Tatapan yang bikin aku lemah",
  "Caramu berpose, santai tapi kena banget",
  "Cahaya di matamu",
  "Rambutmu yang selalu pas",
  "Detail kecil yang cuma aku yang sadar",
];

export const DEFAULT_PRAISES = [
  "Cantik, tapi bukan cuma soal muka.",
  "Aura kamu bikin orang di sekitarmu ikut tenang.",
  "Kamu bikin hal biasa kelihatan istimewa.",
  "Fotonya bagus, tapi aslinya jauh lebih bagus.",
  "Kamu tahu cara bikin hariku jadi lebih ringan.",
  "Senyum itu, curang banget.",
  "Kamu pantas dapat semua hal baik.",
  "Kalau ini galeri, kamu karya favoritku.",
];

export const DEFAULT_LEAD = "Aku sayang caramu hadir. Caramu cerita. Caramu peduli.";

export const DEFAULT_LETTER = `Sayang,

Aku tahu awalnya ini cuma tentang PAP kamu. Tapi makin lama aku lihat, yang bikin aku betah bukan cuma fotonya, tapi kamu yang ada di baliknya.

Terima kasih sudah jadi kamu. Jangan pernah ragu soal itu.

Selalu sayang,
Aku`;

export const EXAMPLE_PHOTO_NOTE = "Foto PAP-nya muncul di sini 🫣";

export type EditorContent = {
  title: string;
  noteCount: number;
  notes: string[]; // panjang MAX_NOTES
  praiseCount: number;
  praises: string[]; // panjang MAX_PRAISES
  lead: string;
  letter: string;
  waOn: boolean;
  waNumber: string;
  introStyle: IntroStyle;
  introLine: string;
  coupons: string[];
  memories: (Omit<Memory, "photoUrl"> & { photo?: Upload })[];
  secret: string;
  song: Upload | null;
  songTitle: string;
  songArtist: string;
};
export type Upload = { url: string; blob: Blob };

export const emptyContent = (): EditorContent => ({
  title: "",
  noteCount: DEFAULT_NOTE_COUNT,
  notes: Array(MAX_NOTES).fill(""),
  praiseCount: DEFAULT_PRAISE_COUNT,
  praises: Array(MAX_PRAISES).fill(""),
  lead: "",
  letter: "",
  waOn: false,
  waNumber: "",
  introStyle: "meteor",
  introLine: "",
  coupons: Array(6).fill(""),
  memories: [{ title: "", date: "", story: "" }, { title: "", date: "", story: "" }],
  secret: "",
  song: null,
  songTitle: "",
  songArtist: "",
});

/** "0812-3456 789" / "+62 812…" / "812…" → "62812…". null kalau tidak valid. */
export function normalizeWhatsApp(input: string): string | null {
  let d = input.replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  if (d.length < 9 || d.length > 15) return null;
  return d;
}

/** Kolom kosong → pakai bawaan. */
export function resolveGift(c: EditorContent, photoUrl: string): GiftData {
  const pick = (arr: string[], defaults: string[], n: number) =>
    Array.from({ length: n }, (_, i) => arr[i].trim() || defaults[i]);
  return {
    v: 1,
    photoUrl,
    title: c.title.trim() || DEFAULT_TITLE,
    notes: pick(c.notes, DEFAULT_NOTES, c.noteCount),
    praises: pick(c.praises, DEFAULT_PRAISES, c.praiseCount),
    lead: c.lead.trim() || DEFAULT_LEAD,
    letter: c.letter.trim() || DEFAULT_LETTER,
    whatsapp: c.waOn ? normalizeWhatsApp(c.waNumber) : null,
    memories: c.memories
      .filter((m) => m.title.trim() || m.story.trim() || m.photo)
      .map((m) => ({ title: m.title.trim(), date: m.date.trim(), story: m.story.trim(), photoUrl: m.photo?.url })),
    secret: c.secret.trim(),
    song: c.song ? { url: c.song.url, title: c.songTitle.trim(), artist: c.songArtist.trim() } : undefined,
    intro: { style: c.introStyle, line: c.introLine.trim() },
    coupons: c.coupons.map((x) => x.trim()).filter(Boolean),
  };
}

/** Rapikan data dari DB sebelum dirender (data bisa dibuat siapa pun). */
export function sanitizeGift(raw: unknown, allowedPhotoPrefix: string): GiftData | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");
  const list = (v: unknown, max: number, len: number) =>
    Array.isArray(v) ? v.slice(0, max).map((x) => str(x, len)).filter(Boolean) : [];

  const photoUrl = str(r.photoUrl, 500);
  if (!photoUrl.startsWith(allowedPhotoPrefix)) return null;
  const notes = list(r.notes, MAX_NOTES, 200);
  const praises = list(r.praises, MAX_PRAISES, 400);
  if (!notes.length || !praises.length) return null;
  const wa = typeof r.whatsapp === "string" && /^\d{9,15}$/.test(r.whatsapp) ? r.whatsapp : null;

  const intro = r.intro as Record<string, unknown> | undefined;

  return {
    v: 1,
    photoUrl,
    intro:
      intro && typeof intro === "object"
        ? {
            style: intro.style === "petals" || intro.style === "stars" ? intro.style : "meteor",
            line: str(intro.line, 160),
          }
        : undefined,
    coupons: list(r.coupons, 6, 80),
    memories: (Array.isArray(r.memories) ? r.memories.slice(0, 5) : []).map((x) => {
      const m = (x ?? {}) as Record<string, unknown>;
      const url = str(m.photoUrl, 500);
      return {
        title: str(m.title, 60),
        date: str(m.date, 40),
        story: str(m.story, 300),
        photoUrl: url.startsWith(allowedPhotoPrefix) ? url : undefined,
      };
    }),
    secret: str(r.secret, 200),
    song: (() => {
      const s = (r.song ?? {}) as Record<string, unknown>;
      const url = str(s.url, 500);
      return url.startsWith(allowedPhotoPrefix) ? { url, title: str(s.title, 60), artist: str(s.artist, 60) } : undefined;
    })(),
    title: str(r.title, 80) || DEFAULT_TITLE,
    notes,
    praises,
    lead: str(r.lead, 400) || DEFAULT_LEAD,
    letter: str(r.letter, 5000) || DEFAULT_LETTER,
    whatsapp: wa,
  };
}
