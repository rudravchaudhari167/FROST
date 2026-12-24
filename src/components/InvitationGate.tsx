import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { frostAudio } from "../lib/audio";

const GATE_KEY = "frost:invited:v1";

function hasEnteredBefore(): boolean {
  try {
    return sessionStorage.getItem(GATE_KEY) === "1";
  } catch {
    return false;
  }
}

export function InvitationGate({ onEnter }: { onEnter?: () => void }) {
  const [open, setOpen] = useState(() => !hasEnteredBefore());
  const [breaking, setBreaking] = useState(false);

  useEffect(() => {
    if (!open) {
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      onEnter?.();
      return;
    }
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, [open, onEnter]);

  const breakSeal = () => {
    if (breaking) return;
    setBreaking(true);
    frostAudio.playTone("open");
    try {
      sessionStorage.setItem(GATE_KEY, "1");
    } catch {
      // ignore
    }
    window.setTimeout(() => setOpen(false), 720);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") breakSeal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="frost-gate"
          role="dialog"
          aria-modal="true"
          aria-label="Your winter invitation to FROST"
          className="fixed inset-0 z-[120] overflow-hidden"
          exit={{ opacity: 1 }}
        >
          {(["left", "right"] as const).map((side) => (
            <motion.div
              key={side}
              className={`frost-stripes-midnight frost-grain absolute inset-y-0 w-1/2 border-aurora/20 ${
                side === "left" ? "left-0 border-r" : "right-0 border-l"
              }`}
              exit={{ x: side === "left" ? "-102%" : "102%" }}
              transition={{ duration: 0.95, ease: [0.76, 0, 0.24, 1] }}
            />
          ))}

          <motion.div
            className="relative z-10 flex h-full flex-col items-center justify-center px-6 text-center text-snow"
            initial={{ opacity: 0 }}
            animate={{ opacity: breaking ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: breaking ? 0.4 : 0.9, delay: breaking ? 0 : 0.15 }}
          >
            <p className="caps text-[0.68rem] text-brass">
              You are cordially invited into
            </p>

            <h1 className="mt-6 flex flex-col items-center">
              <span className="font-display text-2xl italic text-aurora sm:text-3xl">
                The Winter Atelier
              </span>
              <span className="font-display mt-2 text-6xl font-semibold tracking-[0.22em] text-snow sm:text-8xl">
                FR<span className="text-brass">O</span>ST
              </span>
            </h1>

            <p className="caps mt-5 text-[0.68rem] text-frost/75">
              &amp; a starlit Christmas village
            </p>

            <motion.button
              type="button"
              onClick={breakSeal}
              aria-label="Break the crystal seal to enter FROST"
              className="relative mt-12 grid h-28 w-28 place-items-center rounded-full"
              whileHover={{ rotate: -6, scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              animate={
                breaking
                  ? { scale: [1, 1.16, 0.25], rotate: 36, opacity: [1, 1, 0] }
                  : undefined
              }
              transition={{ duration: 0.55 }}
            >
              <svg
                viewBox="0 0 110 110"
                className="absolute inset-0 drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
                aria-hidden="true"
              >
                <defs>
                  <radialGradient id="sealGrad" cx="35%" cy="30%" r="75%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="55%" stopColor="#0369a1" />
                    <stop offset="100%" stopColor="#082f49" />
                  </radialGradient>
                </defs>
                <path
                  d="M55 5 C68 7 74 3 82 12 C90 18 99 22 101 34 C105 44 107 53 103 64 C101 76 102 83 92 92 C84 100 74 103 64 105 C53 107 44 107 34 101 C23 96 14 92 10 80 C6 69 3 60 7 49 C10 36 10 28 20 19 C30 10 42 3 55 5Z"
                  fill="url(#sealGrad)"
                />
                <circle cx="55" cy="55" r="35" fill="#0c4a6e" stroke="#e8b86d" strokeWidth="1.2" strokeOpacity="0.85" />
                <circle cx="55" cy="55" r="29" fill="none" stroke="#bae6fd" strokeWidth="0.8" strokeOpacity="0.55" />
              </svg>
              <span className="relative flex flex-col items-center leading-none text-parchment">
                <span className="text-2xl text-brass">❄</span>
                <span className="font-script mt-0.5 text-xl">Frost</span>
              </span>
            </motion.button>

            <p className="mt-6 font-display text-xl italic text-frost/80">
              break the seal to step inside
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
