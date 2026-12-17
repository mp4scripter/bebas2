"use client";

import GiftPlayer from "@/components/gift/GiftPlayer";
import type { GiftData } from "@/lib/types";

export default function GiftView({ data }: { data: GiftData }) {
  return (
    <div className="h-dvh">
      <GiftPlayer data={data} />
    </div>
  );
}
