import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Pause, Play, Volume2, VolumeX, X } from "lucide-react";
import { FrostLink } from "../lib/router";
import { FrostWordmark } from "./FrostWordmark";
import { frostAudio } from "../lib/audio";

const NAV_ITEMS = [
  { href: "#experiences", label: "Experiences" },
  { to: "/playground", label: "Playground", curtainLabel: "into the frost village" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#countdown", label: "Countdown" },
];

interface FrostHeaderProps {
  onEnter: () => void;
  motionPaused: boolean;
  onToggleMotion: () => void;
}

export function FrostHeader({ onEnter, motionPaused, onToggleMotion }: FrostHeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [muted, setMuted] = useState(() => frostAudio.isMuted());

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    return frostAudio.subscribe(() => setMuted(frostAudio.isMuted()));
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled
          ? "border-b border-aurora/20 bg-glacier/88 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
          : "border-b border-transparent bg-gradient-to-b from-glacier/70 to-transparent"
      }`}
    >
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <nav
        aria-label="Primary"
        className={`mx-auto flex max-w-[1400px] items-center justify-between px-5 transition-all duration-300 sm:px-10 ${
          scrolled ? "py-3" : "py-5 sm:py-6"
        }`}
      >
        <a
          href="#top"
          aria-label="FROST — Back to top"
          className="text-base text-snow transition-opacity hover:opacity-90 sm:text-lg"
        >
          <FrostWordmark />
        </a>

        <ul className="hidden items-center gap-8 lg:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.label}>
              {item.to ? (
                <FrostLink
                  to={item.to}
                  curtain
                  curtainLabel={item.curtainLabel}
                  className="caps text-[0.65rem] text-frost/75 transition-colors hover:text-brass"
                >
                  {item.label}
                </FrostLink>
              ) : (
                <a
                  href={item.href}
                  className="caps text-[0.65rem] text-frost/75 transition-colors hover:text-brass"
                >
                  {item.label}
                </a>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleMotion}
            aria-label={motionPaused ? "Play snow and marquee motion" : "Pause snow and marquee motion"}
            title={motionPaused ? "Play snow & marquee" : "Pause snow & marquee"}
            className="grid h-10 w-10 place-items-center rounded-full border border-aurora/25 bg-midnight/60 text-frost/85 transition-colors hover:border-brass hover:text-brass"
          >
            {motionPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => {
              frostAudio.toggleMute();
            }}
            aria-label={muted ? "Unmute winter audio" : "Mute winter audio"}
            aria-pressed={!muted}
            className="grid h-10 w-10 place-items-center rounded-full border border-aurora/25 bg-midnight/60 text-frost/85 transition-colors hover:border-brass hover:text-brass"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onEnter}
            className="caps hidden min-h-[40px] items-center rounded-full border border-brass/60 bg-brass/15 px-5 text-[0.65rem] text-brass transition-colors hover:bg-brass hover:text-glacier sm:inline-flex"
          >
            Enter
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="grid h-10 w-10 place-items-center rounded-full border border-aurora/25 bg-midnight/60 text-snow lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="border-t border-aurora/20 bg-glacier/95 px-6 pb-8 pt-4 backdrop-blur-xl lg:hidden"
          >
            <ul className="divide-y divide-aurora/15">
              {NAV_ITEMS.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <FrostLink
                      to={item.to}
                      curtain
                      curtainLabel={item.curtainLabel}
                      onClick={() => setMobileOpen(false)}
                      className="font-display block py-4 text-3xl italic text-snow transition-colors hover:text-brass"
                    >
                      {item.label}
                    </FrostLink>
                  ) : (
                    <a
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="font-display block py-4 text-3xl italic text-snow transition-colors hover:text-brass"
                    >
                      {item.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onEnter();
              }}
              className="caps mt-6 inline-flex min-h-[44px] items-center rounded-full border border-brass bg-brass px-6 text-[0.68rem] text-glacier"
            >
              Enter FROST
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
