import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Flower2,
  Heart,
  Mail,
  MoveHorizontal,
  Music2,
  PawPrint,
  Sparkles,
} from "lucide-react";
import { InvitationGate } from "../components/InvitationGate";
import { FrostHeader } from "../components/FrostHeader";
import { SnowCanvas } from "../components/SnowCanvas";
import { SnowGlobe3D, SnowGlobeSvgFallback } from "../components/SnowGlobe3D";
import { FrostButton } from "../components/FrostButton";
import { DisplayHeading, FrostWordmark } from "../components/FrostWordmark";
import { navigate } from "../lib/router";
import { frostAudio } from "../lib/audio";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const MARQUEE_PHRASES = [
  "sculpt a winter snowman",
  "shake the crystal globe",
  "ice a gingerbread chalet",
  "paint the frost studio",
  "wrap a heartfelt link",
  "light up the midnight pines",
];

function MarqueeTrack() {
  return (
    <div className="flex shrink-0 items-center">
      {MARQUEE_PHRASES.map((phrase) => (
        <span key={phrase} className="flex items-center">
          <span className="font-display whitespace-nowrap px-7 text-xl italic text-snow sm:text-2xl">
            {phrase}
          </span>
          <span className="text-lg text-brass" aria-hidden="true">
            ❄
          </span>
        </span>
      ))}
    </div>
  );
}

function SnowmanCardArt({ active }: { active: boolean }) {
  const [waving, setWaving] = useState(false);
  const isLit = active || waving;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setWaving((w) => !w);
        frostAudio.playTone("pop");
      }}
      aria-label="Wave at the snowman"
      className="relative mx-auto block w-[270px] max-w-full cursor-pointer"
    >
      <svg
        viewBox="0 0 260 250"
        className="w-full drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)]"
        aria-hidden="true"
      >
        <ellipse cx="130" cy="232" rx="124" ry="18" fill="#e8f4fc" />
        {/* Cozy Chalet */}
        <rect x="22" y="130" width="102" height="90" fill="#7c3f26" />
        <path d="M12 135 L73 76 L134 135Z" fill="#0f3d2e" />
        <path
          d="M12 135 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 20 0 q10 10 22 0"
          fill="none"
          stroke="#f8fbff"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <rect x="94" y="85" width="16" height="30" fill="#9f1239" />
        <rect x="91" y="81" width="22" height="6" fill="#f8fbff" />
        {isLit &&
          [0, 1, 2].map((i) => (
            <motion.circle
              key={i}
              cx="102"
              cy="75"
              r="5.5"
              fill="#e8f4fc"
              initial={{ opacity: 0 }}
              animate={{ opacity: [0, 0.65, 0], y: [-2, -28], x: [0, 10] }}
              transition={{ duration: 2.3, repeat: Infinity, delay: i * 0.75 }}
            />
          ))}
        <rect x="61" y="174" width="24" height="46" rx="12" fill="#1e293b" />
        <circle cx="80" cy="198" r="2" fill="#e8b86d" />
        {[34, 96].map((wx) => (
          <g key={wx}>
            <motion.rect
              x={wx}
              y="150"
              width="20"
              height="20"
              fill="#fbbf24"
              animate={{ opacity: isLit ? 1 : 0.6 }}
            />
            <path d={`M${wx + 10} 150 v20 M${wx} 160 h20`} stroke="#1e293b" strokeWidth="2" />
            <rect x={wx - 2} y="148" width="24" height="24" fill="none" stroke="#f8fbff" strokeWidth="3" />
          </g>
        ))}
        {/* Fairy lights */}
        {[24, 40, 56, 72, 88, 104, 120].map((lx, idx) => (
          <motion.circle
            key={lx}
            cx={lx}
            cy={133 + (idx % 2) * 3}
            r="3.2"
            fill={["#fbbf24", "#fb7185", "#38bdf8"][idx % 3]}
            animate={isLit ? { opacity: [1, 0.35, 1] } : { opacity: 0.9 }}
            transition={{ duration: 1.2, repeat: isLit ? Infinity : 0, delay: idx * 0.14 }}
          />
        ))}
        {/* Pine tree */}
        <rect x="140" y="204" width="8" height="14" fill="#451a03" />
        <polygon points="144,128 118,208 170,208" fill="#154e3a" />
        <circle cx="136" cy="178" r="4" fill="#be123c" />
        <circle cx="152" cy="192" r="4" fill="#e8b86d" />
        <circle cx="146" cy="160" r="3.5" fill="#7dd3fc" />
        <path d="M144 118 l3 7 7 0 -6 5 2 7 -6 -4 -6 4 2 -7 -6 -5 7 0Z" fill="#e8b86d" />

        {/* Snowman */}
        <ellipse cx="212" cy="222" rx="30" ry="6" fill="#cbd5e1" opacity="0.6" />
        <circle cx="212" cy="196" r="27" fill="#f8fbff" stroke="#bae6fd" strokeWidth="2" />
        <circle cx="212" cy="152" r="19.5" fill="#f8fbff" stroke="#bae6fd" strokeWidth="2" />
        <path d="M193 168 h38 v8 h-38Z" fill="#be123c" />
        <path d="M222 170 l4 22 l7 -1 l-3 -21Z" fill="#be123c" />
        <circle cx="205" cy="148" r="2.4" fill="#0f172a" />
        <circle cx="219" cy="148" r="2.4" fill="#0f172a" />
        <path d="M212 154 l14 3 l-14 3Z" fill="#f97316" />
        <path d="M204 160 q8 6 16 0" stroke="#0f172a" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M194 138 q0 -22 18 -22 q18 0 18 22Z" fill="#0f3d2e" />
        <circle cx="212" cy="114" r="6" fill="#f8fbff" />
        <rect x="192" y="135" width="40" height="7" rx="3" fill="#0f3d2e" />
        {[186, 196, 206].map((by) => (
          <circle key={by} cx="212" cy={by} r="2.5" fill="#0f172a" />
        ))}
        <path d="M186 188 l-26 -14" stroke="#451a03" strokeWidth="4" strokeLinecap="round" />
        <motion.g
          style={{ originX: "238px", originY: "186px" }}
          animate={isLit ? { rotate: [0, -28, 0, -28, 0] } : { rotate: 0 }}
          transition={{ duration: 1.4, repeat: isLit ? Infinity : 0 }}
        >
          <path d="M238 186 l24 -22" stroke="#451a03" strokeWidth="4" strokeLinecap="round" />
          <circle cx="262" cy="163" r="6" fill="#be123c" />
        </motion.g>
      </svg>
    </button>
  );
}

