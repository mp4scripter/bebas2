"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Section from "./Section";
import Bloom from "@/components/gift/Bloom";
import PhotoField, { type Photo } from "./PhotoField";
import GiftOverlay from "./GiftOverlay";
import PublishDialog from "./PublishDialog";
import { Divider, Hint, Label, NextButton, PreviewButton, Toggle, inputCls } from "./fields";
import GiftPlayer from "@/components/gift/GiftPlayer";
import {
  MAX_NOTES,
  MAX_PRAISES,
  emptyContent,
  normalizeWhatsApp,
  resolveGift,
  type EditorContent,
} from "@/lib/defaults";
import { BUCKET, getSupabase, makeId } from "@/lib/supabase";
import type { PreviewData, Stage } from "@/lib/types";

type SectionId = "memory" | "secret" | "song" | "intro" | "pap" | "notes" | "praise" | "coupon" | "letter";

const ORDER: SectionId[] = ["intro", "pap", "notes", "praise", "memory", "coupon", "letter", "secret", "song"];
const REQUIRED: SectionId[] = ["pap", "notes", "praise", "letter"];
const STAGE_OF: Record<SectionId, Stage> = { memory: "memory", secret: "secret", song: "gallery", intro: "intro", coupon: "coupon", pap: "gallery", notes: "notes", praise: "praise", letter: "letter" };

const META: Record<SectionId, { title: string; subtitle: string }> = {
  intro: { title: "Pembuka", subtitle: "Animasi kecil sebelum galerinya." },
  coupon: { title: "Kupon janji", subtitle: "Janji yang bisa dia klaim." },
  memory: { title: "Kenangan", subtitle: "Momen kalian, ditempel seperti scrapbook." },
  secret: { title: "Pesan rahasia", subtitle: "Digesek untuk dibuka, setelah surat." },
  song: { title: "Lagu", subtitle: "Menemani dari ketukan pertama." },
  pap: { title: "PAP-nya", subtitle: "Foto PAP yang mau kamu puji — inti dari seluruh galerinya." },
  notes: { title: "Hal kecil yang kamu notice", subtitle: "Catatan-catatan kecil yang muncul waktu fotonya diketuk." },
  praise: { title: "Kartu pujian", subtitle: "Kalau harus jelasin dia hari ini, kamu bilang apa?" },
  letter: { title: "Surat penutup", subtitle: "Bagian paling jujur, disimpan di akhir." },
};

const NOTE_PLACEHOLDERS = ["mis. senyumnya", "mis. tatapan yang bikin aku lemah"];
const PRAISE_PLACEHOLDERS = ["mis. Cantik, tapi bukan cuma soal muka."];

function useIsDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(min-width: 1024px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 1024px)").matches,
    () => true,
  );
}

type Play = { kind: "full" } | { kind: "stage"; stage: Stage } | null;

