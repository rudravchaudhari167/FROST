import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Award, Flame, Music2, Sparkles, Wind, Bell } from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { SnowCanvas } from "../../components/SnowCanvas";
import { FrostElf } from "../../components/FrostElf";
import { FrostLink, navigate } from "../../lib/router";
import { frostAudio } from "../../lib/audio";
import { ALL_STICKERS, listCreations, listUnlockedStickers } from "../../lib/storage";

interface VillageBuilding {
  id: string;
  name: string;
  blurb: string;
  badge: string;
  xPct: number;
  yPct: number;
  icon: string;
  activities: { label: string; to: string }[];
}

const BUILDINGS: VillageBuilding[] = [
  {
    id: "cottage",
    name: "Cosy Cottage",
    blurb: "Your mantelpiece: everything you've crafted, plus your winter sticker book.",
    badge: "Gallery",
    xPct: 16,
    yPct: 58,
    icon: "🏡",
    activities: [{ label: "My Creations & Stickers", to: "/playground/creations" }],
  },
  {
    id: "bakery",
    name: "Gingerbread Bakery",
    blurb: "Frost a warm gingerbread chalet with peppermint candy, snow drips, and icing.",
    badge: "Bake & Ice",
    xPct: 33,
    yPct: 38,
    icon: "🍪",
    activities: [{ label: "Decorate a gingerbread house", to: "/playground/gingerbread" }],
  },
  {
    id: "art",
    name: "Art Studio",
    blurb: "Colour hand-drawn Christmas illustrations with flood-fill bucket and sparkle brushes.",
    badge: "Paint",
    xPct: 28,
    yPct: 74,
    icon: "🎨",
    activities: [{ label: "Open Colouring Studio", to: "/playground/colouring" }],
  },
  {
    id: "square",
    name: "Christmas Square",
    blurb: "Trim the towering town pine with glowing fairy lights, ornaments, and a star.",
    badge: "Decorate",
    xPct: 50,
    yPct: 50,
    icon: "🎄",
    activities: [{ label: "Design a Christmas tree", to: "/playground/tree" }],
  },
  {
    id: "toyshop",
    name: "The Model Village",
    blurb: "Arrange cottages, chapels, pines, lamps, and snowmen into your own mini village.",
    badge: "Build",
    xPct: 68,
    yPct: 36,
    icon: "🏘️",
    activities: [{ label: "Make a mini village", to: "/playground/village" }],
  },
  {
    id: "park",
    name: "Snowy Park",
    blurb: "Sculpt a smiling snowman or step into the Crystal Snow Globe Atelier.",
    badge: "Sculpt",
    xPct: 65,
    yPct: 73,
    icon: "⛄",
    activities: [
      { label: "Build a snowman", to: "/playground/snowman" },
      { label: "Snow globe atelier", to: "/globe" },
    ],
  },
  {
    id: "booth",
    name: "Santa's Photo Booth",
    blurb: "Try on reindeer antlers, Santa hats, and a glowing red nose on camera or photo!",
    badge: "Snap",
    xPct: 84,
    yPct: 64,
    icon: "📸",
    activities: [{ label: "Step into the photo booth", to: "/playground/photobooth" }],
  },
  {
    id: "workshop",
    name: "Winter Post Office",
    blurb: "Pack a virtual gift box with letters, carols, flowers, and vouchers to share.",
    badge: "Send Gift",
    xPct: 83,
    yPct: 35,
    icon: "🎁",
    activities: [{ label: "Open the gift shop", to: "/gifts" }],
  },
];

const ELF_TIPS = [
  "Click any glowing lantern in the village to enter that workshop!",
  "Mix fireplace crackle and music box chimes in the sound bar below.",
  "Every finished creation earns a shiny badge in your Cosy Cottage Sticker Book.",
  "Want to send a surprise to a friend? Visit the Winter Post Office!",
];

