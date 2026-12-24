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

      <div className="absolute bottom-0 left-1/2 h-[104px] w-[150px] -translate-x-1/2 rounded-b-[4px] bg-[#0e4456] shadow-[0_22px_28px_-14px_rgba(0,0,0,0.65)]">
        <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#e8b86d]" />
        <div className="absolute inset-x-0 top-0 h-2.5 bg-black/20" />
        <div className="absolute bottom-3 right-2 rotate-[-6deg] rounded-sm bg-[#f0f7ff] px-2.5 py-0.5 shadow">
          <span className="font-script text-lg leading-none text-[#0a1d36]">for you</span>
        </div>
      </div>

      <motion.div
        className="absolute bottom-[96px] left-1/2 h-8 w-[166px] rounded-[4px] bg-[#13566b] shadow-md"
        style={{ x: "-50%", originX: 0.96, originY: 1 }}
        animate={isOpen ? { y: -4, rotate: 32, x: "-44%" } : { y: 0, rotate: 0, x: "-50%" }}
        transition={{ type: "spring", stiffness: 200, damping: 14 }}
      >
        <div className="absolute inset-y-0 left-1/2 w-5 -translate-x-1/2 bg-[#e8b86d]" />
        <svg
          viewBox="0 0 80 40"
          className="absolute -top-8 left-1/2 w-20 -translate-x-1/2"
          aria-hidden="true"
        >
          <path d="M40 34 C20 6 4 10 8 24 C11 34 28 34 40 34z" fill="#f8fbff" stroke="#7dd3fc" strokeWidth="1.2" />
          <path d="M40 34 C60 6 76 10 72 24 C69 34 52 34 40 34z" fill="#dbeafe" stroke="#7dd3fc" strokeWidth="1.2" />
          <circle cx="40" cy="33" r="6" fill="#f8fbff" stroke="#e8b86d" strokeWidth="1.5" />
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
    number: "1",
    place: "The Frost Village",
    title: "Winter Playground",
    audience: "Come and play",
    tagline: "A little snowy village full of things to make.",
    description:
      "Wander between glowing shop windows and build a snowman, decorate a tree, ice a gingerbread house, colour, make a model village or try on antlers in Santa's photo booth.",
    features: ["snowmen", "trees", "gingerbread", "colouring", "photo booth"],
    cta: "Enter the village",
    hint: "wave at the snowman",
    to: "/playground",
    curtainLabel: "into the frost village",
    cardClass: "bg-gradient-to-b from-[#0f294a] to-[#08162b] text-snow",
    frameClass: "border-aurora/35",
    accentClass: "text-aurora",
    buttonVariant: "ice",
  },
  {
    id: "globe",
    number: "2",
    place: "The Glass Workshop",
    title: "Your Snow Globe",
    audience: "Make one for yourself",
    tagline: "A tiny winter wonderland, made entirely by you.",
    description:
      "Build your own miniature Christmas world: cottages, trees, snowmen, characters and twinkling lights. Arrange every detail, give it a shake and keep it on your shelf.",
    features: ["houses", "trees", "characters", "lights"],
    cta: "Build your globe",
    hint: "give it a shake",
    to: "/globe",
    curtainLabel: "to the crystal atelier",
    cardClass: "frost-stripes-aurora text-snow",
    frameClass: "border-brass/40",
    accentClass: "text-brass",
    buttonVariant: "ice",
  },
  {
    id: "gifts",
    number: "3",
    place: "The Little Post Office",
    title: "Virtual Gifts",
    audience: "Send someone a surprise",
    tagline: "Send a little happiness, wrapped in a link.",
    description:
      "Wrap up a digital gift box with letters, flowers, music, teddy bears, mystery surprises and little experiences. Personalise it, tie the bow and send it off.",
    features: ["letters", "flowers", "music", "teddies"],
    cta: "Create a gift",
    hint: "lift the lid",
    to: "/gifts",
    curtainLabel: "to the winter post office",
    cardClass: "bg-gradient-to-b from-[#1b2254] to-[#0d1233] text-snow",
    frameClass: "border-frost/30",
    accentClass: "text-[#bae6fd]",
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
    <div className={`flex flex-1 flex-col items-center px-2 sm:px-6 ${isLast ? "" : "border-r border-[#0c4a6e]/20"}`}>
      <div className="relative h-[3.8rem] w-full overflow-hidden sm:h-[6.5rem]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: "-90%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: "90%", opacity: 0 }}
            transition={{ duration: 0.42, ease: EASE }}
            className="font-tall absolute inset-0 text-center text-[3.4rem] font-extralight leading-none tabular-nums text-[#0369a1] sm:text-[6rem]"
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="caps mt-2 text-[0.58rem] text-[#0a1d36]/70">{label}</span>
    </div>
  );
}