const GIFT_ICONS = [
  { Icon: Mail, label: "a letter", x: -102, y: -52, rot: -12, cls: "bg-snow text-cranberry" },
  { Icon: Flower2, label: "flowers", x: -56, y: -92, rot: -6, cls: "bg-brass text-glacier" },
  { Icon: Music2, label: "a carol", x: 0, y: -110, rot: 3, cls: "bg-pine text-snow border border-brass/50" },
  { Icon: PawPrint, label: "a plush", x: 56, y: -92, rot: 8, cls: "bg-frost text-glacier" },
  { Icon: Sparkles, label: "a surprise", x: 102, y: -52, rot: 14, cls: "bg-cranberry text-snow" },
];

function GiftBoxCardArt({ active }: { active: boolean }) {
  const [opened, setOpened] = useState(false);
  const isOpen = active || opened;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        setOpened((o) => !o);
        frostAudio.playTone("sparkle");
      }}
      aria-label="Open the virtual gift box"
      className="relative mx-auto mt-24 block h-[155px] w-[170px] cursor-pointer"
    >
      <AnimatePresence>
        {isOpen &&
          GIFT_ICONS.map(({ Icon, label, x, y, rot, cls }, i) => (
            <motion.span
              key={label}
              className={`absolute left-1/2 top-6 -ml-6 grid h-12 w-12 place-items-center rounded-full shadow-lg ${cls}`}
              initial={{ x: 0, y: 30, scale: 0.2, opacity: 0, rotate: 0 }}
              animate={{ x, y, scale: 1, opacity: 1, rotate: rot }}
              exit={{ x: 0, y: 30, scale: 0.2, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ type: "spring", stiffness: 220, damping: 15, delay: 0.08 + i * 0.05 }}
            >
              <Icon className="h-5 w-5" strokeWidth={1.8} />
            </motion.span>
          ))}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.span
            className="absolute left-1/2 top-10 -ml-3"
            initial={{ y: 0, opacity: 0 }}
            animate={{ y: -56, opacity: [0, 1, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 0.4 }}
          >
            <Heart className="h-6 w-6 fill-snow text-snow" />
          </motion.span>
        )}
      </AnimatePresence>

      <div className="absolute bottom-0 left-1/2 h-[104px] w-[150px] -translate-x-1/2 rounded-b-[4px] bg-cranberry shadow-[0_22px_28px_-14px_rgba(0,0,0,0.75)]">
        <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-brass" />
        <div className="absolute inset-x-0 top-0 h-2.5 bg-black/20" />
        <div className="absolute bottom-3 right-2 rotate-[-6deg] rounded-sm bg-parchment px-2.5 py-0.5 shadow">
          <span className="font-script text-lg leading-none text-glacier">for you</span>
        </div>
      </div>

      <motion.div
        className="absolute bottom-[96px] left-1/2 h-8 w-[166px] rounded-[4px] bg-crimson shadow-md"
        style={{ x: "-50%", originX: 0.96, originY: 1 }}
        animate={isOpen ? { y: -4, rotate: 32, x: "-44%" } : { y: 0, rotate: 0, x: "-50%" }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
      >
        <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-brass" />
        <svg
          viewBox="0 0 80 40"
          className="absolute -top-8 left-1/2 w-20 -translate-x-1/2"
          aria-hidden="true"
        >
          <path d="M40 34 C20 6 4 10 8 24 C11 34 28 34 40 34z" fill="#e8b86d" stroke="#f8fbff" strokeWidth="1.2" />
          <path d="M40 34 C60 6 76 10 72 24 C69 34 52 34 40 34z" fill="#d9a452" stroke="#f8fbff" strokeWidth="1.2" />
          <circle cx="40" cy="33" r="6" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
        </svg>
      </motion.div>
    </button>
  );
}