export default function Editor() {
  const isDesktop = useIsDesktop();
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [c, setC] = useState<EditorContent>(emptyContent);
  const [confirmed, setConfirmed] = useState<Record<SectionId, boolean>>({ memory: false, secret: false, song: false, intro: false, coupon: false, pap: false, notes: false, praise: false, letter: false });
  const [open, setOpen] = useState<Record<SectionId, boolean>>({ memory: false, secret: false, song: false, intro: false, coupon: false, pap: true, notes: false, praise: false, letter: false });
  const [focus, setFocus] = useState<SectionId>("pap");
  const [play, setPlay] = useState<Play>(null);
  const [paneVisible, setPaneVisible] = useState(true);
  const [papError, setPapError] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [giftUrl, setGiftUrl] = useState("");

  const set = <K extends keyof EditorContent>(k: K, v: EditorContent[K]) => setC((p) => ({ ...p, [k]: v }));
  const setAt = (k: "notes" | "praises", i: number, v: string) =>
    setC((p) => ({ ...p, [k]: p[k].map((x, j) => (j === i ? v : x)) }));

  // ---- status tiap bagian ----
  const waValid = !c.waOn || normalizeWhatsApp(c.waNumber) !== null;
  const notesBlank = !c.notes.slice(0, c.noteCount).some((t) => t.trim());
  const praisesBlank = !c.praises.slice(0, c.praiseCount).some((t) => t.trim());
  const letterBlank = !c.lead.trim() && !c.letter.trim() && !c.waOn;

  const couponCount = c.coupons.filter((t) => t.trim()).length;
  const [fileError, setFileError] = useState("");
  const setMemory = (i: number, patch: Partial<EditorContent["memories"][number]>) =>
    setC((p) => ({ ...p, memories: p.memories.map((m, j) => (j === i ? { ...m, ...patch } : m)) }));
  const pickPhoto = async (i: number, file?: File) => {
    if (!file) return;
    setFileError("");
    try {
      if (file.size > 15 * 1024 * 1024) throw new Error();
      const img = await createImageBitmap(file);
      const k = Math.min(1, 1080 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * k);
      canvas.height = Math.round(img.height * k);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => blob && setMemory(i, { photo: { blob, url: URL.createObjectURL(blob) } }), "image/jpeg", 0.82);
    } catch {
      setFileError("Fotonya tidak bisa dipakai (maks 15 MB, JPG/PNG).");
    }
  };
  const pickSong = (file?: File) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024 || !/\.(mp3|m4a)$/i.test(file.name)) return setFileError("Pakai file mp3/m4a maksimal 5 MB.");
    setFileError("");
    set("song", { blob: file, url: URL.createObjectURL(file) });
  };
  const done: Record<SectionId, boolean> = {
    memory: confirmed.memory || c.memories.some((m) => m.title || m.story || m.photo),
    secret: confirmed.secret || !!c.secret.trim(),
    song: confirmed.song || !!c.song,
    intro: confirmed.intro || !!c.introLine.trim(),
    coupon: confirmed.coupon || couponCount > 0,
    pap: !!photo,
    notes: confirmed.notes || !notesBlank,
    praise: confirmed.praise || !praisesBlank,
    letter: (confirmed.letter || !letterBlank) && waValid,
  };
  const remaining = REQUIRED.filter((id) => !done[id]);
  const doneCount = REQUIRED.length - remaining.length;

  const right: Record<SectionId, string> = {
    memory: "opsional",
    secret: "opsional",
    song: c.song ? "lagu siap" : "opsional",
    intro: "opsional",
    coupon: couponCount ? `${couponCount} kupon` : "opsional",
    pap: photo ? "foto siap" : "1 wajib",
    notes: notesBlank ? "pakai contoh" : `${c.noteCount} catatan`,
    praise: praisesBlank ? "pakai contoh" : `${c.praiseCount} kartu`,
    letter: letterBlank ? "pakai contoh" : "diisi sendiri",
  };

  const previewData: PreviewData = useMemo(() => {
    const r = resolveGift(c, photo?.url ?? "");
    return { ...r, photoUrl: photo?.url ?? null };
  }, [c, photo]);

  // ---- navigasi antar bagian ----
  const scrollTo = (id: SectionId) =>
    setTimeout(() => document.getElementById(`sec-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 320);

  const openOnly = (id: SectionId, from?: SectionId) => {
    setOpen((o) => ({ ...o, ...(from ? { [from]: false } : {}), [id]: true }));
    setFocus(id);
    scrollTo(id);
  };

  const goNext = (from: SectionId) => {
    if (from === "pap" && !photo) {
      setPapError("Tambahkan foto PAP-nya dulu, ya.");
      return;
    }
    const idx = ORDER.indexOf(from);
    setConfirmed((p) => ({ ...p, [from]: true }));
    const next = ORDER[idx + 1];
    if (next) openOnly(next, from);
    else setOpen((o) => ({ ...o, [from]: false }));
  };

  const finishLetter = () => {
    if (!waValid) return;
    setConfirmed((p) => ({ ...p, letter: true }));
    setOpen((o) => ({ ...o, letter: false }));
  };

  const toggle = (id: SectionId) => {
    setOpen((o) => ({ ...o, [id]: !o[id] }));
    setFocus(id);
  };

  const showStage = (id: SectionId) => setPlay({ kind: "stage", stage: STAGE_OF[id] });

  // ---- terbitkan ----
  const publish = async () => {
    if (remaining.length) return openOnly(remaining[0]);
    if (!photo || publishing) return;
    setPublishing(true);
    setPublishError("");
    try {
      const sb = getSupabase();
      const id = makeId();
      const path = `${id}/photo.jpg`;
      const up = await sb.storage.from(BUCKET).upload(path, photo.blob, {
        contentType: "image/jpeg",
        cacheControl: "31536000",
      });
      if (up.error) throw up.error;
      const { data: pub } = sb.storage.from(BUCKET).getPublicUrl(path);
      const put = async (name: string, blob: Blob, contentType: string) => {
        const res = await sb.storage.from(BUCKET).upload(`${id}/${name}`, blob, { contentType, cacheControl: "31536000" });
        if (res.error) throw res.error;
        return sb.storage.from(BUCKET).getPublicUrl(`${id}/${name}`).data.publicUrl;
      };
      const memories = await Promise.all(
        c.memories.map(async (m, i) =>
          m.photo ? { ...m, photo: { ...m.photo, url: await put(`memory-${i + 1}.jpg`, m.photo.blob, "image/jpeg") } } : m,
        ),
      );
      let song = c.song;
      if (song) {
        const m4a = /mp4|m4a/.test(song.blob.type);
        song = { ...song, url: await put(m4a ? "song.m4a" : "song.mp3", song.blob, m4a ? "audio/mp4" : "audio/mpeg") };
      }
      const ins = await sb.from("gifts").insert({ id, data: resolveGift({ ...c, memories, song }, pub.publicUrl) });
      if (ins.error) throw ins.error;
      setGiftUrl(`${window.location.origin}/gift/${id}`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : (e as { message?: string })?.message;
      setPublishError(msg || "Gagal menerbitkan kado. Coba lagi sebentar lagi.");
    } finally {
      setPublishing(false);
    }
  };

  const overlayOpen = play && (play.kind === "full" || !isDesktop);
  const paneStage: Stage = STAGE_OF[focus];
  const paneStagePlaying = isDesktop && play?.kind === "stage" ? play.stage : null;

  return (
    <div className="min-h-dvh">
      <div className="mx-auto flex max-w-[1400px]">
        {/* ---------- kolom editor ---------- */}
        <main className={`w-full px-4 pb-36 pt-8 sm:px-8 ${paneVisible ? "lg:w-[52%]" : "lg:mx-auto lg:max-w-2xl"}`}>
          <header className="relative mb-6">
            <Bloom className="absolute right-0 top-0 h-16 w-16 opacity-80" />
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rose">Kado digital</p>
            <h1 className="mt-2 font-serif text-[34px] font-medium leading-tight">Bikin kado buat dia</h1>
            <p className="mt-1 text-sm text-ink-soft">Isi bagian di bawah, lalu terbitkan jadi satu link.</p>
          </header>

          <div className="space-y-3">
            <Section id="intro" {...META.intro} right={right.intro} done={done.intro} open={open.intro} onToggle={() => toggle("intro")} onFocus={() => setFocus("intro")}>
              <div>
                <Label htmlFor="introStyle">Gaya animasi</Label>
                <select id="introStyle" className={inputCls} value={c.introStyle} onChange={(e) => set("introStyle", e.target.value as EditorContent["introStyle"])}>
                  <option value="meteor">Meteor Mekar</option>
                  <option value="petals">Kelopak Jatuh</option>
                  <option value="stars">Bintang Berkilau</option>
                </select>
              </div>
              <div>
                <Label htmlFor="introLine">Kalimat pembuka (opsional)</Label>
                <input id="introLine" className={inputCls} maxLength={120} placeholder="Ada sesuatu buat kamu." value={c.introLine} onChange={(e) => set("introLine", e.target.value)} />
              </div>
              <PreviewButton onClick={() => showStage("intro")} />
              <NextButton label="Lanjut ke PAP-nya" onClick={() => goNext("intro")} />
            </Section>

            {/* ===== PAP-nya ===== */}
            <Section
              id="pap"
              {...META.pap}
              right={right.pap}
              done={done.pap}
              open={open.pap}
              onToggle={() => toggle("pap")}
              onFocus={() => setFocus("pap")}
            >
              <div>
                <Label>
                  Foto PAP-nya <span className="text-rose">*</span>
                </Label>
                <PhotoField
                  photo={photo}
                  onChange={(p) => {
                    setPhoto(p);
                    setPapError("");
                  }}
                />
                <Hint>
                  Foto yang dia kirim (atau foto dia yang paling kamu suka). Tampil di bingkai museum 4:5 — ada langkah crop biar pas.
                </Hint>
                {papError && <Hint error>{papError}</Hint>}
              </div>
              <div>
                <Label htmlFor="title">Judul karyanya (opsional)</Label>
                <input
                  id="title"
                  className={inputCls}
                  placeholder="mis. Kamu hari ini"
                  maxLength={60}
                  value={c.title}
                  onChange={(e) => set("title", e.target.value)}
                />
                <Hint>Judul di label museum bawah bingkai. Kosongkan = “Kamu hari ini”.</Hint>
              </div>
              <PreviewButton onClick={() => showStage("pap")} />
              <NextButton label="Lanjut ke Hal kecil yang kamu notice" onClick={() => goNext("pap")} />
            </Section>

            {/* ===== Hal kecil ===== */}
            <Section
              id="notes"
              {...META.notes}
              right={right.notes}
              done={done.notes}
              open={open.notes}
              onToggle={() => toggle("notes")}
              onFocus={() => setFocus("notes")}
            >
              <div>
                <Label htmlFor="noteCount">Jumlah catatan kecil</Label>
                <select
                  id="noteCount"
                  className={inputCls}
                  value={c.noteCount}
                  onChange={(e) => set("noteCount", Number(e.target.value))}
                >
                  {Array.from({ length: MAX_NOTES }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} catatan
                    </option>
                  ))}
                </select>
                <Hint>Titik glow di fotonya menyesuaikan. Maksimal {MAX_NOTES}.</Hint>
              </div>
              {Array.from({ length: c.noteCount }, (_, i) => (
                <div key={i} className="space-y-3">
                  <Divider>
                    Catatan {i + 1}
                    {i > 0 && " (opsional)"}
                  </Divider>
                  <div>
                    <Label htmlFor={`note-${i}`}>Catatan kecil {i + 1}</Label>
                    <input
                      id={`note-${i}`}
                      className={inputCls}
                      placeholder={NOTE_PLACEHOLDERS[i] ?? "hal kecil yang kamu suka dari foto ini…"}
                      maxLength={80}
                      value={c.notes[i]}
                      onChange={(e) => setAt("notes", i, e.target.value)}
                    />
                    {i === 0 && (
                      <Hint>
                        Muncul sebagai titik glow di atas fotonya — diketuk penerima satu-satu. Kosongkan = pakai catatan bawaan.
                      </Hint>
                    )}
                  </div>
                </div>
              ))}
              <PreviewButton onClick={() => showStage("notes")} />
              <NextButton label="Lanjut ke Kartu pujian" onClick={() => goNext("notes")} />
            </Section>

            {/* ===== Kartu pujian ===== */}
            <Section
              id="praise"
              {...META.praise}
              right={right.praise}
              done={done.praise}
              open={open.praise}
              onToggle={() => toggle("praise")}
              onFocus={() => setFocus("praise")}
            >
              <div>
                <Label htmlFor="praiseCount">Jumlah kartu pujian</Label>
                <select
                  id="praiseCount"
                  className={inputCls}
                  value={c.praiseCount}
                  onChange={(e) => set("praiseCount", Number(e.target.value))}
                >
                  {Array.from({ length: MAX_PRAISES }, (_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} kartu
                    </option>
                  ))}
                </select>
                <Hint>Kartunya menyesuaikan. Maksimal {MAX_PRAISES}.</Hint>
              </div>
              {Array.from({ length: c.praiseCount }, (_, i) => (
                <div key={i} className="space-y-3">
                  <Divider>
                    Kartu {i + 1}
                    {i > 0 && " (opsional)"}
                  </Divider>
                  <div>
                    <Label htmlFor={`praise-${i}`}>Kartu pujian {i + 1}</Label>
                    <textarea
                      id={`praise-${i}`}
                      rows={3}
                      className={`${inputCls} resize-none`}
                      placeholder={PRAISE_PLACEHOLDERS[i] ?? "satu kalimat pujian versi kamu…"}
                      maxLength={200}
                      value={c.praises[i]}
                      onChange={(e) => setAt("praises", i, e.target.value)}
                    />
                    {i === 0 && (
                      <Hint>Tampil sebagai kartu label museum yang dibuka satu-satu. Kosongkan = pakai pujian bawaan.</Hint>
                    )}
                  </div>
                </div>
              ))}
              <PreviewButton onClick={() => showStage("praise")} />
              <NextButton label="Lanjut ke Kenangan" onClick={() => goNext("praise")} />
            </Section>

            <Section id="memory" {...META.memory} right={right.memory} done={done.memory} open={open.memory} onToggle={() => toggle("memory")} onFocus={() => setFocus("memory")}>
              {c.memories.map((m, i) => (
                <div key={i} className="space-y-2">
                  <Divider>Momen {i + 1}</Divider>
                  <input aria-label={`Judul momen ${i + 1}`} className={inputCls} maxLength={60} placeholder="Judul, mis. Kencan pertama" value={m.title} onChange={(e) => setMemory(i, { title: e.target.value })} />
                  <input aria-label={`Waktu momen ${i + 1}`} className={inputCls} maxLength={40} placeholder="Kapan, mis. Maret lalu" value={m.date} onChange={(e) => setMemory(i, { date: e.target.value })} />
                  <textarea aria-label={`Cerita momen ${i + 1}`} className={`${inputCls} resize-none`} rows={2} maxLength={300} placeholder="Cerita singkatnya…" value={m.story} onChange={(e) => setMemory(i, { story: e.target.value })} />
                  <input aria-label={`Foto momen ${i + 1}`} type="file" accept="image/*" className="w-full text-xs" onChange={(e) => pickPhoto(i, e.target.files?.[0])} />
                  {m.photo && <Hint>Foto siap ✓</Hint>}
                </div>
              ))}
              {c.memories.length < 5 && (
                <button type="button" className="text-sm font-semibold text-rose" onClick={() => set("memories", [...c.memories, { title: "", date: "", story: "" }])}>+ Tambah momen</button>
              )}
              {fileError && <Hint error>{fileError}</Hint>}
              <PreviewButton onClick={() => showStage("memory")} />
              <NextButton label="Lanjut ke Kupon janji" onClick={() => goNext("memory")} />
            </Section>

            <Section id="coupon" {...META.coupon} right={right.coupon} done={done.coupon} open={open.coupon} onToggle={() => toggle("coupon")} onFocus={() => setFocus("coupon")}>
              {c.coupons.map((v, i) => (
                <div key={i}>
                  <Label htmlFor={`coupon-${i}`}>Kupon {i + 1}</Label>
                  <input
                    id={`coupon-${i}`}
                    className={inputCls}
                    maxLength={60}
                    placeholder={["Kupon peluk 10 menit", "Kupon traktir makan", "Kupon didengerin curhat"][i] ?? "kupon lain…"}
                    value={v}
                    onChange={(e) => set("coupons", c.coupons.map((x, j) => (j === i ? e.target.value : x)))}
                  />
                </div>
              ))}
              <Hint>Disarankan 3–6 kupon. Kosong semua = dilewati.</Hint>
              {!c.waOn && <Hint error>WhatsApp mati: klaim cuma jadi stempel dan tidak sampai ke kamu. Nyalakan di Surat penutup.</Hint>}
              <PreviewButton onClick={() => showStage("coupon")} />
              <NextButton label="Lanjut ke Surat penutup" onClick={() => goNext("coupon")} />
            </Section>

            {/* ===== Surat penutup ===== */}
            <Section
              id="letter"
              {...META.letter}
              right={right.letter}
              done={done.letter}
              open={open.letter}
              onToggle={() => toggle("letter")}
              onFocus={() => setFocus("letter")}
            >
              <div>
                <Label htmlFor="lead">“Tapi kamu bukan cuma cantik…” (opsional)</Label>
                <textarea
                  id="lead"
                  rows={3}
                  className={`${inputCls} resize-none`}
                  placeholder="Aku sayang caramu hadir. Caramu cerita. Caramu peduli…"
                  maxLength={300}
                  value={c.lead}
                  onChange={(e) => set("lead", e.target.value)}
                />
                <Hint>Bagian pelan sebelum surat — alasan kamu sayang dia di luar fisik. Kosongkan untuk pakai versi bawaan.</Hint>
              </div>
              <div>
                <Label htmlFor="letter">Isi surat terakhir (opsional)</Label>
                <textarea
                  id="letter"
                  rows={5}
                  className={`${inputCls} resize-none`}
                  placeholder={"Sayang,\n\nAku tahu awalnya ini cuma tentang PAP kamu…"}
                  maxLength={3000}
                  value={c.letter}
                  onChange={(e) => set("letter", e.target.value)}
                />
                <Hint>Pisahkan paragraf dengan baris kosong. Kosongkan untuk pakai surat bawaan.</Hint>
              </div>
              <div>
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="wa-toggle">Penerima bisa balas lewat WhatsApp</Label>
                  <span id="wa-toggle" className="-mt-1.5">
                    <Toggle checked={c.waOn} onChange={(v) => set("waOn", v)} label="Penerima bisa balas lewat WhatsApp" />
                  </span>
                </div>
                <Hint>
                  Nyala: isi nomor WhatsApp-mu di bawah, balasannya langsung sampai ke kamu. Mati: tombol WhatsApp-nya tidak muncul di kado.
                </Hint>
              </div>
              {c.waOn && (
                <div>
                  <Label htmlFor="wa">Nomor WhatsApp-mu</Label>
                  <input
                    id="wa"
                    type="tel"
                    inputMode="tel"
                    className={inputCls}
                    placeholder="mis. 0812 3456 7890"
                    maxLength={20}
                    value={c.waNumber}
                    onChange={(e) => set("waNumber", e.target.value)}
                  />
                  {c.waNumber && !normalizeWhatsApp(c.waNumber) ? (
                    <Hint error>Nomornya kurang pas — cek lagi, ya.</Hint>
                  ) : (
                    <Hint>Nomor ini ikut tersimpan di kado, jadi penerima bisa melihatnya.</Hint>
                  )}
                </div>
              )}
              <PreviewButton onClick={() => showStage("letter")} />
              <button
                type="button"
                onClick={finishLetter}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-ink px-4 py-3.5 text-sm font-semibold text-white transition active:scale-[0.99]"
              >
                Selesai <span className="text-gold">✓</span>
              </button>
            </Section>
            <Section id="secret" {...META.secret} right={right.secret} done={done.secret} open={open.secret} onToggle={() => toggle("secret")} onFocus={() => setFocus("secret")}>
              <div>
                <Label htmlFor="secret">Pesan rahasia</Label>
                <textarea id="secret" rows={3} className={`${inputCls} resize-none`} maxLength={140} placeholder="mis. Aku udah siapin kejutan buat Sabtu." value={c.secret} onChange={(e) => set("secret", e.target.value)} />
              </div>
              <PreviewButton onClick={() => showStage("secret")} />
              <NextButton label="Lanjut ke Lagu" onClick={() => goNext("secret")} />
            </Section>

            <Section id="song" {...META.song} right={right.song} done={done.song} open={open.song} onToggle={() => toggle("song")} onFocus={() => setFocus("song")}>
              <div>
                <Label htmlFor="song">File lagu (mp3/m4a, maks 5 MB)</Label>
                <input id="song" type="file" accept=".mp3,.m4a,audio/mpeg,audio/mp4" className="w-full text-xs" onChange={(e) => pickSong(e.target.files?.[0])} />
                {fileError && <Hint error>{fileError}</Hint>}
              </div>
              <input aria-label="Judul lagu" className={inputCls} maxLength={60} placeholder="Judul lagu (opsional)" value={c.songTitle} onChange={(e) => set("songTitle", e.target.value)} />
              <input aria-label="Artis" className={inputCls} maxLength={60} placeholder="Artis (opsional)" value={c.songArtist} onChange={(e) => set("songArtist", e.target.value)} />
              <PreviewButton onClick={() => setPlay({ kind: "full" })} />
              
            </Section>

          </div>
        </main>

        {/* ---------- kolom pratinjau (desktop) ---------- */}
        {paneVisible && (
          <aside className="sticky top-0 hidden h-[calc(100dvh-72px)] w-[48%] border-l border-line lg:block">
            <div className="absolute left-3 top-3 z-10 flex items-center gap-2">
              <span className="rounded-full bg-white/70 px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-ink-soft backdrop-blur">
                Pratinjau · {paneStagePlaying ? "sedang dimainkan" : "gambar diam"}
              </span>
              {paneStagePlaying && (
                <button
                  type="button"
                  onClick={() => setPlay(null)}
                  className="rounded-full bg-white/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-rose backdrop-blur"
                >
                  ✕ Gambar diam
                </button>
              )}
            </div>
            {paneStagePlaying ? (
              <GiftPlayer key={`play-${paneStagePlaying}`} data={previewData} only={paneStagePlaying} />
            ) : (
              <GiftPlayer key={`still-${paneStage}`} data={previewData} only={paneStage} still />
            )}
          </aside>
        )}
      </div>

      {/* ---------- bar bawah ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur">
        {publishError && (
          <div className="border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700">
            {publishError}{" "}
            <button type="button" className="font-semibold underline" onClick={() => setPublishError("")}>
              Tutup
            </button>
          </div>
        )}
        <div className="mx-auto flex h-[72px] max-w-[1400px] items-center">
          <div className="flex w-full items-center gap-3 px-4 sm:px-8 lg:w-[52%]">
            <div className="min-w-0 flex-1">
              <div className="h-1.5 overflow-hidden rounded-full bg-rose-soft">
                <div
                  className="h-full rounded-full bg-ink transition-all duration-500"
                  style={{ width: `${(doneCount / REQUIRED.length) * 100}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-ink-soft">
                {remaining.length ? `${remaining.length} hal wajib lagi` : "Semua siap ✓"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPlay({ kind: "full" })}
              aria-label="Mainkan kado penuh"
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-b from-[#efc986] to-[#d79f4f] text-ink lg:hidden"
            >
              <svg width="14" height="14" viewBox="0 0 10 10" fill="currentColor">
                <path d="M1 0.5 9.5 5 1 9.5z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={publish}
              disabled={publishing}
              aria-disabled={remaining.length > 0}
              className={`h-11 rounded-xl px-5 text-sm font-bold tracking-wide transition ${
                remaining.length ? "bg-ink/80 text-white/90" : "bg-ink text-white"
              } disabled:opacity-60`}
            >
              {publishing ? "MENERBITKAN…" : "TERBITKAN →"}
            </button>
          </div>
          <div className="hidden w-[48%] items-center justify-center gap-2 lg:flex">
            <button
              type="button"
              onClick={() => setPlay({ kind: "full" })}
              className="flex h-11 items-center gap-2 rounded-xl bg-gradient-to-b from-[#efc986] to-[#d79f4f] px-5 text-sm font-semibold text-ink shadow-[0_10px_22px_-12px_rgba(190,125,55,0.9)]"
            >
              <svg width="11" height="11" viewBox="0 0 10 10" fill="currentColor">
                <path d="M1 0.5 9.5 5 1 9.5z" />
              </svg>
              Mainkan kado penuh
            </button>
            <button
              type="button"
              onClick={() => setPaneVisible((v) => !v)}
              aria-label={paneVisible ? "Sembunyikan pratinjau" : "Tampilkan pratinjau"}
              className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-b from-[#efc986] to-[#d79f4f] text-ink"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={paneVisible ? "" : "rotate-180"}
              >
                <path d="m3 5 4 4 4-4" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {overlayOpen && (
        <GiftOverlay
          data={previewData}
          only={play.kind === "stage" ? play.stage : undefined}
          onClose={() => setPlay(null)}
        />
      )}
      {giftUrl && <PublishDialog url={giftUrl} onClose={() => setGiftUrl("")} />}
    </div>
  );
}