function VillagePanoramaFooter({ onEnter, motionPaused }: { onEnter: () => void; motionPaused: boolean }) {
  const groundY = 340;
  return (
    <footer className="relative overflow-hidden bg-[#050d1a]">
      <div className="relative bg-gradient-to-b from-[#050d1a] via-[#081a30] to-[#0d2b45] pt-28">
        <SnowCanvas density={0.6} paused={motionPaused} />

        <div className="relative z-10 mx-auto max-w-3xl px-5 text-center">
          <p className="caps text-[0.68rem] text-aurora">Pull up a chair</p>
          <DisplayHeading
            words={["See", "You", "Inside"]}
            className="mt-5 text-[2.8rem] text-snow sm:text-7xl"
          />
          <p className="mx-auto mt-5 max-w-md font-display text-xl italic text-frost/80">
            The hearth&apos;s already lit. Come in, make something lovely, and stay as long as you like.
          </p>
          <div className="mt-9 flex justify-center">
            <FrostButton variant="ice" onClick={onEnter} className="text-[#0a1d36]">
              Enter FROST
            </FrostButton>
          </div>
        </div>

        {/* Multi-layered SVG Winter Village Panorama */}
        <div className="pointer-events-none relative mt-10 h-[34vh] min-h-[240px] md:h-[46vh]">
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
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Distant Mountains */}
            <path
              d="M0 250 L110 182 L190 226 L330 138 L440 214 L560 168 L690 232 L820 150 L960 222 L1080 160 L1210 228 L1330 176 L1440 214 L1440 400 L0 400Z"
              fill="#0a2038"
            />
            {[
              [330, 138],
              [820, 150],
              [1080, 160],
              [110, 182],
              [560, 168],
              [1330, 176],
            ].map(([px, py]) => (
              <polygon
                key={px}
                points={`${px},${py} ${px - 22},${py + 20} ${px - 10},${py + 15} ${px},${py + 24} ${px + 10},${py + 14} ${px + 22},${py + 20}`}
                fill="#dbeafe"
                opacity="0.75"
              />
            ))}

            {/* Mid-ground hill */}
            <path
              d="M0 300 C200 236 380 266 560 246 C760 222 900 200 1080 236 C1240 266 1340 236 1440 226 L1440 400 L0 400Z"
              fill="#0e2c3e"
            />

            {/* Background Christmas Pines with Star */}
            {[196, 528, 1030, 1360].map((tx, idx) => (
              <g key={tx} transform={`translate(${tx} ${groundY}) scale(${0.85 + (idx % 3) * 0.2})`}>
                <rect x="-5" y="-14" width="10" height="16" fill="#3a2418" />
                <polygon points="0,-118 -30,-66 30,-66" fill="#11453e" />
                <polygon points="0,-92 -40,-38 40,-38" fill="#0d3b34" />
                <polygon points="0,-64 -50,-10 50,-10" fill="#0a2e28" />
                <path
                  d="M0 -134 l4 9 9.5 .7 -7.3 6.2 2.3 9.3 -8.5 -5.1 -8.5 5.1 2.3 -9.3 -7.3 -6.2 9.5 -.7z"
                  fill="#e8b86d"
                />
              </g>
            ))}

            {/* Clock Tower Centerpiece */}
            <g>
              <rect x="584" y={groundY - 112} width="130" height="112" fill="#cbd5e1" />
              <polygon points={`574,${groundY - 110} 649,${groundY - 168} 724,${groundY - 110}`} fill="#164e63" />
              <polyline
                points={`572,${groundY - 111} 649,${groundY - 170} 726,${groundY - 111}`}
                fill="none"
                stroke="#f0f9ff"
                strokeWidth="8"
                strokeLinejoin="round"
              />
              <rect x="624" y={groundY - 214} width="50" height="214" fill="#e2e8f0" />
              <polygon points={`616,${groundY - 212} 649,${groundY - 292} 682,${groundY - 212}`} fill="#0f294a" />
              <polyline
                points={`614,${groundY - 213} 649,${groundY - 294} 684,${groundY - 213}`}
                fill="none"
                stroke="#f0f9ff"
                strokeWidth="6"
                strokeLinejoin="round"
              />
              <circle cx="649" cy={groundY - 182} r="15" fill="#fef3c7" className="animate-frost-flicker" />
              <circle cx="649" cy={groundY - 182} r="15" fill="none" stroke="#e8b86d" strokeWidth="2.5" />
              <path d={`M649 ${groundY - 182} v-9 M649 ${groundY - 182} l6 4`} stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
              <path d={`M637 ${groundY - 150} h24 v-14 a12 12 0 0 0 -24 0z`} fill="#fbbf24" className="animate-frost-flicker" />
              <path d={`M600 ${groundY - 40} h22 v-26 a11 11 0 0 0 -22 0z`} fill="#fbbf24" className="animate-frost-flicker" />
              <path d={`M676 ${groundY - 40} h22 v-26 a11 11 0 0 0 -22 0z`} fill="#fbbf24" className="animate-frost-flicker" />
              <rect x="637" y={groundY - 46} width="24" height="46" rx="12" fill="#0f172a" />
              <circle cx="649" cy={groundY - 34} r="7" fill="none" stroke="#0d9488" strokeWidth="4" />
              <circle cx="649" cy={groundY - 28} r="2" fill="#e8b86d" />
              <path
                d={`M649 ${groundY - 318} l5 11 12 1 -9 7.5 3 11.5 -11 -6.5 -11 6.5 3 -11.5 -9 -7.5 12 -1z`}
                fill="#e8b86d"
                className="animate-frost-twinkle"
              />
            </g>

            {/* Village Cottages (Nordic Fjord, Slate, Glacier & Brass Palette) */}
            {[
              { x: 40, w: 112, h: 92, rh: 58, wall: "#1e3a5f", roof: "#0c4a6e" },
              { x: 236, w: 132, h: 124, rh: 70, wall: "#e2e8f0", roof: "#164e63" },
              { x: 392, w: 96, h: 84, rh: 54, wall: "#0f766e", roof: "#0f294a" },
              { x: 740, w: 122, h: 100, rh: 64, wall: "#334155", roof: "#1e3a5f" },
              { x: 880, w: 100, h: 132, rh: 58, wall: "#0c4a6e", roof: "#0a2e28" },
              { x: 1086, w: 126, h: 96, rh: 64, wall: "#f0f9ff", roof: "#1e3a5f" },
              { x: 1232, w: 98, h: 82, rh: 54, wall: "#115e59", roof: "#071b2e" },
              { x: 1392, w: 100, h: 110, rh: 60, wall: "#1e3a5f", roof: "#0f766e" },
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
                    stroke="#f0f9ff"
                    strokeWidth="8"
                    strokeLinejoin="round"
                  />
                  <rect x={h.x + 16} y={topY + 16} width="14" height="18" rx="1.5" fill="#fbbf24" className="animate-frost-flicker" />
                  <rect x={h.x + h.w - 30} y={topY + 16} width="14" height="18" rx="1.5" fill="#fbbf24" className="animate-frost-flicker" />
                  <rect x={h.x + h.w / 2 - 10} y={groundY - 34} width="20" height="34" rx="10" fill="#0f172a" />
                </g>
              );
            })}

            {/* Foreground Pines, Lamp, Snowman, Gifts */}
            <g transform="translate(0 150)">
              {[
                { x: 60, base: 250, h: 250 },
                { x: 170, base: 262, h: 190 },
                { x: 1290, base: 262, h: 200 },
                { x: 1390, base: 250, h: 260 },
              ].map((p) => (
                <g key={p.x} transform={`translate(${p.x} ${p.base})`}>
                  <rect x="-6" y="-16" width="12" height="18" fill="#1e293b" />
                  {[0, 0.28, 0.52].map((off, idx) => {
                    const top = -p.h + off * p.h;
                    const bot = -p.h + (off + 0.48) * p.h;
                    const hw = p.h * 0.42 * (0.55 + idx * 0.25);
                    return (
                      <polygon
                        key={idx}
                        points={`0,${top} ${-hw},${bot} ${hw},${bot}`}
                        fill="#061626"
                      />
                    );
                  })}
                </g>
              ))}

              {/* Lamp post with aurora scarf */}
              <g>
                <circle cx="1000" cy="132" r="56" fill="url(#footerLampGlow)" className="animate-frost-flicker" />
                <rect x="997" y="140" width="6" height="110" fill="#0f172a" />
                <rect x="986" y="118" width="28" height="24" rx="3" fill="#0f172a" />
                <rect x="990" y="122" width="20" height="16" rx="2" fill="#fbbf24" />
                <path d="M984 118 l16 -12 16 12z" fill="#0f172a" />
                <rect x="984" y="114" width="32" height="5" rx="2.5" fill="#f0f9ff" />
                <path d="M1003 168 q20 4 22 22" stroke="#38bdf8" strokeWidth="5" fill="none" strokeLinecap="round" />
              </g>

              {/* Foreground Snowman */}
              <g transform="translate(470 232)">
                <ellipse cx="0" cy="12" rx="38" ry="6" fill="#94a3b8" opacity="0.5" />
                <circle cx="0" cy="-6" r="26" fill="#f0f9ff" />
                <circle cx="0" cy="-46" r="19" fill="#f0f9ff" />
                <circle cx="0" cy="-76" r="14" fill="#f0f9ff" />
                <path d="M-12 -62 q12 8 24 0 l2 6 q-14 6 -28 0z" fill="#0369a1" />
                <path d="M8 -60 l6 18 -9 -2z" fill="#38bdf8" />
                <rect x="-13" y="-104" width="26" height="18" rx="2" fill="#0f172a" />
                <rect x="-19" y="-88" width="38" height="5" rx="2" fill="#0f172a" />
                <rect x="-13" y="-94" width="26" height="4" fill="#e8b86d" />
                <circle cx="-5" cy="-79" r="1.8" fill="#0f172a" />
                <circle cx="5" cy="-79" r="1.8" fill="#0f172a" />
                <path d="M0 -75 l12 3 -12 2z" fill="#f97316" />
              </g>

              {/* Tiny Gifts */}
              <g transform="translate(780 238)">
                <rect x="-30" y="-24" width="30" height="24" fill="#0369a1" />
                <rect x="-17" y="-24" width="5" height="24" fill="#e8b86d" />
                <rect x="2" y="-34" width="26" height="34" fill="#1e3a5f" />
                <rect x="12.5" y="-34" width="5" height="34" fill="#e8b86d" />
              </g>

              <path
                d="M0 214 C220 178 420 232 700 212 C960 192 1180 226 1440 200 L1440 300 L0 300Z"
                fill="url(#footerSnowGround)"
              />
            </g>
          </svg>
        </div>
      </div>

      <div className="bg-[#edf5fc] px-6 py-6 text-[#0a1d36]">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-sm sm:flex-row">
          <FrostWordmark className="text-base text-[#0a1d36]" />
          <p className="font-display text-lg italic text-[#0a1d36]/75">
            crafted with starlight, frost &amp; warm cocoa
          </p>
          <p className="caps text-[0.58rem] text-[#0a1d36]/60">
            © {new Date().getFullYear()} FROST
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

  const enterFrost = useCallback(() => {
    frostAudio.playTone("chime");
    navigate("/#experiences", { curtain: true, label: "welcome inside" });
    window.setTimeout(() => {
      document.getElementById("experiences")?.scrollIntoView({ behavior: "auto" });
    }, 560);
  }, []);

  const scrollToExperiences = useCallback(() => {
    document.getElementById("experiences")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (window.location.hash === "#experiences") {
      window.setTimeout(() => {
        document.getElementById("experiences")?.scrollIntoView({ behavior: "smooth" });
      }, 200);
    }
  }, []);

  return (
    <>
      <InvitationGate onEnter={handleReady} />
      <FrostHeader
        onEnter={enterFrost}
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
            <div className="relative z-20 px-4 pt-16 text-center sm:pt-24">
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
                  <FrostButton variant="brass" onClick={enterFrost} icon={ArrowRight}>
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
                  className="aspect-square h-[clamp(240px,42vh,460px)] w-[clamp(240px,42vh,460px)] max-w-[82vw] sm:h-[clamp(270px,46vh,460px)] sm:w-[clamp(270px,46vh,460px)] sm:max-w-[84vw]"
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

        {/* THREE FROZEN DOORS */}
        <section
          id="experiences"
          className="frost-grain relative scroll-mt-16 bg-[#edf5fc] px-5 pb-28 pt-24 text-[#0a1d36] sm:pt-32"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="caps text-[0.68rem] text-[#0369a1]">Pick a destination</p>
            <DisplayHeading
              words={["Three", "Frozen", "Doors"]}
              className="mt-5 text-[2.9rem] text-[#0a1d36] sm:text-7xl"
            />
            <p className="mx-auto mt-5 max-w-md font-display text-xl italic leading-relaxed text-[#0a1d36]/75">
              Every door in FROST leads somewhere different. Some things you make for the people you love, and some you make just for you.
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
                  className={`frost-grain relative flex h-full flex-col rounded-b-[4px] rounded-t-[999px] px-7 pb-9 pt-14 shadow-[0_30px_40px_-30px_rgba(6,14,26,0.55)] sm:px-9 ${exp.cardClass}`}
                >
                  <div
                    className={`pointer-events-none absolute inset-2.5 rounded-b-[2px] rounded-t-[999px] border ${exp.frameClass}`}
                  />
                  <p className="font-script text-center text-[2.6rem] leading-none text-brass">
                    No. {exp.number}
                  </p>
                  <p className="caps mt-2 text-center text-[0.62rem] opacity-75">{exp.place}</p>

                  <div className="relative mt-4 flex h-[280px] items-center justify-center">
                    {exp.id === "playground" && <SnowmanCardArt active={isHover} />}
                    {exp.id === "globe" && <SnowGlobeSvgFallback showBadge />}
                    {exp.id === "gifts" && <GiftBoxCardArt active={isHover} />}
                  </div>

                  <p className="text-center font-display text-sm italic opacity-65">{exp.hint}</p>
                  <div className="mx-auto mt-5 h-px w-16 bg-current opacity-30" />

                  <p className="caps mt-5 text-center text-[0.62rem] opacity-80">{exp.audience}</p>
                  <h3 className="font-display mt-2.5 text-center text-[2.2rem] font-medium leading-none">
                    {exp.title}
                  </h3>
                  <p className={`font-display mt-3.5 text-center text-[1.15rem] italic leading-snug ${exp.accentClass}`}>
                    {exp.tagline}
                  </p>
                  <p className="mt-4 text-center text-[0.98rem] leading-relaxed text-snow/85">
                    {exp.description}
                  </p>
                  <p className="mt-4 text-center font-display text-sm italic opacity-65">
                    {exp.features.join(" · ")}
                  </p>

                  <div className="mt-auto flex justify-center pt-8">
                    <FrostButton
                      variant={exp.buttonVariant}
                      icon={ArrowRight}
                      className="text-[#0a1d36]"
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
        <div className="frost-stripes-fjord frost-grain relative overflow-hidden">
          <SnowCanvas density={0.4} paused={motionPaused} />

          <section id="how-it-works" className="relative scroll-mt-16 px-5 pb-20 pt-28 text-snow">
            <div className="mx-auto max-w-3xl text-center">
              <p className="caps text-[0.68rem] text-aurora">How it works</p>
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
                  body: "Wander into the Winter Playground, the Glass Workshop or the Little Post Office.",
                },
                {
                  numeral: "II",
                  title: "Make it yours",
                  body: "Build a snowman, hang the baubles, ice the gingerbread, colour, try on antlers: every little detail is yours.",
                },
                {
                  numeral: "III",
                  title: "Keep it or send it",
                  body: "Keep your creations on the mantelpiece, download them, or wrap a gift in a link for someone you love.",
                },
              ].map((step, i) => (
                <li
                  key={step.numeral}
                  className={`px-8 py-8 text-center md:py-2 ${
                    i > 0 ? "border-t border-aurora/25 md:border-l md:border-t-0" : ""
                  }`}
                >
                  <span className="font-display block text-5xl italic text-brass">
                    {step.numeral}.
                  </span>
                  <h3 className="caps mt-5 text-[0.78rem] text-snow">{step.title}</h3>
                  <p className="mx-auto mt-3.5 max-w-[16rem] text-[1.02rem] leading-relaxed text-frost/80">
                    {step.body}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* CHRISTMAS COUNTDOWN GIFT TAG */}
          <section id="countdown" className="relative scroll-mt-16 px-5 pb-32 pt-10">
            <div className="relative mx-auto max-w-3xl">
              <svg
                viewBox="0 0 200 60"
                className="mx-auto -mb-3 h-14 w-40"
                aria-hidden="true"
              >
                <path
                  d="M100 58 C 92 30, 60 20, 20 2 M100 58 C 108 30, 140 20, 180 2"
                  fill="none"
                  stroke="#7dd3fc"
                  strokeWidth="1.5"
                />
              </svg>

              <div
                className="frost-grain relative bg-[#e6f0f9] px-6 pb-12 pt-16 text-center text-[#0a1d36] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.65)] sm:px-14"
                style={{
                  clipPath: "polygon(14% 0, 86% 0, 100% 12%, 100% 100%, 0 100%, 0 12%)",
                }}
              >
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-5 h-4 w-4 -translate-x-1/2 rounded-full border border-[#7dd3fc] bg-[#071b2e]"
                />
                <p className="caps text-[0.65rem] text-[#0369a1]">The frost clock</p>

                {countdown.isChristmas ? (
                  <h2 className="font-display mt-5 text-4xl italic text-[#0a1d36] sm:text-6xl">
                    It&apos;s Christmas. Merry everything.
                  </h2>
                ) : (
                  <>
                    <h2 className="font-display mt-5 text-[1.9rem] font-medium leading-tight text-[#0a1d36] sm:text-5xl">
                      Until Christmas morning,{" "}
                      <span className="italic text-[#0369a1]">{countdown.year}</span>
                    </h2>

                    <div className="mx-auto mt-10 flex max-w-xl border-y border-[#0c4a6e]/20 py-6">
                      <CountdownUnit value={countdown.days} label="Days" />
                      <CountdownUnit value={countdown.hours} label="Hours" />
                      <CountdownUnit value={countdown.minutes} label="Minutes" />
                      <CountdownUnit value={countdown.seconds} label="Seconds" isLast />
                    </div>

                    <p className="font-script mx-auto mt-8 max-w-md text-[1.9rem] leading-tight text-[#0c4a6e]">
                      {countdown.days > 24
                        ? "plenty of winter nights to build a snowman or two"
                        : "nearly time to hang the last star on the pine"}
                    </p>
                  </>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>

      <VillagePanoramaFooter onEnter={enterFrost} motionPaused={motionPaused} />
    </>
  );
}