interface ExperienceCardData {
  id: string;
  number: string;
  place: string;
  title: string;
  audience: string;
  tagline: string;
  description: string;
  features: string[];
  cta: string;
  hint: string;
  to: string;
  curtainLabel: string;
  cardClass: string;
  frameClass: string;
  accentClass: string;
  buttonVariant: "ice" | "brass";
}

const EXPERIENCES: ExperienceCardData[] = [
  {
    id: "playground",
    number: "01",
    place: "The Frost Village",
    title: "Winter Playground",
    audience: "Come and play",
    tagline: "A snow-draped alpine village bursting with workshops.",
    description:
      "Wander between lantern-lit chalets to sculpt a snowman, trim a towering pine, ice a gingerbread house, colour winter line-art, build a model town, or pose in Santa's photo booth.",
    features: ["snowmen", "trees", "gingerbread", "colouring", "photo booth"],
    cta: "Enter the village",
    hint: "tap the snowman to wave",
    to: "/playground",
    curtainLabel: "into the frost village",
    cardClass: "bg-gradient-to-b from-fjord via-midnight to-glacier text-snow",
    frameClass: "border-aurora/30",
    accentClass: "text-aurora",
    buttonVariant: "ice",
  },
  {
    id: "globe",
    number: "02",
    place: "The Crystal Atelier",
    title: "Your Snow Globe",
    audience: "Craft a winter keepsake",
    tagline: "A miniature aurora-lit world encased in crystal glass.",
    description:
      "Design your own 3D snow globe from scratch: choose the dome silhouette, pedestal, northern lights sky, snowfall, glowing cottages, pines, snowmen and engraved brass plaque.",
    features: ["3D glass", "aurora skies", "miniatures", "music box"],
    cta: "Build your globe",
    hint: "tap the globe to shake",
    to: "/globe",
    curtainLabel: "to the crystal atelier",
    cardClass: "frost-stripes-pine text-snow",
    frameClass: "border-brass/40",
    accentClass: "text-brass",
    buttonVariant: "brass",
  },
  {
    id: "gifts",
    number: "03",
    place: "The Winter Post Office",
    title: "Virtual Gifts",
    audience: "Send someone a surprise",
    tagline: "A curated holiday parcel wrapped inside a shareable link.",
    description:
      "Pack a keepsake gift box with handwritten letters, winter bouquets, playable carols, plush companions, cosy vouchers and mystery fortunes. Seal it and send it anywhere.",
    features: ["letters", "bouquets", "carols", "vouchers"],
    cta: "Wrap a gift",
    hint: "tap the lid to peek inside",
    to: "/gifts",
    curtainLabel: "to the winter post office",
    cardClass: "frost-stripes-cranberry text-snow",
    frameClass: "border-frost/30",
    accentClass: "text-parchment",
    buttonVariant: "ice",
  },
];

function nextChristmasDate(now = new Date()): Date {
  const year = now.getFullYear();
  const christmas = new Date(year, 11, 25, 0, 0, 0);
  const boxingDay = new Date(year, 11, 26, 0, 0, 0);
  return now < boxingDay ? christmas : new Date(year + 1, 11, 25, 0, 0, 0);
}