export function VillageMap() {
  const [selected, setSelected] = useState<VillageBuilding>(BUILDINGS[3]);
  const [tipIndex, setTipIndex] = useState(0);
  const [activeAudio, setActiveAudio] = useState<string[]>(() => frostAudio.getActiveTracks());
  const unlockedCount = listUnlockedStickers().length;
  const creationsCount = listCreations().length;

  useEffect(() => {
    document.title = "The Frost Village · Playground · FROST";
    return frostAudio.subscribe(() => setActiveAudio(frostAudio.getActiveTracks()));
  }, []);

  const toggleSound = (track: "fireplace" | "wind" | "bells" | "musicbox") => {
    frostAudio.toggleAmbient(track);
  };

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader
        back="/"
        backLabel="FROST Home"
        title="The Frost Village"
        right={
          <FrostLink
            to="/playground/creations"
            curtain
            curtainLabel="opening mantelpiece"
            className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-brass/50 bg-brass/15 px-3.5 text-[0.58rem] text-brass hover:bg-brass hover:text-glacier"
          >
            <Award className="h-3.5 w-3.5" />
            <span>
              {unlockedCount}/{ALL_STICKERS.length} Stickers
            </span>
          </FrostLink>
        }
      />

      <main className="mx-auto max-w-[1380px] px-4 py-6 sm:px-8">
        {/* Ambient Sound Bar + Elf */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="caps mr-1 text-[0.58rem] text-aurora">Village Ambience:</span>
            {(
              [
                { id: "fireplace", label: "Hearth", Icon: Flame },
                { id: "wind", label: "Arctic Wind", Icon: Wind },
                { id: "bells", label: "Sleigh Bells", Icon: Bell },
                { id: "musicbox", label: "Music Box", Icon: Music2 },
              ] as const
            ).map(({ id, label, Icon }) => {
              const on = activeAudio.includes(id);
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleSound(id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-colors ${
                    on
                      ? "border-brass bg-brass text-glacier"
                      : "border-aurora/25 bg-midnight/70 text-frost/80 hover:border-brass/60"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          <FrostLink
            to="/playground/creations"
            curtain
            curtainLabel="my creations"
            className="text-xs font-medium text-frost/80 underline decoration-brass/50 underline-offset-4 hover:text-brass"
          >
            View Mantelpiece ({creationsCount} saved)
          </FrostLink>
        </div>

        {/* Interactive Village Canvas + Inspector */}
        <div className="grid gap-6 lg:grid-cols-[1.45fr_0.75fr]">
          {/* Interactive Panoramic Map */}
          <section
            aria-label="Interactive Frost Village Map"
            className="frost-glass frost-grain relative min-h-[440px] overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top,#164e63_0%,#0b1d35_55%,#060e1a_100%)] sm:min-h-[540px]"
          >
            <SnowCanvas density={0.5} />

            {/* Background SVG snowy hills & moon */}
            <svg
              viewBox="0 0 1000 600"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <circle cx="820" cy="105" r="42" fill="#fef3c7" opacity="0.88" />
              <circle cx="820" cy="105" r="72" fill="#fef3c7" opacity="0.1" />
              <path
                d="M0 320 L140 210 L270 290 L430 165 L580 280 L740 185 L890 265 L1000 220 L1000 600 L0 600Z"
                fill="#0b1f33"
              />
              <path
                d="M0 400 C240 340 460 390 680 355 C840 330 940 365 1000 350 L1000 600 L0 600Z"
                fill="#113340"
              />
              <path
                d="M0 470 C240 430 500 490 760 445 C880 425 950 450 1000 440 L1000 600 L0 600Z"
                fill="#dbeafe"
                opacity="0.16"
              />
              {/* Winding lantern path */}
              <path
                d="M140 480 Q340 420 500 440 T850 420"
                fill="none"
                stroke="#e8b86d"
                strokeOpacity="0.32"
                strokeWidth="4"
                strokeDasharray="10 12"
              />
            </svg>

            {/* Building Hotspots */}
            {BUILDINGS.map((b) => {
              const isSelected = selected.id === b.id;
              return (
                <motion.button
                  key={b.id}
                  type="button"
                  onClick={() => {
                    setSelected(b);
                    frostAudio.playTone("pop");
                  }}
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.96 }}
                  style={{ left: `${b.xPct}%`, top: `${b.yPct}%` }}
                  aria-pressed={isSelected}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-2xl border px-3 py-2 text-center backdrop-blur-md transition-all ${
                    isSelected
                      ? "z-20 border-brass bg-brass/25 shadow-[0_0_28px_rgba(232,184,109,0.45)]"
                      : "z-10 border-aurora/35 bg-glacier/75 hover:border-brass/70"
                  }`}
                >
                  <span className="block text-2xl sm:text-3xl" aria-hidden="true">
                    {b.icon}
                  </span>
                  <span className="mt-1 block whitespace-nowrap font-display text-xs font-semibold text-snow sm:text-sm">
                    {b.name}
                  </span>
                  <span className="caps hidden text-[0.5rem] text-brass sm:block">{b.badge}</span>
                </motion.button>
              );
            })}
          </section>

          {/* Selected Workshop Card + Quick Directory */}
          <aside className="flex flex-col gap-5">
            <div className="frost-glass rounded-3xl p-6">
              <div className="flex items-center gap-3">
                <span className="grid h-14 w-14 place-items-center rounded-2xl border border-brass/40 bg-midnight text-3xl">
                  {selected.icon}
                </span>
                <div>
                  <p className="caps text-[0.58rem] text-brass">{selected.badge}</p>
                  <h2 className="font-display text-3xl text-snow">{selected.name}</h2>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-frost/85">{selected.blurb}</p>

              <div className="mt-6 flex flex-col gap-2.5">
                {selected.activities.map((act) => (
                  <button
                    key={act.to}
                    type="button"
                    onClick={() => {
                      frostAudio.playTone("chime");
                      navigate(act.to, { curtain: true, label: act.label });
                    }}
                    className="caps inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-brass bg-brass px-5 text-[0.64rem] text-glacier transition-transform hover:scale-[1.02]"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {act.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="frost-glass rounded-3xl p-5">
              <FrostElf
                size={84}
                message={ELF_TIPS[tipIndex % ELF_TIPS.length]}
                onClick={() => {
                  setTipIndex((i) => i + 1);
                  frostAudio.playTone("pop");
                }}
              />
            </div>

            {/* Mobile-friendly All Workshops List */}
            <div className="frost-glass rounded-3xl p-5">
              <p className="caps mb-3 text-[0.6rem] text-aurora">All Village Doors</p>
              <div className="grid grid-cols-2 gap-2">
                {BUILDINGS.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() =>
                      navigate(b.activities[0].to, { curtain: true, label: b.name })
                    }
                    className="flex items-center gap-2 rounded-xl border border-aurora/20 bg-glacier/60 px-3 py-2 text-left text-xs text-frost/90 hover:border-brass hover:text-brass"
                  >
                    <span>{b.icon}</span>
                    <span className="truncate font-medium">{b.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
