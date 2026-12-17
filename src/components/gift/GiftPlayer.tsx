"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import GalleryStage from "./GalleryStage";
import NotesStage from "./NotesStage";
import PraiseStage from "./PraiseStage";
import LetterStage from "./LetterStage";
import IntroStage from "./IntroStage";
import CouponStage from "./CouponStage";
import MemoryStage from "./MemoryStage";
import SecretStage from "./SecretStage";
import { useSong } from "./useSong";
import Petals from "./Petals";
import { STAGES, type PreviewData, type Stage } from "@/lib/types";

// Label tombol menyebut stage tujuan, karena sebagian stage bisa dilewati.
const LABEL_TO: Record<Stage, string> = {
  intro: "Putar ulang ↺",
  gallery: "Buka kadonya ✦",
  notes: "Lihat hal kecilnya →",
  praise: "Lanjut ke kartu pujian →",
  coupon: "Lanjut ke kupon →",
  memory: "Lihat kenangannya →",
  secret: "Satu lagi… ✦",
  letter: "Lanjut ke suratnya →",
};

type Props = {
  data: PreviewData;
  /** Mainkan satu stage saja (dan ulang dari awal kalau selesai). */
  only?: Stage;
  /** Tampilan diam: semua sudah terbuka, tidak bisa diklik. */
  still?: boolean;
};

export default function GiftPlayer({ data, only, still }: Props) {
  const stages = STAGES.filter((x) => (x === "intro" ? !!data.intro : x === "coupon" ? !!data.coupons?.length : x === "memory" ? !!data.memories?.length : x === "secret" ? !!data.secret : true));
  const [stage, setStage] = useState<Stage>(only ?? stages[0]);
  const [run, setRun] = useState(0);

  const songUrl = still ? undefined : data.song?.url;
  const song = useSong(songUrl);
  const next: Stage | undefined = stages[stages.indexOf(stage) + 1];
  const onNext = only ? () => setRun((r) => r + 1) : next ? () => setStage(next) : undefined;
  const nextLabel = only || !next ? "Putar ulang ↺" : LABEL_TO[next];

  return (
    <div
      className="relative h-full w-full"
      onClickCapture={(e) => {
        if (!song.started() && !(e.target as Element).closest("[data-song]")) song.toggle();
      }}
    >
    {songUrl && (
      <button
        type="button"
        data-song
        onClick={song.toggle}
        aria-label={song.playing ? "Matikan lagu" : "Putar lagu"}
        title={[data.song?.title, data.song?.artist].filter(Boolean).join(" · ")}
        className="absolute bottom-4 right-4 z-20 h-11 w-11 rounded-full border border-gold bg-white/90 text-lg text-rose shadow-lg"
      >
        {song.playing ? "♫" : "▶"}
      </button>
    )}
    {!still && <Petals />}
    <div className="gift-bg h-full w-full overflow-y-auto overflow-x-hidden">
      <MotionConfig reducedMotion="user">
      <AnimatePresence mode="wait">
        <motion.div
          key={`${stage}-${run}`}
          initial={still ? false : { opacity: 0, x: 24, filter: "blur(6px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } }}
          exit={{ opacity: 0, x: -24, filter: "blur(6px)" }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="min-h-full"
        >
          {stage === "intro" && (
            <IntroStage style={data.intro?.style ?? "meteor"} line={data.intro?.line ?? ""} still={still} onNext={onNext} nextLabel={nextLabel} />
          )}
          {stage === "coupon" && (
            <CouponStage coupons={data.coupons ?? []} whatsapp={data.whatsapp} still={still} onNext={onNext} nextLabel={nextLabel} />
          )}
          {stage === "memory" && <MemoryStage memories={data.memories ?? []} still={still} onNext={onNext} nextLabel={nextLabel} />}
          {stage === "secret" && <SecretStage secret={data.secret ?? ""} still={still} onNext={onNext} nextLabel={nextLabel} />}
          {stage === "gallery" && (
            <GalleryStage photoUrl={data.photoUrl} title={data.title} notes={data.notes} still={still} onNext={onNext} nextLabel={nextLabel} />
          )}
          {stage === "notes" && (
            <NotesStage photoUrl={data.photoUrl} notes={data.notes} still={still} onNext={onNext} nextLabel={nextLabel} />
          )}
          {stage === "praise" && <PraiseStage praises={data.praises} still={still} onNext={onNext} nextLabel={nextLabel} />}
          {stage === "letter" && (
            <LetterStage
              lead={data.lead}
              letter={data.letter}
              whatsapp={data.whatsapp}
              still={still}
              onNext={onNext}
              nextLabel={nextLabel}
            />
          )}
        </motion.div>
      </AnimatePresence>
      </MotionConfig>
    </div>
    </div>
  );
}
