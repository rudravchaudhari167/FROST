import React, { useEffect, useState } from "react";
import { ArrowLeft, Volume2, VolumeX } from "lucide-react";
import { FrostLink } from "../lib/router";
import { FrostWordmark } from "./FrostWordmark";
import { frostAudio } from "../lib/audio";

interface StudioHeaderProps {
  back?: string;
  backLabel?: string;
  title?: string;
  right?: React.ReactNode;
}

export function StudioHeader({
  back = "/",
  backLabel = "FROST Home",
  title,
  right,
}: StudioHeaderProps) {
  const [muted, setMuted] = useState(() => frostAudio.isMuted());

  useEffect(() => {
    return frostAudio.subscribe(() => setMuted(frostAudio.isMuted()));
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-aurora/20 bg-[#061121]/95 text-snow backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-2 px-3 sm:gap-3 sm:px-8">
        <FrostLink
          to={back}
          curtain
          curtainLabel={backLabel}
          className="caps inline-flex min-h-[40px] items-center gap-2 text-[0.62rem] text-frost/85 transition-colors hover:text-brass"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span className="hidden sm:inline">{backLabel}</span>
        </FrostLink>

        <div className="min-w-0 truncate text-center">
          {title ? (
            <h1 className="font-display truncate text-lg font-medium tracking-wide text-snow sm:text-xl">
              {title}
            </h1>
          ) : (
            <FrostWordmark className="text-sm sm:text-base" />
          )}
        </div>

        <div className="flex items-center justify-end gap-2">
          {right}
          <button
            type="button"
            onClick={() => frostAudio.toggleMute()}
            aria-label={muted ? "Unmute audio" : "Mute audio"}
            aria-pressed={!muted}
            className="grid h-9 w-9 place-items-center rounded-full border border-aurora/25 bg-midnight/70 text-frost/85 transition-colors hover:border-brass hover:text-brass"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