function useChristmasCountdown() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const target = nextChristmasDate(now);
  const diff = Math.max(0, target.getTime() - now.getTime());
  const isChristmas = now.getMonth() === 11 && now.getDate() === 25;

  return {
    isChristmas,
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor(diff / 3_600_000) % 24,
    minutes: Math.floor(diff / 60_000) % 60,
    seconds: Math.floor(diff / 1_000) % 60,
    year: target.getFullYear(),
  };
}

function CountdownUnit({ value, label, isLast = false }: { value: number; label: string; isLast?: boolean }) {
  const text = String(value).padStart(2, "0");
  return (
    <div className={`flex flex-1 flex-col items-center px-2 sm:px-6 ${isLast ? "" : "border-r border-aurora/20"}`}>
      <div className="relative h-[3.6rem] w-full overflow-hidden sm:h-[5.5rem]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: "-90%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "90%", opacity: 0 }}
            transition={{ duration: 0.42, ease: EASE }}
            className="font-display absolute inset-0 text-center text-[3rem] font-light leading-none tabular-nums text-snow sm:text-[5rem]"
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="caps mt-2 text-[0.58rem] text-aurora">{label}</span>
    </div>
  );
}

function VillagePanoramaFooter({ onEnter, motionPaused }: { onEnter: () => void; motionPaused: boolean }) {
  const groundY = 340;
  return (
    <footer className="relative overflow-hidden bg-glacier">
      <div className="relative bg-gradient-to-b from-glacier via-midnight to-[#0b2738] pt-28">
        <SnowCanvas density={0.55} paused={motionPaused} />

        <div className="relative z-10 mx-auto max-w-3xl px-5 text-center">
          <p className="caps text-[0.68rem] text-brass">Lanterns are lit</p>
          <DisplayHeading
            words={["Step", "Inside", "Frost"]}
            className="mt-5 text-[2.8rem] text-snow sm:text-7xl"
          />
          <p className="mx-auto mt-5 max-w-md font-display text-xl italic text-frost/80">
            The hearth is crackling, the northern lights are out, and the village workshops are open all winter long.
          </p>
          <div className="mt-9 flex justify-center">
            <FrostButton variant="brass" onClick={onEnter} icon={ArrowRight}>
              Enter the village
            </FrostButton>
          </div>
        </div>

        {/* Multi-layered SVG Winter Village Panorama */}
        <div className="pointer-events-none relative mt-12 h-[32vh] min-h-[230px] md:h-[42vh]">
          <svg
            viewBox="0 0 1440 400"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="footerSnowGround" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="#f0f9ff" />
                <stop offset="100%" stopColor="#bae6fd" />
              </linearGradient>
              <radialGradient id="footerLampGlow">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Distant Alps */}
            <path
              d="M0 250 L120 175 L220 228 L350 132 L465 212 L590 165 L710 232 L850 142 L980 222 L1110 156 L1240 226 L1350 174 L1440 214 L1440 400 L0 400Z"
              fill="#0b1f33"
            />
            {[
              [350, 132],
              [850, 142],
              [1110, 156],
              [120, 175],
            ].map(([px, py]) => (
              <polygon
                key={px}
                points={`${px},${py} ${px - 24},${py + 22} ${px},${py + 16} ${px + 24},${py + 22}`}
                fill="#dbeafe"
                opacity="0.65"
              />
            ))}

            {/* Mid-ground pine hill */}
            <path
              d="M0 300 C220 238 400 268 580 246 C770 222 920 202 1100 236 C1260 264 1350 236 1440 226 L1440 400 L0 400Z"
              fill="#0c2d27"
            />

            {/* Clock Tower Centerpiece */}
            <g>
              <rect x="615" y={groundY - 115} width="128" height="115" fill="#1e293b" />
              <polygon points={`605,${groundY - 113} 679,${groundY - 170} 753,${groundY - 113}`} fill="#7f1d1d" />
              <polyline
                points={`603,${groundY - 114} 679,${groundY - 172} 755,${groundY - 114}`}
                fill="none"
                stroke="#f8fbff"
                strokeWidth="7"
                strokeLinejoin="round"
              />
              <rect x="654" y={groundY - 216} width="50" height="216" fill="#334155" />
              <polygon points={`646,${groundY - 214} 679,${groundY - 294} 712,${groundY - 214}`} fill="#0f3d2e" />
              <polyline
                points={`644,${groundY - 215} 679,${groundY - 296} 714,${groundY - 215}`}
                fill="none"
                stroke="#f8fbff"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <circle cx="679" cy={groundY - 182} r="15" fill="#fef3c7" className="animate-frost-flicker" />
              <circle cx="679" cy={groundY - 182} r="15" fill="none" stroke="#e8b86d" strokeWidth="2.5" />
              <path d={`M679 ${groundY - 182} v-9 M679 ${groundY - 182} l6 4`} stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
              <path d={`M631 ${groundY - 40} h22 v-26 a11 11 0 0 0 -22 0z`} fill="#fbbf24" className="animate-frost-flicker" />
              <path d={`M705 ${groundY - 40} h22 v-26 a11 11 0 0 0 -22 0z`} fill="#fbbf24" className="animate-frost-flicker" />
              <rect x="667" y={groundY - 46} width="24" height="46" rx="12" fill="#0f172a" />
              <path
                d={`M679 ${groundY - 318} l5 11 12 1 -9 7.5 3 11.5 -11 -6.5 -11 6.5 3 -11.5 -9 -7.5 12 -1z`}
                fill="#e8b86d"
                className="animate-frost-twinkle"
              />
            </g>

            {/* Left & Right Cottages */}
            {[
              { x: 60, w: 112, h: 92, rh: 56, wall: "#9f1239", roof: "#0f3d2e" },
              { x: 250, w: 128, h: 118, rh: 68, wall: "#1e3a5f", roof: "#7f1d1d" },
              { x: 800, w: 120, h: 98, rh: 62, wall: "#7c3f26", roof: "#0f3d2e" },
              { x: 1120, w: 124, h: 94, rh: 60, wall: "#0f3d2e", roof: "#9f1239" },
            ].map((h) => {
              const topY = groundY - h.h;
              return (
                <g key={h.x}>
                  <rect x={h.x} y={topY} width={h.w} height={h.h} fill={h.wall} />
                  <polygon
                    points={`${h.x - 10},${topY + 2} ${h.x + h.w / 2},${topY - h.rh} ${h.x + h.w + 10},${topY + 2}`}
                    fill={h.roof}
                  />
                  <polyline
                    points={`${h.x - 12},${topY + 1} ${h.x + h.w / 2},${topY - h.rh - 2} ${h.x + h.w + 12},${topY + 1}`}
                    fill="none"
                    stroke="#f8fbff"
                    strokeWidth="7"
                    strokeLinejoin="round"
                  />
                  <rect x={h.x + 18} y={topY + 18} width="16" height="20" rx="2" fill="#fbbf24" className="animate-frost-flicker" />
                  <rect x={h.x + h.w - 34} y={topY + 18} width="16" height="20" rx="2" fill="#fbbf24" className="animate-frost-flicker" />
                  <rect x={h.x + h.w / 2 - 10} y={groundY - 34} width="20" height="34" rx="10" fill="#0f172a" />
                </g>
              );
            })}

            {/* Glowing Lamp Post */}
            <g>
              <circle cx="1010" cy="274" r="52" fill="url(#footerLampGlow)" className="animate-frost-flicker" />
              <rect x="1007" y="282" width="6" height="80" fill="#0f172a" />
              <rect x="996" y="260" width="28" height="24" rx="3" fill="#0f172a" />
              <rect x="1000" y="264" width="20" height="16" rx="2" fill="#fbbf24" />
              <rect x="994" y="256" width="32" height="5" rx="2.5" fill="#f8fbff" />
            </g>

            {/* Snowbank */}
            <path
              d={`M0 ${groundY - 6} C300 ${groundY - 16} 520 ${groundY + 6} 760 ${groundY - 6} C1000 ${groundY - 16} 1220 ${groundY + 4} 1440 ${groundY - 8} L1440 400 L0 400Z`}
              fill="url(#footerSnowGround)"
            />

            {/* Foreground Snowman */}
            <g transform="translate(470 364)">
              <circle cx="0" cy="-10" r="24" fill="#ffffff" />
              <circle cx="0" cy="-46" r="17" fill="#ffffff" />
              <circle cx="0" cy="-72" r="12.5" fill="#ffffff" />
              <path d="M-10 -59 q10 7 20 0 l2 5 q-12 5 -24 0z" fill="#be123c" />
              <rect x="-11" y="-96" width="22" height="15" rx="2" fill="#0f172a" />
              <rect x="-16" y="-82" width="32" height="4.5" rx="2" fill="#0f172a" />
              <path d="M0 -72 l10 2.5 -10 2z" fill="#f97316" />
            </g>
          </svg>
        </div>
      </div>

      <div className="border-t border-aurora/20 bg-snow px-6 py-6 text-glacier">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-sm sm:flex-row">
          <FrostWordmark className="text-base text-glacier" />
          <p className="font-display text-lg italic text-glacier/75">
            crafted with starlight, spruce &amp; warm cocoa
          </p>
          <p className="caps text-[0.58rem] text-glacier/65">
            © {new Date().getFullYear()} FROST Atelier
          </p>
        </div>
      </div>
    </footer>
  );
}

export function HomePage() {
  const [ready, setReady] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const countdown = useChristmasCountdown();

  const handleReady = useCallback(() => setReady(true), []);

  const enterVillage = useCallback(() => {
    frostAudio.playTone("chime");
    navigate("/playground", { curtain: true, label: "into the frost village" });
  }, []);

  const scrollToExperiences = useCallback(() => {
    document.getElementById("experiences")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <>
      <InvitationGate onEnter={handleReady} />
      <FrostHeader
        onEnter={enterVillage}
        motionPaused={motionPaused}
        onToggleMotion={() => setMotionPaused((p) => !p)}
      />

      <main id="main-content" tabIndex={-1}>
        {/* HERO */}
        <section id="top" className="relative bg-glacier p-2 sm:p-4">
          <div className="frost-grain relative flex min-h-[calc(100svh-16px)] flex-col overflow-hidden rounded-[24px] border border-aurora/25 bg-[radial-gradient(ellipse_85%_70%_at_50%_58%,#164e63_0%,#0e2c47_32%,#08172b_65%,#040a14_100%)] sm:min-h-[calc(100svh-32px)] sm:rounded-[34px]">
            {/* Aurora Borealis Ribbon */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -top-24 left-1/2 h-[340px] w-[120%] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(45,212,191,0.22),rgba(56,189,248,0.12)_45%,transparent_72%)] blur-3xl ${
                motionPaused ? "" : "animate-frost-aurora"
              }`}
            />

            <SnowCanvas density={0.65} color="224, 242, 254" paused={motionPaused} />

            {/* Giant Hero Typography — always clearly visible above the globe */}
            <div className="relative z-20 px-4 pt-20 text-center sm:pt-24">
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={ready ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.9, ease: EASE, delay: 0.25 }}
                className="font-display text-lg italic text-aurora sm:text-2xl"
              >
                Welcome to your winter sanctuary
              </motion.p>

              <h1 className="font-display mt-1 flex justify-center overflow-hidden text-[17vw] font-semibold leading-[0.9] tracking-[0.08em] text-snow sm:text-[12vw] md:text-[7.25rem] lg:text-[8.75rem]">
                {"FROST".split("").map((ch, idx) => (
                  <motion.span
                    key={idx}
                    className={`inline-block drop-shadow-[0_10px_28px_rgba(4,10,20,0.65)] ${ch === "O" ? "text-brass" : ""}`}
                    initial={{ y: "105%" }}
                    animate={ready ? { y: 0 } : undefined}
                    transition={{ duration: 1.05, ease: EASE, delay: 0.38 + idx * 0.06 }}
                  >
                    {ch}
                  </motion.span>
                ))}
              </h1>
            </div>

            {/* Interactive 3D Snow Globe + Flanking Controls (Zero overlap with FROST) */}
            <div className="relative z-10 mx-auto mt-2 grid w-full max-w-[1320px] flex-1 items-center gap-6 px-6 pb-8 md:grid-cols-[1fr_auto_1fr] md:gap-8 md:px-12 lg:px-16">
              {/* Left Editorial Intro & Primary CTA */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={ready ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.9, ease: EASE, delay: 0.95 }}
                className="order-2 mx-auto max-w-sm text-center md:order-1 md:mx-0 md:max-w-[18.5rem] md:text-left"
              >
                <p className="font-display text-[1.2rem] leading-snug text-frost/90 sm:text-[1.3rem]">
                  A glowing digital Christmas playground to sculpt snowmen, craft 3D snow globes, and wrap heartfelt virtual gifts.
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                  <FrostButton variant="brass" onClick={enterVillage} icon={ArrowRight}>
                    Enter FROST
                  </FrostButton>
                </div>
              </motion.div>

              {/* Center 3D Snow Globe */}
              <div className="order-1 flex flex-col items-center md:order-2">
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={ready ? { opacity: 1, scale: 1 } : undefined}
                  transition={{ duration: 1.2, ease: EASE, delay: 0.6 }}
                  className="aspect-square h-[clamp(270px,46vh,460px)] w-[clamp(270px,46vh,460px)] max-w-[84vw]"
                >
                  <SnowGlobe3D className="h-full w-full" />
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={ready ? { opacity: 1 } : undefined}
                  transition={{ duration: 1, delay: 1.2 }}
                  className="mt-1 flex items-center justify-center gap-2 text-center font-display text-base italic text-frost/75"
                >
                  <MoveHorizontal className="h-4 w-4 text-brass" aria-hidden="true" />
                  drag to turn the globe · tap to shake the snow
                </motion.p>
              </div>

              {/* Right Explore Trigger */}
              <motion.button
                type="button"
                onClick={scrollToExperiences}
                initial={{ opacity: 0, y: 16 }}
                animate={ready ? { opacity: 1, y: 0 } : undefined}
                transition={{ duration: 0.9, ease: EASE, delay: 1.05 }}
                className="group order-3 mx-auto flex cursor-pointer items-center gap-5 md:ml-auto md:mr-0"
              >
                <span className="relative grid h-14 w-14 place-items-center rounded-full border border-aurora/40 bg-midnight/80 text-brass transition-transform duration-500 group-hover:scale-110">
                  <ArrowDown className="h-4 w-4 transition-transform duration-500 group-hover:translate-y-0.5" />
                  <span className="absolute -inset-2.5 rounded-full border border-aurora/25 transition-all duration-500 group-hover:-inset-3.5" />
                </span>
                <span className="caps text-left text-[0.65rem] leading-[1.8] text-snow">
                  Explore the
                  <br />
                  experiences
                </span>
              </motion.button>
            </div>
          </div>
        </section>

        {/* TILTED MARQUEE */}
        <div className={`relative z-20 bg-snow ${motionPaused ? "marquee-paused" : ""}`} aria-hidden="true">
          <div className="-mb-6 -rotate-[1.1deg] overflow-hidden border-y border-brass/50 bg-cranberry py-3.5 shadow-lg">
            <div className="flex w-max animate-frost-marquee">
              <MarqueeTrack />
              <MarqueeTrack />
            </div>
          </div>
        </div>

        {/* THREE FROZEN DOORS */}
        <section
          id="experiences"
          className="frost-grain relative scroll-mt-16 bg-snow px-5 pb-28 pt-28 text-glacier sm:pt-36"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="caps text-[0.68rem] text-cranberry">Pick a destination</p>
            <DisplayHeading
              words={["Three", "Frozen", "Doors"]}
              className="mt-5 text-[2.9rem] text-glacier sm:text-7xl"
            />
            <p className="mx-auto mt-5 max-w-md font-display text-xl italic leading-relaxed text-glacier/75">
              Behind every frost-rimmed arch awaits a winter workshop — some creations stay on your mantelpiece, others travel wrapped in a link.
            </p>
          </div>

          <div className="mx-auto mt-16 grid max-w-6xl items-stretch gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
            {EXPERIENCES.map((exp, idx) => {
              const isHover = activeCard === exp.id;
              return (
                <motion.article
                  key={exp.id}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.75, delay: idx * 0.12, ease: EASE }}
                  whileHover={{ y: -6 }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setActiveCard(exp.id)}
                  onPointerLeave={() => setActiveCard(null)}
                  className={`frost-grain relative flex h-full flex-col rounded-b-[8px] rounded-t-[999px] px-7 pb-9 pt-14 shadow-[0_32px_44px_-28px_rgba(6,14,26,0.55)] sm:px-8 ${exp.cardClass}`}
                >
                  <div
                    className={`pointer-events-none absolute inset-2.5 rounded-b-[5px] rounded-t-[999px] border ${exp.frameClass}`}
                  />
                  <p className="font-script text-center text-[2.4rem] leading-none text-brass">
                    No. {exp.number}
                  </p>
                  <p className="caps mt-2 text-center text-[0.6rem] opacity-75">{exp.place}</p>

                  <div className="relative mt-4 flex h-[280px] items-center justify-center">
                    {exp.id === "playground" && <SnowmanCardArt active={isHover} />}
                    {exp.id === "globe" && <SnowGlobeSvgFallback />}
                    {exp.id === "gifts" && <GiftBoxCardArt active={isHover} />}
                  </div>

                  <p className="text-center font-display text-sm italic opacity-65">{exp.hint}</p>
                  <div className="mx-auto mt-5 h-px w-16 bg-current opacity-25" />

                  <p className="caps mt-5 text-center text-[0.6rem] opacity-80">{exp.audience}</p>
                  <h3 className="font-display mt-2.5 text-center text-[2.15rem] font-medium leading-none">
                    {exp.title}
                  </h3>
                  <p className={`font-display mt-3.5 text-center text-[1.15rem] italic leading-snug ${exp.accentClass}`}>
                    {exp.tagline}
                  </p>
                  <p className="mt-4 text-center text-[0.95rem] leading-relaxed text-frost/85">
                    {exp.description}
                  </p>
                  <p className="mt-4 text-center font-display text-sm italic opacity-65">
                    {exp.features.join(" · ")}
                  </p>

                  <div className="mt-auto flex justify-center pt-8">
                    <FrostButton
                      variant={exp.buttonVariant}
                      icon={ArrowRight}
                      onClick={() => {
                        frostAudio.playTone("chime");
                        navigate(exp.to, { curtain: true, label: exp.curtainLabel });
                      }}
                    >
                      {exp.cta}
                    </FrostButton>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </section>

        {/* HOW IT WORKS + COUNTDOWN */}
        <div className="frost-stripes-midnight frost-grain relative overflow-hidden">
          <SnowCanvas density={0.35} paused={motionPaused} />

          <section id="how-it-works" className="relative scroll-mt-16 px-5 pb-20 pt-28 text-snow">
            <div className="mx-auto max-w-3xl text-center">
              <p className="caps text-[0.68rem] text-brass">How it works</p>
              <DisplayHeading
                words={["Three", "Small", "Steps"]}
                className="mt-5 text-[2.7rem] text-snow sm:text-7xl"
              />
            </div>

            <ol className="mx-auto mt-16 grid max-w-5xl md:grid-cols-3">
              {[
                {
                  numeral: "I",
                  title: "Choose a destination",
                  body: "Step into the Frost Village, the Crystal Snow Globe Atelier, or the Winter Post Office.",
                },
                {
                  numeral: "II",
                  title: "Make it yours",
                  body: "Sculpt snowmen, hang shimmering baubles, ice gingerbread, paint art, or arrange a miniature 3D globe.",
                },
                {
                  numeral: "III",
                  title: "Keep or share it",
                  body: "Save creations to your mantelpiece, export crisp PNG keepsakes, or send a sealed virtual gift link.",
                },
              ].map((step, i) => (
                <li
                  key={step.numeral}
                  className={`px-8 py-8 text-center md:py-2 ${
                    i > 0 ? "border-t border-aurora/20 md:border-l md:border-t-0" : ""
                  }`}
                >
                  <span className="font-display block text-5xl italic text-brass">
                    {step.numeral}.
                  </span>
                  <h3 className="caps mt-5 text-[0.78rem] text-snow">{step.title}</h3>
                  <p className="mx-auto mt-3.5 max-w-[17rem] text-[0.98rem] leading-relaxed text-frost/80">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* CHRISTMAS COUNTDOWN */}
          <section id="countdown" className="relative scroll-mt-16 px-5 pb-32 pt-8">
            <div className="relative mx-auto max-w-3xl">
              <svg
                viewBox="0 0 200 60"
                className="mx-auto -mb-2 h-12 w-36"
                aria-hidden="true"
              >
                <path
                  d="M100 58 C 92 30, 60 20, 20 2 M100 58 C 108 30, 140 20, 180 2"
                  fill="none"
                  stroke="#e8b86d"
                  strokeWidth="1.5"
                />
              </svg>

              <div
                className="frost-glass relative rounded-2xl px-6 pb-12 pt-14 text-center shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] sm:px-12"
                style={{
                  clipPath: "polygon(10% 0, 90% 0, 100% 11%, 100% 100%, 0 100%, 0 11%)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-5 h-4 w-4 -translate-x-1/2 rounded-full border border-brass bg-cranberry"
                />
                <p className="caps text-[0.65rem] text-brass">The frost observatory</p>

                {countdown.isChristmas ? (
                  <h2 className="font-display mt-5 text-4xl italic text-snow sm:text-6xl">
                    It&apos;s Christmas Morning. Merry everything!
                  </h2>
                ) : (
                  <>
                    <h2 className="font-display mt-4 text-[1.85rem] font-medium leading-tight text-snow sm:text-5xl">
                      Until Christmas morning,{" "}
                      <span className="italic text-brass">{countdown.year}</span>
                    </h2>

                    <div className="mx-auto mt-10 flex max-w-xl border-y border-aurora/25 py-6">
                      <CountdownUnit value={countdown.days} label="Days" />
                      <CountdownUnit value={countdown.hours} label="Hours" />
                      <CountdownUnit value={countdown.minutes} label="Minutes" />
                      <CountdownUnit value={countdown.seconds} label="Seconds" isLast />
                    </div>

                    <p className="font-script mx-auto mt-8 max-w-md text-[2rem] leading-tight text-aurora">
                      {countdown.days > 24
                        ? "plenty of winter nights to build a village or two"
                        : "nearly time to place the final star on the pine"}
                    </p>
                  </>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      <VillagePanoramaFooter onEnter={enterVillage} motionPaused={motionPaused} />
    </>
  );
}
