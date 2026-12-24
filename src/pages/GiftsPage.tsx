import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Copy,
  Eye,
  Flower2,
  Gift,
  Heart,
  Lightbulb,
  Mail,
  Music2,
  PawPrint,
  Pencil,
  Play,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { StudioHeader } from "../components/StudioHeader";
import { FrostButton } from "../components/FrostButton";
import { FrostElf } from "../components/FrostElf";
import { SnowCanvas } from "../components/SnowCanvas";
import {
  createDefaultScrapbook,
  isScrapbookVariant,
  readScrapbookData,
  ScrapbookWorkbench,
  StickerIcon,
} from "../components/ScrapbookWorkbench";
import {
  DEFAULT_WRAP_CONFIG,
  PresentPreviewSvg,
  type WrapConfig,
  WrapTableWorkbench,
} from "../components/WrapTableWorkbench";
import { frostAudio } from "../lib/audio";
import { matchRoute, navigate } from "../lib/router";
import {
  deleteLocalGift,
  fetchSharedGift,
  getLocalGift,
  listGifts,
  publishOrSaveGift,
  saveLocalGift,
  uid,
  type GiftItem,
  type GiftItemType,
  type VirtualGift,
} from "../lib/storage";

const GIFT_IDEAS: Omit<VirtualGift, "id" | "createdAt" | "updatedAt" | "status">[] = [
  {
    recipient: "Someone Special",
    sender: "With love",
    heading: "A Cosy Night In",
    wrapTheme: "cranberry",
    ribbonColor: "gold",
    sealText: "FR",
    items: [
      {
        id: "gi-1",
        type: "letter",
        title: "For a cold December evening",
        body: "Blankets on, lights low. Whenever you feel like slowing down tonight, open this little box and remember you're cherished.",
      },
      {
        id: "gi-2",
        type: "music",
        title: "Silent Night Music Box",
        body: "Press play for a quiet winter carol.",
        variant: "silent",
      },
      {
        id: "gi-3",
        type: "teddy",
        title: "Snowy Polar Bear",
        body: "Sending a warm winter hug across the miles.",
        variant: "Polar Bear",
      },
    ],
  },
  {
    recipient: "My Favourite Person",
    sender: "Me",
    heading: "Coffee & Cocoa Date",
    wrapTheme: "pine",
    ribbonColor: "gold",
    sealText: "★",
    items: [
      {
        id: "gi-4",
        type: "coupon",
        title: "A hot cocoa date, my treat",
        body: "Redeemable any snowy afternoon for peppermint mochas, pastries, and a long walk under the fairy lights.",
      },
      {
        id: "gi-5",
        type: "flowers",
        title: "Winter Poinsettia Bouquet",
        body: "Crimson blooms and frosted pine sprigs.",
        variant: "Poinsettia & Pine",
      },
    ],
  },
  {
    recipient: "Dear Friend",
    sender: "A Secret Elf",
    heading: "Under the Aurora",
    wrapTheme: "midnight",
    ribbonColor: "ice",
    sealText: "❄",
    items: [
      {
        id: "gi-6",
        type: "mystery",
        title: "A Winter Fortune",
        body: "May the year ahead bring warm hearths, unexpected wonders, and gentle snowfalls on quiet mornings.",
      },
      {
        id: "gi-7",
        type: "music",
        title: "Frost Waltz",
        body: "A sparkling holiday chime just for you.",
        variant: "frost",
      },
    ],
  },
];

function createEmptyGift(): VirtualGift {
  return {
    id: uid("gift"),
    recipient: "",
    sender: "",
    heading: "A little Christmas surprise",
    wrapTheme: "cranberry",
    ribbonColor: "gold",
    sealText: "❄",
    items: [],
    status: "draft",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

const ITEM_TYPES: { type: GiftItemType; label: string; Icon: React.ElementType; defaultTitle: string; defaultBody: string }[] = [
  { type: "letter", label: "Letter", Icon: Mail, defaultTitle: "A Holiday Note", defaultBody: "Thinking of you this Christmas season." },
  { type: "flowers", label: "Bouquet", Icon: Flower2, defaultTitle: "Winter Bouquet", defaultBody: "Fresh holly, mistletoe, and snowy white roses." },
  { type: "music", label: "Carol", Icon: Music2, defaultTitle: "Music Box Carol", defaultBody: "Play this gentle winter chime.", },
  { type: "teddy", label: "Plush", Icon: PawPrint, defaultTitle: "Polar Bear Plush", defaultBody: "A soft companion for cold winter nights." },
  { type: "coupon", label: "Voucher", Icon: Coffee, defaultTitle: "Hot Cocoa Treat", defaultBody: "Good for one cosy café outing together." },
  { type: "mystery", label: "Mystery", Icon: Sparkles, defaultTitle: "Christmas Fortune", defaultBody: "Something wonderful is waiting for you this winter!" },
];

function readSavedWrapConfig(gift: VirtualGift): WrapConfig {
  if (gift.wrapConfig) return gift.wrapConfig;
  try {
    const saved = localStorage.getItem(`frost:wrap:${gift.id}`);
    if (saved) {
      return { ...DEFAULT_WRAP_CONFIG, ...(JSON.parse(saved) as Partial<WrapConfig>) };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_WRAP_CONFIG;
}

function CozyGiftRoomBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      aria-hidden="true"
      style={{
        backgroundColor: "#081c30",
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(125,211,252,0.04) 0px, rgba(125,211,252,0.04) 36px, transparent 36px, transparent 72px)",
      }}
    >
      {/* Top Draped Garland + Fairy Lights + Crimson Bows */}
      <svg viewBox="0 0 1440 120" className="absolute inset-x-0 top-0 h-28 w-full" preserveAspectRatio="xMidYMin slice">
        {Array.from({ length: 6 }, (_, s) => {
          const x0 = s * 240;
          return (
            <g key={s}>
              <path
                d={`M${x0} 18 Q${x0 + 120} 86 ${x0 + 240} 18`}
                fill="none"
                stroke="#0f3d2e"
                strokeWidth="20"
                strokeLinecap="round"
              />
              <path
                d={`M${x0} 18 Q${x0 + 120} 86 ${x0 + 240} 18`}
                fill="none"
                stroke="#155e43"
                strokeWidth="12"
                strokeLinecap="round"
              />
              {[0.2, 0.4, 0.6, 0.8].map((t, bi) => {
                const bx = x0 + 240 * t;
                const by = 18 + Math.sin(t * Math.PI) * 34;
                const col = ["#fef08a", "#fb7185", "#7dd3fc", "#fbbf24"][(s + bi) % 4];
                return (
                  <g key={bi}>
                    <circle cx={bx} cy={by} r="12" fill={col} opacity="0.28" />
                    <circle cx={bx} cy={by} r="5" fill={col} />
                  </g>
                );
              })}
              {/* Small bow between swags */}
              <g transform={`translate(${x0} 18)`}>
                <path d="M0 0 L-12 -8 L-10 8 Z M0 0 L12 -8 L10 8 Z" fill="#b91c1c" />
                <circle r="4" fill="#991b1b" />
              </g>
            </g>
          );
        })}
      </svg>

      {/* Left Side: Curtained Snowy Window + Tree Peek + Wrapped Gifts */}
      <svg
        viewBox="0 0 360 720"
        className="absolute bottom-14 left-0 hidden h-[82vh] w-[26vw] max-w-[340px] lg:block"
        preserveAspectRatio="xMinYMax meet"
      >
        {/* Window Frame & Night Sky */}
        <rect x="28" y="135" width="220" height="310" fill="#1e293b" />
        <clipPath id="giftRoomWin">
          <rect x="42" y="149" width="192" height="282" />
        </clipPath>
        <g clipPath="url(#giftRoomWin)">
          <rect x="42" y="149" width="192" height="282" fill="#0d1e3a" />
          <circle cx="176" cy="206" r="24" fill="#fef3c7" opacity="0.92" />
          <path d="M40 365 Q138 334 236 372 L236 435 L40 435Z" fill="#e2effa" />
          <polygon points="88,368 68,308 108,308" fill="#0f3d2e" />
          <polygon points="88,370 62,370 88,296 114,370" fill="#14532d" />
          {Array.from({ length: 18 }, (_, i) => {
            const sx = 50 + ((i * 31) % 175);
            const sy = 158 + ((i * 47) % 245);
            const dur = 4.2 + (i % 4) * 0.8;
            return (
              <circle key={i} cx={sx} cy={sy} r={i % 3 === 0 ? 3 : 2} fill="#ffffff" opacity="0.88">
                <animate
                  attributeName="cy"
                  from="148"
                  to="434"
                  dur={`${dur.toFixed(1)}s`}
                  begin={`-${(i * 0.45).toFixed(2)}s`}
                  repeatCount="indefinite"
                />
              </circle>
            );
          })}
        </g>
        <rect x="135" y="149" width="6" height="282" fill="#e2e8f0" />
        <rect x="42" y="286" width="192" height="6" fill="#e2e8f0" />
        <rect x="24" y="428" width="228" height="16" rx="2" fill="#e2e8f0" />
        {/* Velvet Curtains */}
        <path d="M16 122 H62 L52 465 H10Z" fill="#991b1b" />
        <path d="M214 122 H260 L264 465 H224Z" fill="#991b1b" />
        <rect x="4" y="112" width="268" height="12" rx="6" fill="#7c4728" />

        {/* Christmas Tree Edge Peeking on Left */}
        <g transform="translate(268 680)">
          <polygon points="0,-320 -95,-180 95,-180" fill="#14532d" />
          <polygon points="0,-240 -118,-75 118,-75" fill="#0f3d2e" />
          <polygon points="0,-160 -132,12 132,12" fill="#14532d" />
          <circle cx="-38" cy="-190" r="8" fill="#ef4444" />
          <circle cx="-22" cy="-125" r="7" fill="#fbbf24" />
          <circle cx="-62" cy="-95" r="7" fill="#7dd3fc" />
          <circle cx="-48" cy="-35" r="8" fill="#f4a8c4" />
        </g>

        {/* Floor Presents */}
        <g transform="translate(185 660)">
          <rect x="0" y="0" width="54" height="54" rx="3" fill="#b91c1c" />
          <rect x="23" y="0" width="8" height="54" fill="#f8fbff" />
        </g>
        <g transform="translate(295 668)">
          <rect x="0" y="0" width="60" height="46" rx="3" fill="#14532d" />
          <rect x="26" y="0" width="8" height="46" fill="#e8b86d" />
        </g>
      </svg>

      {/* Right Side: Crackling Brick Fireplace + Garland + 3 Stockings */}
      <svg
        viewBox="0 0 320 520"
        className="absolute bottom-14 right-0 hidden h-[64vh] w-[24vw] max-w-[300px] lg:block"
        preserveAspectRatio="xMaxYMax meet"
      >
        <defs>
          <radialGradient id="giftHearthGlow" cx="50%" cy="68%" r="58%">
            <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.48" />
            <stop offset="100%" stopColor="#fbbf24" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="185" cy="390" rx="150" ry="125" fill="url(#giftHearthGlow)" />
        <rect x="52" y="185" width="248" height="335" fill="#7c533c" />
        <rect x="92" y="255" width="168" height="265" fill="#140c09" />
        {/* Fire Flames */}
        <path d="M126 520 Q138 418 164 468 Q178 398 202 456 Q220 434 228 520Z" fill="#d97706" />
        <path d="M148 520 Q158 456 176 484 Q188 446 206 520Z" fill="#fde047" />
        {/* White Mantel */}
        <rect x="36" y="160" width="280" height="32" rx="4" fill="#e2e8f0" />
        {/* Garland */}
        <path d="M48 188 Q120 218 190 186 Q250 172 304 196" fill="none" stroke="#166534" strokeWidth="14" strokeLinecap="round" />
        {/* Three Stockings */}
        {[
          { x: 96, col: "#991b1b" },
          { x: 168, col: "#14532d" },
          { x: 240, col: "#e2e8f0" },
        ].map((st) => (
          <g key={st.x} transform={`translate(${st.x} 200)`}>
            <path d="M-16 0 H18 V54 Q18 76 40 80 Q46 98 18 100 Q-16 100 -16 70Z" fill={st.col} />
            <rect x="-20" y="-6" width="42" height="16" rx="4" fill="#ffffff" />
          </g>
        ))}
      </svg>

      {/* Bottom Wooden Floorboards */}
      <div
        className="absolute inset-x-0 bottom-0 h-16 border-t-4 border-[#2b1a10]"
        style={{
          backgroundColor: "#462b1b",
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 140px)",
        }}
      />
    </div>
  );
}

/* =========================== UNWRAP VIEW (/g/:id & /gifts/preview/:id) =========================== */
function GiftUnwrapView({ gift, isPreview }: { gift: VirtualGift; isPreview?: boolean }) {
  const [opened, setOpened] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [sbPageIdx, setSbPageIdx] = useState(0);
  const [reacted, setReacted] = useState<string | null>(null);
  const [playingCarol, setPlayingCarol] = useState(false);

  const resolvedWrap = readSavedWrapConfig(gift);

  useEffect(() => {
    document.title = `Gift for ${gift.recipient || "You"} · FROST`;
  }, [gift.recipient]);

  const handleOpen = () => {
    setOpened(true);
    frostAudio.playTone("open");
  };

  const currentItem = gift.items[activeIdx];
  const stickerPositions = [
    "-left-3 -top-3 -rotate-12",
    "-right-3 -top-3 rotate-12",
    "-left-3 -bottom-3 rotate-12",
    "-right-3 -bottom-3 -rotate-12",
  ];

  return (
    <div className="relative min-h-[100dvh] overflow-x-clip text-snow">
      <CozyGiftRoomBackdrop />
      <SnowCanvas density={0.25} className="z-[1]" />

      {/* Top Slim Header Bar */}
      {isPreview ? (
        <header className="sticky top-0 z-30 flex items-center justify-center gap-6 border-b border-aurora/20 bg-[#e6f0f9]/95 px-4 py-2.5 text-[#0a1d36] shadow-sm backdrop-blur">
          <button
            type="button"
            onClick={() => navigate(`/gifts/edit/${gift.id}`, { curtain: true, label: "editing gift" })}
            className="caps inline-flex items-center gap-1.5 text-[0.56rem] text-[#0369a1] hover:underline"
          >
            ← Back to editing
          </button>
          <span className="font-display hidden text-sm italic text-[#334155] sm:inline">
            Preview: this is what they will see
          </span>
          <button
            type="button"
            onClick={() => {
              setOpened(false);
              setActiveIdx(0);
              setSbPageIdx(0);
            }}
            className="caps text-[0.56rem] text-[#0369a1] underline underline-offset-2 hover:text-[#0c4a6e]"
          >
            Start again
          </button>
        </header>
      ) : (
        <StudioHeader back="/gifts" backLabel="Winter Post Office" title="Special Delivery" />
      )}

      <main className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 pb-24 pt-12 text-center sm:pt-16">
        {!opened ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="frost-glass flex w-full max-w-lg flex-col items-center rounded-3xl p-8 shadow-2xl sm:p-12"
          >
            <p className="caps text-[0.65rem] text-brass">A Winter Parcel Has Arrived</p>
            <h2 className="font-display mt-3 text-4xl text-snow sm:text-5xl">
              For <span className="italic text-aurora">{gift.recipient || "You"}</span>
            </h2>
            {gift.sender && (
              <p className="mt-2 font-script text-2xl text-frost/80">from {gift.sender}</p>
            )}

            {/* Wrapped Gift Box matching exact chosen design */}
            <motion.button
              type="button"
              onClick={handleOpen}
              whileHover={{ scale: 1.04, rotate: -1 }}
              whileTap={{ scale: 0.96 }}
              aria-label="Untie the ribbon and open your gift"
              className="mt-8 cursor-pointer"
            >
              <PresentPreviewSvg
                config={resolvedWrap}
                prefix="unwrap-present"
                className="h-64 w-64 drop-shadow-2xl sm:h-72 sm:w-72"
              />
            </motion.button>

            <FrostButton variant="brass" className="mt-6" icon={Gift} onClick={handleOpen}>
              Untie ribbon &amp; open
            </FrostButton>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full space-y-5"
          >
            {/* Item Tabs if multiple */}
            {gift.items.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2">
                {gift.items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      setSbPageIdx(0);
                      frostAudio.playTone("pop");
                    }}
                    className={`caps rounded-full px-4 py-2 text-[0.6rem] transition-colors ${
                      activeIdx === idx
                        ? "bg-brass text-glacier"
                        : "border border-aurora/30 bg-midnight/85 text-frost/90 hover:border-brass"
                    }`}
                  >
                    {idx + 1}. {item.title || item.type}
                  </button>
                ))}
              </div>
            )}

            {/* Centered Warm Parchment / Frost Keepsake Card */}
            <AnimatePresence mode="wait">
              {currentItem && (
                <motion.article
                  key={currentItem.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="mx-auto w-full max-w-2xl rounded-xl bg-[#f4efe6] p-7 text-center text-[#0a1d36] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.65)] sm:p-10"
                >
                  <p className="caps text-[0.54rem] text-[#0369a1]/75">
                    For {gift.recipient || "You"}
                    {gift.sender ? ` · from ${gift.sender}` : ""}
                  </p>
                  <h3 className="font-display mt-1 text-3xl text-[#0369a1] sm:text-4xl">
                    {currentItem.title}
                  </h3>

                  {isScrapbookVariant(currentItem.variant) ? (
                    (() => {
                      const sb = readScrapbookData(currentItem.variant);
                      const safeP = Math.min(sbPageIdx, Math.max(0, sb.pages.length - 1));
                      const pg = sb.pages[safeP];
                      return (
                        <div className="mt-2">
                          {sb.scrapbookTitle && (
                            <p className="font-display mb-5 text-2xl italic text-[#0c4a6e]">
                              {sb.scrapbookTitle}
                            </p>
                          )}

                          <div className="relative rounded-lg border-[10px] border-[#0c4a6e] bg-[#f8fbff] p-4 shadow-xl sm:p-5">
                            {/* Corner Stickers */}
                            {pg.stickers.slice(0, 4).map((sid, sIdx) => (
                              <div
                                key={sid}
                                className={`pointer-events-none absolute z-20 ${stickerPositions[sIdx % stickerPositions.length]}`}
                              >
                                <StickerIcon id={sid} className="h-9 w-9 drop-shadow" />
                              </div>
                            ))}

                            {pg.photos.length > 0 && (
                              <div
                                className={
                                  pg.photos.length > 1
                                    ? "grid grid-cols-1 gap-3 sm:grid-cols-2"
                                    : "mx-auto max-w-lg"
                                }
                              >
                                {pg.photos.map((ph) => (
                                  <figure key={ph.id} className="rounded bg-white p-1.5 shadow-md">
                                    <img
                                      src={ph.dataUrl}
                                      alt={ph.caption}
                                      className="max-h-72 w-full rounded object-cover"
                                    />
                                    {ph.caption && (
                                      <figcaption className="font-display mt-1.5 text-sm italic text-[#334155]">
                                        {ph.caption}
                                      </figcaption>
                                    )}
                                  </figure>
                                ))}
                              </div>
                            )}

                            {pg.doodle && (
                              <img
                                src={pg.doodle}
                                alt="Doodle"
                                className="mx-auto mt-3 max-h-24 rounded bg-white/80 p-1 shadow-sm"
                              />
                            )}

                            {pg.memory && (
                              <p className="font-display mt-4 whitespace-pre-line text-xl italic text-[#1e293b]">
                                {pg.memory}
                              </p>
                            )}
                          </div>

                          {/* Scrapbook Pagination */}
                          <div className="mt-5 flex items-center justify-center gap-4 text-sm text-[#334155]">
                            <button
                              type="button"
                              disabled={safeP === 0}
                              onClick={() => setSbPageIdx((i) => Math.max(0, i - 1))}
                              aria-label="Previous scrapbook page"
                              className="grid h-8 w-8 place-items-center rounded-full border border-[#0c4a6e]/20 bg-white disabled:opacity-35"
                            >
                              <ChevronLeft className="h-4 w-4" />
                            </button>
                            <span className="font-display italic">
                              page {safeP + 1} of {sb.pages.length}
                            </span>
                            <button
                              type="button"
                              disabled={safeP >= sb.pages.length - 1}
                              onClick={() => setSbPageIdx((i) => Math.min(sb.pages.length - 1, i + 1))}
                              aria-label="Next scrapbook page"
                              className="grid h-8 w-8 place-items-center rounded-full border border-[#0c4a6e]/20 bg-white disabled:opacity-35"
                            >
                              <ChevronRight className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <>
                      <div className="mx-auto my-5 grid h-16 w-16 place-items-center rounded-full border border-[#0369a1]/25 bg-white text-3xl shadow-sm">
                        {currentItem.type === "letter" && "✉️"}
                        {currentItem.type === "flowers" && "💐"}
                        {currentItem.type === "music" && "🎵"}
                        {currentItem.type === "teddy" && "🧸"}
                        {currentItem.type === "coupon" && "🎟️"}
                        {currentItem.type === "mystery" && "🔮"}
                      </div>
                      <p className="mx-auto max-w-md whitespace-pre-line font-display text-xl italic leading-relaxed text-[#1e293b]">
                        &ldquo;{currentItem.body}&rdquo;
                      </p>
                    </>
                  )}

                  {currentItem.type === "music" && (
                    <button
                      type="button"
                      onClick={() => {
                        if (playingCarol) return;
                        setPlayingCarol(true);
                        const stop = frostAudio.playCarol(currentItem.variant || "silent");
                        window.setTimeout(() => {
                          stop();
                          setPlayingCarol(false);
                        }, 7000);
                      }}
                      className="caps mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[#0369a1] px-5 text-[0.62rem] text-white"
                    >
                      <Play className="h-3.5 w-3.5" />
                      {playingCarol ? "Playing Carol..." : "Play Music Box"}
                    </button>
                  )}
                </motion.article>
              )}
            </AnimatePresence>

            {/* Reactions */}
            <div className="pt-4">
              <p className="caps text-[0.58rem] text-frost/60">Send a warm reaction</p>
              <div className="mt-3 flex justify-center gap-3">
                {["❤️", "❄️", "🥹", "🎄"].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setReacted(emoji);
                      frostAudio.playTone("sparkle");
                    }}
                    className={`grid h-12 w-12 place-items-center rounded-full border text-xl transition-transform hover:scale-110 ${
                      reacted === emoji
                        ? "border-brass bg-brass/25"
                        : "border-aurora/25 bg-midnight/70"
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              {reacted && (
                <p className="mt-2 font-script text-2xl text-brass">
                  Thank you! {reacted}
                </p>
              )}
            </div>
          </motion.div>
        )}
      </main>
    </div>
  );
}

/* =========================== GIFT SHOP CATALOG (STEP 1) =========================== */
interface ShopShelfItem {
  key: string;
  type: GiftItemType;
  variant?: string;
  title: string;
  subtitle: string;
  defaultTitle: string;
  defaultBody: string;
}

const SHOP_SHELF_ITEMS: ShopShelfItem[] = [
  {
    key: "mystery-box",
    type: "mystery",
    title: "Mystery gift box",
    subtitle: "A wrapped box with a surprise inside.",
    defaultTitle: "Mystery Gift Box",
    defaultBody: "Tap to reveal a secret winter surprise chosen just for you!",
  },
  {
    key: "letters",
    type: "letter",
    title: "Letters from the heart",
    subtitle: "Paper, handwriting, a stamp and a wax seal.",
    defaultTitle: "A Letter from the Heart",
    defaultBody: "Wishing you warmth, laughter, and soft winter magic this Christmas.",
  },
  {
    key: "bouquet",
    type: "flowers",
    title: "Virtual bouquet",
    subtitle: "Pick the flowers, colours and wrap.",
    defaultTitle: "Winter Bouquet",
    defaultBody: "Snowy white blossoms, pine sprigs, and crimson holly berries tied with a bow.",
  },
  {
    key: "teddy",
    type: "teddy",
    title: "Little teddy",
    subtitle: "A bear dressed up, with a hug to give.",
    defaultTitle: "Cosy Winter Teddy",
    defaultBody: "A soft little bear wearing a scarf to keep you company on chilly nights.",
  },
  {
    key: "tickets",
    type: "coupon",
    title: "Experience tickets",
    subtitle: "Coffee dates, film nights, little adventures.",
    defaultTitle: "Admit Two · Cosy Movie Night",
    defaultBody: "Redeemable for hot cocoa, blankets, and a holiday film of your choice.",
  },
  {
    key: "scrapbook",
    type: "letter",
    variant: "scrapbook",
    title: "Memory scrapbook",
    subtitle: "Photos, captions, doodles and stickers.",
    defaultTitle: "Us, Last Winter",
    defaultBody: "Our favourite memories from this year, tucked safely in one keepsake page.",
  },
  {
    key: "playlist",
    type: "music",
    variant: "silent",
    title: "Playlist gift",
    subtitle: "A Spotify or YouTube playlist, with notes.",
    defaultTitle: "For You · Winter Playlist",
    defaultBody: "Press play for a gentle music box carol and songs that remind me of you.",
  },
  {
    key: "fortunes",
    type: "mystery",
    variant: "fortunes",
    title: "Fortunes & wishes",
    subtitle: "Hidden compliments, wishes and predictions.",
    defaultTitle: "Fortunes & Wishes",
    defaultBody: "Three little ornaments hiding wishes for bright days ahead.",
  },
  {
    key: "characters",
    type: "teddy",
    variant: "character",
    title: "Personalised Christmas Characters",
    subtitle: "Their real face on a felt elf, bauble, Rudolph and more.",
    defaultTitle: "Felt Elf Keepsake",
    defaultBody: "A cheerful festive character made to bring a smile every December.",
  },
  {
    key: "custom",
    type: "mystery",
    variant: "custom",
    title: "Something custom",
    subtitle: "Memory photos, video, voice note, hug, certificate, wallpaper or card.",
    defaultTitle: "A Special Keepsake",
    defaultBody: "Add your own note, photo URL, song, or heartfelt holiday surprise.",
  },
];

function ShopItemArt({ itemKey }: { itemKey: string }) {
  switch (itemKey) {
    case "mystery-box":
      return (
        <svg viewBox="0 0 110 90" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)]" aria-hidden="true">
          <rect x="24" y="24" width="62" height="58" rx="4" fill="#0e3c28" />
          <rect x="21" y="18" width="68" height="14" rx="3" fill="#145338" />
          <rect x="51" y="18" width="8" height="64" fill="#dc2626" />
          <rect x="24" y="48" width="62" height="7" fill="#dc2626" />
          <circle cx="48" cy="14" r="6" fill="none" stroke="#dc2626" strokeWidth="4" />
          <circle cx="62" cy="14" r="6" fill="none" stroke="#dc2626" strokeWidth="4" />
          <circle cx="37" cy="39" r="2.2" fill="#e2e8f0" />
          <circle cx="72" cy="64" r="2.2" fill="#e2e8f0" />
          <circle cx="74" cy="67" r="11" fill="#f8fbff" stroke="#1e293b" strokeWidth="2" />
          <text x="74" y="72" textAnchor="middle" fill="#0f172a" fontSize="13" fontWeight="700">?</text>
        </svg>
      );
    case "letters":
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.4)]" aria-hidden="true">
          <rect x="20" y="14" width="76" height="54" rx="2" fill="#ffffff" transform="rotate(-4 58 41)" />
          <line x1="30" y1="26" x2="72" y2="23" stroke="#cbd5e1" strokeWidth="2.5" />
          <line x1="31" y1="34" x2="66" y2="31" stroke="#cbd5e1" strokeWidth="2.5" />
          <rect x="14" y="34" width="92" height="48" rx="3" fill="#f4efe6" />
          <path d="M14 34 L60 62 L106 34" fill="none" stroke="#d5c6b0" strokeWidth="2.5" />
          <rect x="78" y="39" width="20" height="20" rx="2" fill="#14532d" stroke="#f8fbff" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="60" cy="60" r="8" fill="#b91c1c" />
        </svg>
      );
    case "bouquet":
      return (
        <svg viewBox="0 0 110 92" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.4)]" aria-hidden="true">
          <line x1="55" y1="68" x2="36" y2="26" stroke="#166534" strokeWidth="3" />
          <line x1="55" y1="68" x2="55" y2="22" stroke="#166534" strokeWidth="3" />
          <line x1="55" y1="68" x2="74" y2="28" stroke="#166534" strokeWidth="3" />
          <circle cx="36" cy="24" r="9" fill="#f8fbff" />
          <circle cx="36" cy="24" r="3.5" fill="#eab308" />
          <circle cx="55" cy="24" r="10" fill="#e11d48" />
          <circle cx="74" cy="26" r="9" fill="#f8fbff" />
          <circle cx="74" cy="26" r="3.5" fill="#0f172a" />
          <circle cx="46" cy="36" r="6" fill="#dc2626" />
          <circle cx="65" cy="38" r="6" fill="#dc2626" />
          <polygon points="34,42 76,42 66,84 44,84" fill="#d4b48c" />
          <path d="M46 66 L55 72 L64 66" stroke="#b91c1c" strokeWidth="4" strokeLinecap="round" fill="none" />
          <circle cx="55" cy="70" r="3.5" fill="#991b1b" />
        </svg>
      );
    case "teddy":
      return (
        <svg viewBox="0 0 110 92" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.4)]" aria-hidden="true">
          <circle cx="40" cy="18" r="9" fill="#b48352" />
          <circle cx="70" cy="18" r="9" fill="#b48352" />
          <circle cx="40" cy="18" r="4.5" fill="#d9b38c" />
          <circle cx="70" cy="18" r="4.5" fill="#d9b38c" />
          <ellipse cx="34" cy="54" rx="8" ry="13" fill="#a17142" transform="rotate(24 34 54)" />
          <ellipse cx="76" cy="54" rx="8" ry="13" fill="#a17142" transform="rotate(-24 76 54)" />
          <ellipse cx="42" cy="78" rx="9" ry="11" fill="#a17142" />
          <ellipse cx="68" cy="78" rx="9" ry="11" fill="#a17142" />
          <ellipse cx="55" cy="61" rx="22" ry="23" fill="#b48352" />
          <ellipse cx="55" cy="63" rx="14" ry="15" fill="#e5c8a6" />
          <path d="M55 71 C46 65 46 57 52 57 C54 57 55 60 55 60 C55 60 56 57 58 57 C64 57 64 65 55 71Z" fill="#dc2626" />
          <circle cx="55" cy="30" r="19" fill="#b48352" />
          <ellipse cx="55" cy="35" rx="9" ry="6.5" fill="#e5c8a6" />
          <circle cx="48" cy="27" r="2.5" fill="#1e293b" />
          <circle cx="62" cy="27" r="2.5" fill="#1e293b" />
          <circle cx="55" cy="33" r="3" fill="#1e293b" />
          <rect x="38" y="44" width="34" height="7" rx="3" fill="#b91c1c" />
          <path d="M60 50 L64 62 L58 63 L55 50Z" fill="#b91c1c" />
        </svg>
      );
    case "tickets":
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)]" aria-hidden="true">
          <g transform="rotate(-10 60 46)">
            <rect x="10" y="24" width="100" height="44" rx="5" fill="#b91c1c" />
            <line x1="80" y1="24" x2="80" y2="68" stroke="#f8fbff" strokeWidth="2" strokeDasharray="4 4" />
            <text x="45" y="46" textAnchor="middle" fill="#fef08a" fontSize="10" fontWeight="700" letterSpacing="1.2">
              ADMIT TWO
            </text>
            <text x="45" y="58" textAnchor="middle" fill="#fde68a" fontSize="6.5" fontStyle="italic">
              a cosy movie night
            </text>
            <text x="95" y="48" textAnchor="middle" fill="#fef08a" fontSize="9" fontWeight="600">
              No. 24
            </text>
          </g>
        </svg>
      );
    case "scrapbook":
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.4)]" aria-hidden="true">
          <g transform="rotate(-10 42 48)">
            <rect x="18" y="16" width="48" height="58" rx="2" fill="#f8fbff" />
            <rect x="23" y="21" width="38" height="38" fill="#8fa8a2" />
          </g>
          <g transform="rotate(6 74 50)">
            <rect x="52" y="18" width="52" height="62" rx="2" fill="#f8fbff" />
            <rect x="57" y="23" width="42" height="40" fill="#dfb3a1" />
            <text x="78" y="73" textAnchor="middle" fill="#64748b" fontSize="6.5" fontStyle="italic">
              us, last winter
            </text>
          </g>
        </svg>
      );
    case "playlist":
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)]" aria-hidden="true">
          <circle cx="72" cy="46" r="28" fill="#111827" />
          <circle cx="72" cy="46" r="20" fill="none" stroke="#374151" strokeWidth="1.2" />
          <circle cx="72" cy="46" r="13" fill="none" stroke="#374151" strokeWidth="1.2" />
          <circle cx="72" cy="46" r="9" fill="#b91c1c" />
          <circle cx="72" cy="46" r="2.5" fill="#111827" />
          <rect x="18" y="18" width="54" height="56" rx="2" fill="#0f3d2e" />
          <line x1="28" y1="54" x2="62" y2="54" stroke="#d8c3a8" strokeWidth="1" />
          <text x="45" y="45" textAnchor="middle" fill="#e8b86d" fontSize="11" fontStyle="italic" fontFamily="Cormorant Garamond, serif">
            for you
          </text>
        </svg>
      );
    case "fortunes":
      return (
        <svg viewBox="0 0 110 92" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.4)]" aria-hidden="true">
          <line x1="32" y1="10" x2="32" y2="42" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="56" y1="10" x2="56" y2="30" stroke="#cbd5e1" strokeWidth="1.5" />
          <line x1="80" y1="10" x2="80" y2="48" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="32" cy="54" r="13" fill="#b91c1c" />
          <circle cx="56" cy="42" r="13" fill="#14532d" />
          <circle cx="80" cy="60" r="13" fill="#d6cbbd" />
          <rect x="29" y="38" width="6" height="4" rx="1" fill="#e8b86d" />
          <rect x="53" y="26" width="6" height="4" rx="1" fill="#e8b86d" />
          <rect x="77" y="44" width="6" height="4" rx="1" fill="#e8b86d" />
        </svg>
      );
    case "characters":
      return (
        <svg viewBox="0 0 120 92" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.4)]" aria-hidden="true">
          {/* Felt Elf */}
          <path d="M24 30 Q36 8 48 30 Z" fill="#15803d" />
          <circle cx="36" cy="10" r="4" fill="#fbbf24" />
          <circle cx="36" cy="38" r="13" fill="#f3cfb2" />
          <rect x="23" y="26" width="26" height="6" rx="3" fill="#dc2626" />
          <circle cx="32" cy="37" r="1.8" fill="#0f172a" />
          <circle cx="40" cy="37" r="1.8" fill="#0f172a" />
          <path d="M25 51 h22 l4 24 h-30 z" fill="#15803d" />
          <rect x="23" y="61" width="26" height="4" fill="#1e293b" />
          <rect x="33" y="60" width="6" height="6" fill="#eab308" />
          <rect x="29" y="75" width="5" height="9" fill="#dc2626" />
          <rect x="38" y="75" width="5" height="9" fill="#f8fbff" />
          {/* Character Bauble */}
          <circle cx="78" cy="54" r="24" fill="#b91c1c" />
          <circle cx="78" cy="54" r="16" fill="#f3cfb2" stroke="#f8fbff" strokeWidth="3" />
          <circle cx="73" cy="52" r="1.8" fill="#0f172a" />
          <circle cx="83" cy="52" r="1.8" fill="#0f172a" />
          <path d="M74 58 q4 3 8 0" stroke="#991b1b" strokeWidth="1.8" fill="none" />
          <rect x="73" y="24" width="10" height="7" rx="1" fill="#e8b86d" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 120 90" className="h-24 w-28 drop-shadow-[0_10px_12px_rgba(0,0,0,0.45)]" aria-hidden="true">
          <rect x="22" y="16" width="44" height="58" rx="3" fill="#991b1b" transform="rotate(-7 44 45)" />
          <text x="41" y="50" textAnchor="middle" fill="#e8b86d" fontSize="14" fontStyle="italic" fontFamily="Cormorant Garamond, serif">
            Joy
          </text>
          <rect x="56" y="28" width="44" height="34" rx="5" fill="#111827" />
          <polygon points="73,37 73,53 87,45" fill="#f8fbff" />
          <path d="M62 72 Q70 64 78 72 T94 72" stroke="#e8b86d" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}

/* =========================== GIFT BUILDER (/gifts/new & /gifts/edit/:id) =========================== */
type HandwritingId = "script" | "display" | "elegant" | "classic";
type PaperId = "plain" | "lined" | "parchment" | "snow" | "framed";
type SealId = "crimson" | "pine" | "gold";
type StampId = "tree" | "holly" | "snowman" | "star";

interface LetterStyle {
  handwriting: HandwritingId;
  paper: PaperId;
  signature: string;
  waxSeal: SealId;
  stamp: StampId;
}

const DEFAULT_LETTER_STYLE: LetterStyle = {
  handwriting: "script",
  paper: "plain",
  signature: "",
  waxSeal: "crimson",
  stamp: "tree",
};

function readLetterStyle(variant?: string): LetterStyle {
  if (!variant || !variant.startsWith("{")) return DEFAULT_LETTER_STYLE;
  try {
    return { ...DEFAULT_LETTER_STYLE, ...(JSON.parse(variant) as Partial<LetterStyle>) };
  } catch {
    return DEFAULT_LETTER_STYLE;
  }
}

const HANDWRITING_CLASSES: Record<HandwritingId, string> = {
  script: "font-script text-2xl",
  display: "font-display italic text-xl",
  elegant: "font-serif italic text-lg tracking-wide",
  classic: "font-display text-lg",
};

const SEAL_HEX: Record<SealId, string> = {
  crimson: "#991b1b",
  pine: "#0f3d2e",
  gold: "#d4a24c",
};

function StampArtwork({ stamp }: { stamp: StampId }) {
  return (
    <div className="grid h-10 w-9 place-items-center border border-dashed border-[#0369a1]/50 bg-[#e6f0f9]">
      <svg viewBox="0 0 28 32" className="h-7 w-6" aria-hidden="true">
        {stamp === "tree" && (
          <>
            <rect width="28" height="32" fill="#e6f4f1" />
            <polygon points="14,5 5,22 23,22" fill="#0f3d2e" />
            <rect x="12" y="22" width="4" height="5" fill="#78350f" />
          </>
        )}
        {stamp === "holly" && (
          <>
            <rect width="28" height="32" fill="#f5ede4" />
            <circle cx="14" cy="16" r="8" fill="#15803d" />
            <circle cx="14" cy="16" r="3" fill="#dc2626" />
          </>
        )}
        {stamp === "snowman" && (
          <>
            <rect width="28" height="32" fill="#dbeafe" />
            <circle cx="14" cy="21" r="6" fill="#ffffff" />
            <circle cx="14" cy="11" r="4" fill="#ffffff" />
          </>
        )}
        {stamp === "star" && (
          <>
            <rect width="28" height="32" fill="#0f3d2e" />
            <path d="M14 6 L16.5 13 L23 13 L18 17.5 L20 24 L14 20 L8 24 L10 17.5 L5 13 L11.5 13 Z" fill="#fbbf24" />
          </>
        )}
      </svg>
    </div>
  );
}

function getPaperClass(paper: PaperId): string {
  switch (paper) {
    case "lined":
      return "bg-white [background-image:repeating-linear-gradient(180deg,transparent_0_27px,rgba(3,105,161,0.14)_27px_28px)]";
    case "parchment":
      return "bg-[#e7d8be]";
    case "snow":
      return "bg-[#eff6ff] [background-image:radial-gradient(rgba(3,105,161,0.22)_1px,transparent_1px)] [background-size:16px_16px]";
    case "framed":
      return "bg-white ring-2 ring-inset ring-[#0369a1]/45 border-[6px] border-[#e6f0f9]";
    default:
      return "bg-white";
  }
}

function GiftBuilder({ initial }: { initial: VirtualGift }) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);
  const [gift, setGift] = useState<VirtualGift>(initial);
  const [activeItemIdx, setActiveItemIdx] = useState(0);
  const [forceMode, setForceMode] = useState<"auto" | "letter" | "scrapbook">("auto");
  const [wrapConfig, setWrapConfig] = useState<WrapConfig>(() => readSavedWrapConfig(initial));
  const [recipientTouched, setRecipientTouched] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Create a Gift · Winter Post Office · FROST`;
  }, []);

  const recipientInvalid = recipientTouched && !gift.recipient.trim();

  const addShopItem = (preset: ShopShelfItem) => {
    const newItem: GiftItem = {
      id: uid("gi"),
      type: preset.type,
      title: preset.defaultTitle,
      body: preset.defaultBody,
      variant: preset.variant,
    };
    const updated = { ...gift, items: [...gift.items, newItem], updatedAt: new Date().toISOString() };
    setGift(updated);
    saveLocalGift(updated);
    frostAudio.playTone("pop");
  };

  const addItem = (preset: (typeof ITEM_TYPES)[number]) => {
    const newItem: GiftItem = {
      id: uid("gi"),
      type: preset.type,
      title: preset.defaultTitle,
      body: preset.defaultBody,
      variant: preset.type === "music" ? "silent" : undefined,
    };
    setGift((prev) => ({ ...prev, items: [...prev.items, newItem] }));
    frostAudio.playTone("pop");
  };

  const updateItem = (id: string, patch: Partial<GiftItem>) => {
    setGift((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    }));
  };

  const removeItem = (id: string) => {
    setGift((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
    }));
  };

  const handleSaveDraft = () => {
    const updated: VirtualGift = {
      ...gift,
      wrapConfig,
      updatedAt: new Date().toISOString(),
    };
    saveLocalGift(updated);
    setGift(updated);
    frostAudio.playTone("pop");
    setStatus("Draft saved to your Gift Library.");
    window.setTimeout(() => setStatus(null), 3000);
  };

  const handleSealAndSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecipientTouched(true);
    if (gift.items.length === 0) {
      setStatus("Pick at least one item from the shelves first!");
      setStep(0);
      return;
    }
    const sealed: VirtualGift = {
      ...gift,
      recipient: gift.recipient.trim() || "Someone Special",
      wrapConfig,
      status: "sent",
      updatedAt: new Date().toISOString(),
    };
    const res = await publishOrSaveGift(sealed);
    setGift(res.gift);
    setShareUrl(res.shareUrl);
    frostAudio.playTone("sparkle");
    setStatus("Gift sealed! Copy the link below to send it.");
  };

  const copyShareUrl = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      frostAudio.playTone("chime");
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore
    }
  };

  const renderShelfRow = (rowItems: ShopShelfItem[], centered = false) => (
    <div className="mb-10">
      <div
        className={`grid gap-6 px-4 sm:px-8 ${
          centered ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-1 sm:grid-cols-3"
        }`}
      >
        {rowItems.map((item) => {
          const countInBag = gift.items.filter((g) => g.title === item.defaultTitle).length;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => addShopItem(item)}
              className="group relative flex flex-col items-center text-center transition-transform hover:-translate-y-1.5"
            >
              <div className="relative flex h-24 items-end justify-center">
                <ShopItemArt itemKey={item.key} />
                <span className="absolute -right-2 top-1 grid h-7 w-7 place-items-center rounded-full bg-snow text-glacier opacity-0 shadow-md transition-opacity group-hover:opacity-100">
                  <Plus className="h-4 w-4" />
                </span>
                {countInBag > 0 && (
                  <span className="absolute -left-2 top-1 grid h-6 min-w-[24px] place-items-center rounded-full bg-brass px-1.5 text-[0.65rem] font-bold text-glacier shadow">
                    {countInBag}
                  </span>
                )}
              </div>
              <div className="h-2.5 w-full rounded-sm bg-[#5a3b28] shadow-[0_6px_12px_rgba(0,0,0,0.45)]" />
              <div className="relative -mt-0.5 flex flex-col items-center">
                <div className="h-3 w-0.5 bg-[#cbd5e1]/60" />
                <div
                  className="w-40 rounded-sm bg-[#f4efe6] px-3 py-2.5 text-[#0a1d36] shadow-lg transition-colors group-hover:bg-white"
                  style={{
                    clipPath: "polygon(12% 0, 88% 0, 100% 18%, 100% 100%, 0 100%, 0 18%)",
                  }}
                >
                  <p className="font-display text-base font-semibold leading-tight text-[#0369a1]">
                    {item.title}
                  </p>
                  <p className="font-display mt-1 text-xs italic leading-snug text-[#334155]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  const STEPS = [
    { idx: 0 as const, label: "Shop" },
    { idx: 1 as const, label: "Fill it" },
    { idx: 2 as const, label: "Wrap it" },
    { idx: 3 as const, label: "Send it" },
  ];

  const elfBagMessage =
    gift.items.length === 0
      ? "Welcome to the shop! Pick anything off the shelves and I'll carry the bag."
      : `Lovely picks! You have ${gift.items.length} ${gift.items.length === 1 ? "gift" : "gifts"} in the bag.`;

  return (
    <div className="frost-stripes-fjord frost-grain min-h-[100dvh] text-snow">
      <StudioHeader
        back="/gifts"
        backLabel="The workshop"
        title={gift.heading || "A new gift"}
        right={
          <div className="flex items-center gap-3">
            <span className="caps hidden items-center gap-1 text-[0.55rem] text-aurora sm:inline-flex">
              <Check className="h-3.5 w-3.5" />
              Saved
            </span>
            <button
              type="button"
              onClick={() => {
                saveLocalGift(gift);
                navigate(`/gifts/preview/${gift.id}`, { curtain: true, label: "previewing gift" });
              }}
              className="caps inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-aurora/40 bg-midnight px-3 text-[0.55rem] text-aurora"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          </div>
        }
      />

      {/* 4-Step Progress Strip */}
      <div className="border-b border-aurora/15 bg-[#051221]/95 px-3 py-2.5 sm:px-8 sm:py-3">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="relative flex flex-1 items-center justify-between">
            <div className="pointer-events-none absolute left-4 right-4 top-4 h-px bg-aurora/25" />
            {STEPS.map((st) => {
              const active = step === st.idx;
              const done = step > st.idx;
              return (
                <button
                  key={st.idx}
                  type="button"
                  onClick={() => setStep(st.idx)}
                  className="relative z-10 flex flex-col items-center gap-1"
                >
                  <span
                    className={`grid h-8 w-8 place-items-center rounded-full border text-xs font-semibold transition-colors ${
                      active
                        ? "border-snow bg-snow text-glacier shadow"
                        : done
                        ? "border-brass bg-brass text-glacier"
                        : "border-aurora/40 bg-[#07192b] text-frost/75"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" /> : st.idx + 1}
                  </span>
                  <span className={`caps text-[0.5rem] ${active ? "text-snow" : "text-frost/60"}`}>
                    {st.label}
                  </span>
                </button>
              );
            })}
          </div>
          <span className="caps hidden shrink-0 rounded-full border border-aurora/25 bg-[#0a2138] px-3 py-1.5 text-[0.54rem] text-brass sm:inline-block">
            🎀 2 · 1 bow
          </span>
        </div>
      </div>

      {status && (
        <div
          role="status"
          className="mx-auto mt-4 flex max-w-md items-center justify-center gap-2 rounded-full border border-brass/50 bg-brass/20 px-5 py-2 text-xs font-medium text-brass"
        >
          <Check className="h-4 w-4" />
          {status}
        </div>
      )}

      {/* ==================== STEP 1: SHOP FLOOR ==================== */}
      {step === 0 && (
        <main className="mx-auto max-w-[1320px] px-4 pb-16 pt-8 sm:px-8">
          <div className="mb-8 text-center">
            <p className="caps text-[0.58rem] text-aurora">Step one · The shop floor</p>
            <h1 className="font-display mt-2 text-4xl font-normal uppercase tracking-wide text-snow sm:text-6xl">
              Pick Some Gifts
            </h1>
            <p className="font-display mt-2 text-lg italic text-frost/80">
              Wander the shelves and pop anything you like into the bag. Pip will carry it for you.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_290px] lg:items-start">
            {/* Shelf Display Cabinet */}
            <section
              className="overflow-hidden rounded-2xl border-[6px] border-[#0e2d4a] pb-8 shadow-2xl"
              style={{
                backgroundColor: "#0a2238",
                backgroundImage:
                  "repeating-linear-gradient(90deg, rgba(56,189,248,0.04) 0 32px, transparent 32px 64px)",
              }}
            >
              {/* Fairy lights along top inside cabinet */}
              <svg viewBox="0 0 800 32" className="block h-8 w-full" preserveAspectRatio="none" aria-hidden="true">
                {Array.from({ length: 14 }, (_, i) => {
                  const x = 35 + i * 56;
                  const y = 14 + (i % 2 === 0 ? 4 : -2);
                  const col = ["#fbbf24", "#7dd3fc", "#f87171", "#2dd4bf"][i % 4];
                  return (
                    <g key={i}>
                      <circle cx={x} cy={y} r="8" fill={col} opacity="0.24" />
                      <circle cx={x} cy={y} r="3.2" fill={col} />
                    </g>
                  );
                })}
              </svg>

              {/* Hanging Signboard */}
              <div className="mx-auto mb-10 w-fit rounded border border-brass/50 bg-[#0d2d4a] px-7 py-2.5 text-center shadow-xl">
                <p className="font-display text-2xl italic text-snow">The Little Gift Shop</p>
                <p className="caps text-[0.46rem] text-brass">Everything wrapped with love</p>
              </div>

              {renderShelfRow(SHOP_SHELF_ITEMS.slice(0, 3))}
              {renderShelfRow(SHOP_SHELF_ITEMS.slice(3, 6))}
              {renderShelfRow(SHOP_SHELF_ITEMS.slice(6, 9))}
              {renderShelfRow(SHOP_SHELF_ITEMS.slice(9, 10), true)}
            </section>

            {/* Right Sticky Shopping Bag Card */}
            <aside className="flex flex-col gap-4 lg:sticky lg:top-20">
              <div className="rounded-xl bg-[#f4efe6] p-5 text-center text-[#0a1d36] shadow-2xl">
                <div className="rounded-xl bg-white px-4 py-3 shadow-sm">
                  <p className="font-display text-sm italic leading-snug text-[#1e293b]">
                    {elfBagMessage}
                  </p>
                </div>

                {/* Pip holding Shopping Bag */}
                <div className="my-4 flex items-end justify-center gap-2">
                  <FrostElf size={72} />
                  <svg viewBox="0 0 64 76" className="h-20 w-16" aria-hidden="true">
                    <path d="M20 22 Q20 6 32 6 Q44 6 44 22" fill="none" stroke="#855a34" strokeWidth="3.5" />
                    <path d="M10 22 H54 L58 72 H6 Z" fill="#c9a87c" />
                    <circle cx="32" cy="48" r="11" fill="#0369a1" stroke="#e8b86d" strokeWidth="2" />
                    <text x="32" y="53" textAnchor="middle" fill="#f8fbff" fontSize="11" fontStyle="italic" fontFamily="Cormorant Garamond, serif">
                      F
                    </text>
                  </svg>
                </div>

                <p className="caps text-[0.58rem] text-[#0369a1]">
                  In your bag · {gift.items.length}
                </p>

                {gift.items.length === 0 ? (
                  <p className="font-display mt-3 text-base italic text-[#64748b]">
                    The bag is empty. Pick something off the shelves!
                  </p>
                ) : (
                  <ul className="mt-3 max-h-44 space-y-1.5 overflow-y-auto text-left">
                    {gift.items.map((it) => (
                      <li
                        key={it.id}
                        className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs shadow-sm"
                      >
                        <span className="truncate font-medium text-[#0f172a]">{it.title}</span>
                        <button
                          type="button"
                          onClick={() => removeItem(it.id)}
                          aria-label={`Remove ${it.title}`}
                          className="text-rose-600 hover:text-rose-800"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="caps inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#0369a1] px-5 text-[0.6rem] font-semibold text-white shadow-lg transition-transform hover:-translate-y-0.5 hover:bg-[#0284c7]"
              >
                Next: Fill your gifts
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </aside>
          </div>
        </main>
      )}

      {/* ==================== STEP 2: MAKE IT PERSONAL ==================== */}
      {step === 1 && (() => {
        const safeIdx = Math.min(activeItemIdx, Math.max(0, gift.items.length - 1));
        const activeItem = gift.items[safeIdx];
        const lStyle = readLetterStyle(activeItem?.variant);

        const patchStyle = (patch: Partial<LetterStyle>) => {
          if (!activeItem) return;
          const next = { ...lStyle, ...patch };
          updateItem(activeItem.id, { variant: JSON.stringify(next) });
        };

        const appendFormat = (snippet: string) => {
          if (!activeItem) return;
          updateItem(activeItem.id, {
            body: activeItem.body ? `${activeItem.body}${snippet}` : snippet.trimStart(),
          });
        };

        return (
          <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-8">
            <div className="mb-6 text-center">
              <p className="caps text-[0.58rem] text-aurora">Step two · Fill it</p>
              <h1 className="font-display mt-2 text-4xl font-normal uppercase tracking-wide text-snow sm:text-6xl">
                Make It Personal
              </h1>
              <p className="font-display mt-2 text-lg italic text-frost/80">
                Each gift from the bag gets its own little workbench.
              </p>
            </div>

            {gift.items.length === 0 ? (
              <div className="frost-glass mx-auto max-w-xl rounded-2xl p-8 text-center">
                <p className="font-display text-xl italic text-frost/85">
                  Your bag is empty! Add a keepsake below or head back to the shop shelves.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {ITEM_TYPES.map((t) => (
                    <button
                      key={t.type}
                      type="button"
                      onClick={() => addItem(t)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-aurora/30 bg-midnight px-3 py-2 text-xs text-snow hover:border-brass"
                    >
                      <t.Icon className="h-3.5 w-3.5 text-brass" />
                      {t.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const sb = createDefaultScrapbook();
                      const created: GiftItem = {
                        id: uid("gi"),
                        type: "letter",
                        title: "Memory scrapbook",
                        body: "Our little memories",
                        variant: JSON.stringify(sb),
                      };
                      setGift((prev) => ({ ...prev, items: [...prev.items, created] }));
                      setActiveItemIdx(0);
                      setForceMode("scrapbook");
                      frostAudio.playTone("pop");
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-brass bg-brass/20 px-3 py-2 text-xs font-medium text-brass hover:bg-brass hover:text-glacier"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Memory Scrapbook
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Item Switcher + Workbench Mode Toggle (Scrapbook / Letter) */}
                <div className="mb-6 flex flex-wrap items-center justify-center gap-2">
                  {gift.items.length > 1 &&
                    gift.items.map((it, idx) => (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => {
                          setActiveItemIdx(idx);
                          setForceMode("auto");
                        }}
                        className={`caps rounded-full border px-3.5 py-1.5 text-[0.54rem] transition-colors ${
                          idx === safeIdx
                            ? "border-brass bg-brass text-glacier"
                            : "border-aurora/30 bg-midnight/70 text-frost/80 hover:border-aurora"
                        }`}
                      >
                        #{idx + 1} · {it.title || it.type}
                      </button>
                    ))}
                  <div className="ml-2 inline-flex rounded-full border border-aurora/30 bg-midnight/80 p-0.5">
                    {(
                      [
                        { id: "scrapbook", label: "Scrapbook" },
                        { id: "letter", label: "Letter" },
                      ] as const
                    ).map((m) => {
                      const activeMode =
                        forceMode === "auto"
                          ? isScrapbookVariant(activeItem?.variant)
                            ? "scrapbook"
                            : "letter"
                          : forceMode;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setForceMode(m.id)}
                          className={`caps rounded-full px-3 py-1 text-[0.5rem] transition-colors ${
                            activeMode === m.id
                              ? "bg-aurora text-glacier"
                              : "text-frost/75 hover:text-snow"
                          }`}
                        >
                          {m.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {(forceMode === "scrapbook" ||
                  (forceMode === "auto" && isScrapbookVariant(activeItem?.variant))) ? (
                  <ScrapbookWorkbench
                    giftTitle={activeItem.title}
                    onGiftTitleChange={(nextTitle) =>
                      updateItem(activeItem.id, { title: nextTitle })
                    }
                    onRemoveItem={() => {
                      removeItem(activeItem.id);
                      setActiveItemIdx(0);
                    }}
                    value={readScrapbookData(activeItem.variant)}
                    onChange={(nextData) => {
                      const updatedItems = gift.items.map((it) =>
                        it.id === activeItem.id
                          ? { ...it, variant: JSON.stringify(nextData) }
                          : it
                      );
                      const updatedGift: VirtualGift = {
                        ...gift,
                        items: updatedItems,
                        updatedAt: new Date().toISOString(),
                      };
                      setGift(updatedGift);
                      saveLocalGift(updatedGift);
                    }}
                  />
                ) : (
                <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
                  {/* Left Workbench Editor Card */}
                  <section className="rounded-xl bg-[#e6f0f9] p-5 text-[#0a1d36] shadow-2xl sm:p-6">
                    <div className="flex items-center justify-between">
                      <label htmlFor="gift-item-title" className="caps text-[0.56rem] text-[#0369a1]">
                        Gift title (optional)
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          removeItem(activeItem.id);
                          setActiveItemIdx(0);
                        }}
                        className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove
                      </button>
                    </div>
                    <input
                      id="gift-item-title"
                      type="text"
                      value={activeItem.title}
                      onChange={(e) => updateItem(activeItem.id, { title: e.target.value })}
                      placeholder="Letters from the heart"
                      className="mt-2 w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-4 py-2.5 text-sm text-[#0a1d36] placeholder:text-[#64748b]"
                    />

                    {/* Rich Formatting Toolbar + Textarea */}
                    <div className="mt-4 overflow-hidden rounded-lg border border-[#0c4a6e]/20 bg-white">
                      <div className="flex items-center gap-3 border-b border-[#0c4a6e]/10 bg-[#f4f8fc] px-3 py-2 text-xs font-semibold text-[#334155]">
                        <button type="button" onClick={() => appendFormat(" **bold**")} className="px-1 font-bold hover:text-[#0369a1]">
                          B
                        </button>
                        <button type="button" onClick={() => appendFormat(" *italic*")} className="px-1 italic hover:text-[#0369a1]">
                          I
                        </button>
                        <button type="button" onClick={() => appendFormat("\n• ")} className="px-1 hover:text-[#0369a1]">
                          • List
                        </button>
                        <button type="button" onClick={() => appendFormat("\n“ ”")} className="px-1 font-serif hover:text-[#0369a1]">
                          ” Quote
                        </button>
                      </div>
                      <textarea
                        rows={5}
                        aria-label="Gift message"
                        value={activeItem.body}
                        onChange={(e) => updateItem(activeItem.id, { body: e.target.value })}
                        placeholder="Dear you,"
                        className="w-full resize-y bg-white px-4 py-3 font-display text-lg italic text-[#0a1d36] outline-none placeholder:text-[#94a3b8]"
                      />
                    </div>

                    {/* Handwriting Font Selector */}
                    <div className="mt-5">
                      <p className="caps mb-2 text-[0.56rem] text-[#0369a1]">Handwriting</p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {(["script", "display", "elegant", "classic"] as HandwritingId[]).map((hw) => (
                          <button
                            key={hw}
                            type="button"
                            onClick={() => patchStyle({ handwriting: hw })}
                            className={`rounded-lg border-2 px-2 py-2.5 text-center transition-all ${
                              lStyle.handwriting === hw
                                ? "border-[#0369a1] bg-[#d7eaf9] text-[#0a1d36]"
                                : "border-[#0c4a6e]/15 bg-white/75 text-[#334155] hover:bg-white"
                            }`}
                          >
                            <span className={HANDWRITING_CLASSES[hw]}>Dear you</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Paper Style Selector */}
                    <div className="mt-5">
                      <p className="caps mb-2 text-[0.56rem] text-[#0369a1]">Paper</p>
                      <div className="grid grid-cols-5 gap-2">
                        {(["plain", "lined", "parchment", "snow", "framed"] as PaperId[]).map((pp) => (
                          <button
                            key={pp}
                            type="button"
                            aria-label={`${pp} paper`}
                            onClick={() => patchStyle({ paper: pp })}
                            className={`flex h-14 items-center justify-center rounded-lg border-2 p-1.5 transition-all ${
                              lStyle.paper === pp
                                ? "border-[#0369a1] bg-[#d7eaf9]"
                                : "border-[#0c4a6e]/15 bg-white/75 hover:bg-white"
                            }`}
                          >
                            <span className={`block h-full w-8 rounded-sm shadow-sm ${getPaperClass(pp)}`} />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Signature + Wax Seal */}
                    <div className="mt-5 grid gap-4 sm:grid-cols-[1.2fr_0.8fr]">
                      <div>
                        <label htmlFor="gift-signature" className="caps mb-1.5 block text-[0.56rem] text-[#0369a1]">
                          Signature
                        </label>
                        <input
                          id="gift-signature"
                          type="text"
                          value={lStyle.signature}
                          onChange={(e) => patchStyle({ signature: e.target.value })}
                          placeholder="Love, me"
                          className="w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-3.5 py-2 text-sm text-[#0a1d36]"
                        />
                      </div>
                      <div>
                        <p className="caps mb-2 text-[0.56rem] text-[#0369a1]">Wax seal</p>
                        <div className="flex items-center gap-2.5 pt-1">
                          {(["crimson", "pine", "gold"] as SealId[]).map((sl) => (
                            <button
                              key={sl}
                              type="button"
                              aria-label={`${sl} wax seal`}
                              onClick={() => patchStyle({ waxSeal: sl })}
                              className={`h-8 w-8 rounded-full border-2 transition-transform ${
                                lStyle.waxSeal === sl
                                  ? "scale-110 border-[#0369a1] ring-2 ring-[#0369a1]/30"
                                  : "border-black/15"
                              }`}
                              style={{ backgroundColor: SEAL_HEX[sl] }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Stamp Selector */}
                    <div className="mt-5">
                      <p className="caps mb-2 text-[0.56rem] text-[#0369a1]">Stamp</p>
                      <div className="grid grid-cols-4 gap-2.5">
                        {(["tree", "holly", "snowman", "star"] as StampId[]).map((st) => (
                          <button
                            key={st}
                            type="button"
                            aria-label={`${st} stamp`}
                            onClick={() => patchStyle({ stamp: st })}
                            className={`flex justify-center rounded-lg border-2 py-2 transition-all ${
                              lStyle.stamp === st
                                ? "border-[#0369a1] bg-[#d7eaf9]"
                                : "border-[#0c4a6e]/15 bg-white/75 hover:bg-white"
                            }`}
                          >
                            <StampArtwork stamp={st} />
                          </button>
                        ))}
                      </div>
                    </div>
                  </section>

                  {/* Right Live Preview Card */}
                  <section className="lg:sticky lg:top-20">
                    <p className="caps mb-2.5 flex items-center justify-center gap-1.5 text-[0.56rem] text-aurora">
                      <Eye className="h-3.5 w-3.5" />
                      Live preview · What they will see
                    </p>
                    <div className="rounded-xl bg-[#dce9f5] p-6 text-[#0a1d36] shadow-2xl">
                      {/* Sealed Envelope Preview */}
                      <div className="relative mx-auto h-36 w-56 overflow-hidden rounded-sm bg-[#ede6d8] shadow-md">
                        <svg viewBox="0 0 224 144" className="absolute inset-0 h-full w-full" aria-hidden="true">
                          <polygon points="0,0 112,78 224,0" fill="#e2d7c3" />
                          <path d="M0 0 L112 78 L224 0 M0 144 L92 64 M224 144 L132 64" fill="none" stroke="#c5b49b" strokeWidth="1.5" />
                        </svg>
                        <div className="absolute right-3 top-3">
                          <StampArtwork stamp={lStyle.stamp} />
                        </div>
                        <div
                          className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-snow shadow-md"
                          style={{ backgroundColor: SEAL_HEX[lStyle.waxSeal] }}
                        >
                          <span className="font-script text-lg">F</span>
                        </div>
                        <p className="font-script absolute bottom-2.5 left-3.5 text-lg text-[#334155]">
                          {gift.recipient.trim() ? `for ${gift.recipient}` : "for you"}
                        </p>
                      </div>

                      {/* Live Letter Paper */}
                      <div
                        className={`mt-6 min-h-[150px] rounded-lg p-5 shadow-md transition-colors ${getPaperClass(
                          lStyle.paper
                        )}`}
                      >
                        {activeItem.title && (
                          <p className="caps mb-2 text-[0.52rem] text-[#0369a1]">
                            {activeItem.title}
                          </p>
                        )}
                        <p
                          className={`whitespace-pre-line leading-relaxed ${
                            activeItem.body ? "text-[#1e293b]" : "text-[#94a3b8]"
                          } ${HANDWRITING_CLASSES[lStyle.handwriting]}`}
                        >
                          {activeItem.body || "Your letter will appear here..."}
                        </p>
                        {lStyle.signature && (
                          <p className={`mt-4 text-right text-[#0369a1] ${HANDWRITING_CLASSES[lStyle.handwriting]}`}>
                            {lStyle.signature}
                          </p>
                        )}
                      </div>
                    </div>
                  </section>
                </div>
                )}
              </>
            )}

            <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setStep(0)}
                className="caps inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-aurora/35 bg-midnight px-5 text-[0.6rem] text-snow hover:border-brass"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Shop
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="caps inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0369a1] px-6 text-[0.6rem] font-semibold text-white hover:bg-[#0284c7]"
              >
                Next: Wrap it
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </main>
        );
      })()}

      {/* ==================== STEP 3: WRAP IT UP ==================== */}
      {step === 2 && (
        <main className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-8">
          <div className="mb-8 text-center">
            <p className="caps text-[0.58rem] text-aurora">Step three · The wrapping table</p>
            <h1 className="font-display mt-2 text-4xl font-normal uppercase tracking-wide text-snow sm:text-6xl">
              Wrap It Up
            </h1>
            <p className="font-display mt-2 text-lg italic text-frost/80">
              Every change shows on the present straight away.
            </p>
          </div>

          <WrapTableWorkbench
            config={wrapConfig}
            onChange={(next) => {
              setWrapConfig(next);
              const updatedGift: VirtualGift = {
                ...gift,
                wrapConfig: next,
                updatedAt: new Date().toISOString(),
              };
              setGift(updatedGift);
              saveLocalGift(updatedGift);
              try {
                localStorage.setItem(`frost:wrap:${gift.id}`, JSON.stringify(next));
              } catch {
                // ignore storage errors
              }
              frostAudio.playTone("pop");
            }}
            recipient={gift.recipient}
            sender={gift.sender}
            recipientInvalid={recipientInvalid}
            onRecipientBlur={() => setRecipientTouched(true)}
            onRecipientChange={(v) => setGift((p) => ({ ...p, recipient: v }))}
            onSenderChange={(v) => setGift((p) => ({ ...p, sender: v }))}
            onPreviewOpening={() => {
              saveLocalGift({ ...gift, wrapConfig });
              navigate(`/gifts/preview/${gift.id}`, { curtain: true, label: "previewing gift" });
            }}
          />

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="caps inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-aurora/35 bg-midnight px-5 text-[0.6rem] text-snow hover:border-brass"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Fill
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="caps inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0369a1] px-6 text-[0.6rem] font-semibold text-white hover:bg-[#0284c7]"
            >
              Next: Send it
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </main>
      )}

      {/* ==================== STEP 4: SEND IT ==================== */}
      {step === 3 && (
        <main className="mx-auto max-w-2xl px-4 pb-16 pt-8 sm:px-8">
          <div className="mb-8 text-center">
            <p className="caps text-[0.58rem] text-aurora">Step four · Seal &amp; deliver</p>
            <h1 className="font-display mt-2 text-4xl font-normal uppercase tracking-wide text-snow sm:text-5xl">
              Send Your Gift
            </h1>
          </div>

          <form onSubmit={handleSealAndSend} noValidate className="frost-glass flex flex-col items-center rounded-3xl p-8 text-center">
            <PresentPreviewSvg
              config={wrapConfig}
              prefix="send-present"
              className="mb-3 h-52 w-52 drop-shadow-2xl"
            />
            <p className="font-display text-3xl text-snow">
              For {gift.recipient.trim() || "Someone Special"}
            </p>
            <p className="mt-2 text-sm text-frost/75">
              {gift.heading} · {gift.items.length} {gift.items.length === 1 ? "keepsake" : "keepsakes"} ·{" "}
              {wrapConfig.paper} wrap ({wrapConfig.shape})
            </p>

            {shareUrl && (
              <div className="mt-6 w-full rounded-2xl border border-brass/50 bg-brass/10 p-4 text-left">
                <p className="caps text-[0.58rem] text-brass">Shareable Gift Link Ready</p>
                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                  <input
                    type="text"
                    readOnly
                    value={shareUrl}
                    aria-label="Shareable gift link"
                    className="w-full min-w-0 rounded-lg border border-aurora/25 bg-glacier px-3 py-2 text-xs text-snow"
                  />
                  <button
                    type="button"
                    onClick={copyShareUrl}
                    className="caps inline-flex min-h-[38px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-brass px-4 text-[0.58rem] text-glacier"
                  >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`I wrapped a winter gift for you on FROST: ${shareUrl}`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="caps inline-flex min-h-[34px] items-center rounded-lg border border-aurora/30 bg-midnight px-3 text-[0.55rem] text-aurora"
                  >
                    Share on WhatsApp
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const dest = (() => {
                        try {
                          const u = new URL(shareUrl);
                          return `${u.pathname}${u.search}`;
                        } catch {
                          return `/g/${gift.id}`;
                        }
                      })();
                      navigate(dest, { curtain: true, label: "opening gift" });
                    }}
                    className="caps inline-flex min-h-[34px] items-center rounded-lg border border-brass/40 bg-midnight px-3 text-[0.55rem] text-brass"
                  >
                    Open Gift Link
                  </button>
                </div>
                {shareUrl.length > 1800 && (
                  <p className="mt-2.5 text-[0.68rem] leading-snug text-frost/65">
                    Link is compressed automatically. Text-only gifts produce much shorter links than gifts containing photos or doodles.
                  </p>
                )}
              </div>
            )}

            <div className="mt-7 flex w-full flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="caps inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-aurora/35 bg-midnight px-5 text-[0.6rem] text-snow"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </button>
              <button
                type="button"
                onClick={handleSaveDraft}
                className="caps inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-aurora/35 bg-midnight px-5 text-[0.6rem] text-snow hover:border-brass"
              >
                <BookmarkPlus className="h-4 w-4" />
                Save Draft
              </button>
              <FrostButton type="submit" variant="brass" icon={Send}>
                Seal &amp; Create Share Link
              </FrostButton>
            </div>
          </form>
        </main>
      )}
    </div>
  );
}

/* =========================== MAIN GIFTS ROUTER =========================== */
export function GiftsPage({ pathname, query }: { pathname: string; query: URLSearchParams }) {
  const [gifts, setGifts] = useState<VirtualGift[]>(() => listGifts());
  const [sharedGift, setSharedGift] = useState<VirtualGift | null>(null);
  const [loadingShared, setLoadingShared] = useState(false);

  const sharedMatch = matchRoute("/g/:id", pathname);
  const editMatch = matchRoute("/gifts/edit/:id", pathname);
  const previewMatch = matchRoute("/gifts/preview/:id", pathname);
  const dParam = query.get("d");

  useEffect(() => {
    setGifts(listGifts());
  }, [pathname]);

  useEffect(() => {
    if (!sharedMatch) return;
    setLoadingShared(true);
    fetchSharedGift(sharedMatch.id, dParam).then((g) => {
      setSharedGift(g);
      setLoadingShared(false);
    });
  }, [sharedMatch?.id, dParam]);

  if (sharedMatch) {
    if (loadingShared) {
      return (
        <div className="grid min-h-[100dvh] place-items-center bg-glacier text-snow">
          <p className="font-script animate-pulse text-4xl text-brass">unwrapping parcel…</p>
        </div>
      );
    }
    if (!sharedGift) {
      return (
        <div className="grid min-h-[100dvh] place-items-center bg-glacier px-6 text-center text-snow">
          <div className="frost-glass max-w-md rounded-3xl p-8">
            <h1 className="font-display text-3xl text-snow">Gift parcel not found</h1>
            <p className="mt-3 text-sm text-frost/75">
              This gift link may be incomplete, or you can wrap a brand new virtual gift in the Winter Post Office.
            </p>
            <FrostButton
              variant="brass"
              className="mt-6"
              onClick={() => navigate("/gifts/new", { curtain: true, label: "new gift" })}
            >
              Wrap a gift
            </FrostButton>
          </div>
        </div>
      );
    }
    return <GiftUnwrapView gift={sharedGift} />;
  }

  if (previewMatch) {
    const g = getLocalGift(previewMatch.id) || createEmptyGift();
    return <GiftUnwrapView gift={g} isPreview />;
  }

  if (pathname === "/gifts/new") {
    return <GiftBuilder initial={createEmptyGift()} />;
  }

  if (editMatch) {
    const g = getLocalGift(editMatch.id) || createEmptyGift();
    return <GiftBuilder initial={g} />;
  }

  if (pathname === "/gifts/ideas") {
    return (
      <div className="min-h-[100dvh] bg-glacier text-snow">
        <StudioHeader back="/gifts" backLabel="Post Office" title="Gift Box Ideas" />
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
          <p className="caps text-[0.62rem] text-brass">Curated Templates</p>
          <h2 className="font-display mt-2 text-4xl text-snow">Pick a Gift to Personalise</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {GIFT_IDEAS.map((idea) => (
              <article key={idea.heading} className="frost-glass flex flex-col rounded-3xl p-6">
                <p className="caps text-[0.58rem] text-aurora">
                  {idea.items.length} Keepsakes Inside
                </p>
                <h3 className="font-display mt-2 text-2xl text-snow">{idea.heading}</h3>
                <ul className="mt-4 space-y-2 text-sm text-frost/80">
                  {idea.items.map((it) => (
                    <li key={it.id} className="flex items-center gap-2">
                      <span className="text-brass">❄</span>
                      <span>{it.title}</span>
                    </li>
                  ))}
                </ul>
                <FrostButton
                  variant="brass"
                  className="mt-auto w-full pt-3"
                  onClick={() => {
                    const created: VirtualGift = {
                      ...idea,
                      id: uid("gift"),
                      status: "draft",
                      createdAt: new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    };
                    saveLocalGift(created);
                    navigate(`/gifts/edit/${created.id}`, {
                      curtain: true,
                      label: idea.heading,
                    });
                  }}
                >
                  Use this template
                </FrostButton>
              </article>
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (pathname === "/gifts/library") {
    return (
      <div className="min-h-[100dvh] bg-glacier text-snow">
        <StudioHeader
          back="/gifts"
          backLabel="Post Office"
          title="My Gifts Shelf"
          right={
            <FrostButton
              variant="brass"
              icon={Plus}
              className="px-4 py-2 text-[0.58rem]"
              onClick={() => navigate("/gifts/new", { curtain: true, label: "new gift" })}
            >
              New Gift
            </FrostButton>
          }
        />
        <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
          <h2 className="font-display text-4xl text-snow">Saved &amp; Sent Parcels</h2>
          {gifts.length === 0 ? (
            <div className="frost-glass mt-8 rounded-3xl p-10 text-center">
              <p className="font-display text-2xl italic text-frost/80">No gifts wrapped yet.</p>
              <FrostButton
                variant="brass"
                className="mt-6"
                onClick={() => navigate("/gifts/new", { curtain: true, label: "new gift" })}
              >
                Wrap your first gift
              </FrostButton>
            </div>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {gifts.map((g) => (
                <article key={g.id} className="frost-glass flex flex-col rounded-2xl p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="caps text-[0.55rem] text-brass">
                        {g.status === "sent" ? "Sealed & Sent" : "Draft"}
                      </span>
                      <h3 className="font-display mt-1 text-2xl text-snow">{g.heading}</h3>
                      <p className="text-sm text-frost/75">
                        For {g.recipient || "Someone Special"} · {g.items.length} keepsakes
                      </p>
                    </div>
                    <Heart className="h-5 w-5 text-cranberry" />
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate(`/gifts/edit/${g.id}`, { curtain: true, label: g.heading })}
                      className="caps inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-aurora/30 bg-midnight px-3 text-[0.58rem] text-snow"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate(`/gifts/preview/${g.id}`, { curtain: true, label: "preview" })}
                      className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-brass/40 bg-midnight px-3 text-[0.58rem] text-brass"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Open
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${g.heading}`}
                      onClick={() => {
                        deleteLocalGift(g.id);
                        setGifts(listGifts());
                      }}
                      className="grid h-9 w-9 place-items-center rounded-lg border border-cranberry/40 text-cranberry"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </main>
      </div>
    );
  }

  // Default Landing: /gifts
  return <GiftWorkshopLanding gifts={gifts} />;
}

interface ShelfParcel {
  id: string;
  label: string;
  inside: string;
  ideaIndex: number;
}

const SHELF_PARCELS: ShelfParcel[] = [
  { id: "box-red", label: "Classic Crimson Box", inside: "Warm handwritten letter & Silent Night carol", ideaIndex: 0 },
  { id: "heart-pink", label: "Rose Quartz Heart", inside: "Fresh winter bouquet & cosy café treat voucher", ideaIndex: 1 },
  { id: "hatbox-gold", label: "Brass Gold Hatbox", inside: "Snug polar bear plush & winter keepsakes", ideaIndex: 0 },
  { id: "star-stripe", label: "Peppermint Star", inside: "Jingle bells carol & Christmas fortune sparkle", ideaIndex: 1 },
  { id: "letter-cream", label: "Sealed Frost Letter", inside: "Heartfelt December note wrapped in wax seal", ideaIndex: 0 },
  { id: "stocking-pine", label: "Nordic Knit Stocking", inside: "Cocoa voucher, candy treats & snowy carols", ideaIndex: 1 },
  { id: "cube-snow", label: "Snowflake Ribbon Cube", inside: "Winter roses bouquet & frosty star wishes", ideaIndex: 0 },
  { id: "ginger-box", label: "Gingerbread Parcel", inside: "Sweet bakery wishes & cosy hearth music box", ideaIndex: 1 },
];

const WORKSHOP_ELF_TIPS = [
  "I'm wrapping as fast as I can! Tap me for a gift idea.",
  "Try tucking a playable music box carol inside your parcel!",
  "You can seal your gift with Frost initials before sharing the link.",
  "Tap any parcel on the shelf above to peek at what's inside!",
];

function ParcelSvg({ id, className = "h-20 w-20" }: { id: string; className?: string }) {
  switch (id) {
    case "box-red":
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="73" rx="22" ry="4" fill="#000000" opacity="0.28" />
          <rect x="16" y="22" width="48" height="48" rx="3" fill="#b91c1c" />
          <rect x="14" y="18" width="52" height="11" rx="2" fill="#dc2626" />
          <rect x="36" y="18" width="8" height="52" fill="#f8fbff" />
          <rect x="16" y="42" width="48" height="8" fill="#f8fbff" />
          <circle cx="34" cy="14" r="5" fill="none" stroke="#f8fbff" strokeWidth="3.2" />
          <circle cx="46" cy="14" r="5" fill="none" stroke="#f8fbff" strokeWidth="3.2" />
        </svg>
      );
    case "heart-pink":
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="73" rx="18" ry="4" fill="#000000" opacity="0.28" />
          <path
            d="M40 68 C10 50 10 24 25 20 C34 18 40 25 40 25 C40 25 46 18 55 20 C70 24 70 50 40 68Z"
            fill="#f4a8c4"
          />
          <rect x="36.5" y="21" width="7" height="45" fill="#f8fbff" />
          <rect x="18" y="38" width="44" height="6" fill="#f8fbff" />
          <circle cx="35" cy="17" r="4.5" fill="none" stroke="#f8fbff" strokeWidth="3" />
          <circle cx="45" cy="17" r="4.5" fill="none" stroke="#f8fbff" strokeWidth="3" />
        </svg>
      );
    case "hatbox-gold":
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="73" rx="22" ry="4" fill="#000000" opacity="0.28" />
          <rect x="16" y="26" width="48" height="42" rx="10" fill="#ca9a4b" />
          <ellipse cx="40" cy="26" rx="24" ry="7" fill="#e8b86d" />
          <rect x="36" y="22" width="8" height="46" fill="#b48332" />
          <circle cx="34" cy="18" r="4.5" fill="none" stroke="#f4d58d" strokeWidth="3" />
          <circle cx="46" cy="18" r="4.5" fill="none" stroke="#f4d58d" strokeWidth="3" />
        </svg>
      );
    case "star-stripe":
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="73" rx="20" ry="4" fill="#000000" opacity="0.28" />
          <path
            d="M40 12 L48 31 L69 32 L52 45 L58 66 L40 54 L22 66 L28 45 L11 32 L32 31 Z"
            fill="#f8fbff"
            stroke="#b91c1c"
            strokeWidth="3.5"
          />
          <line x1="40" y1="15" x2="40" y2="54" stroke="#14532d" strokeWidth="5" />
          <line x1="18" y1="36" x2="62" y2="36" stroke="#b91c1c" strokeWidth="4" />
          <circle cx="35" cy="12" r="4" fill="none" stroke="#166534" strokeWidth="2.8" />
          <circle cx="45" cy="12" r="4" fill="none" stroke="#166534" strokeWidth="2.8" />
        </svg>
      );
    case "letter-cream":
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="70" rx="24" ry="4" fill="#000000" opacity="0.28" />
          <rect x="12" y="24" width="56" height="40" rx="4" fill="#f5efe4" />
          <path d="M12 24 L40 46 L68 24" fill="none" stroke="#cbbba4" strokeWidth="2.5" />
          <circle cx="40" cy="44" r="5.5" fill="#b91c1c" />
          <circle cx="23" cy="34" r="2" fill="#14532d" />
          <circle cx="57" cy="34" r="2" fill="#14532d" />
        </svg>
      );
    case "stocking-pine":
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="38" cy="73" rx="20" ry="4" fill="#000000" opacity="0.28" />
          <path d="M32 22 H54 V50 Q54 66 36 68 Q18 68 20 54 Q22 46 32 46Z" fill="#0f3d2e" />
          <rect x="30" y="16" width="26" height="9" rx="3" fill="#f8fbff" />
          <circle cx="40" cy="12" r="4" fill="none" stroke="#dc2626" strokeWidth="3" />
          <circle cx="46" cy="12" r="4" fill="none" stroke="#dc2626" strokeWidth="3" />
          <circle cx="42" cy="34" r="1.8" fill="#ffffff" />
          <circle cx="47" cy="44" r="1.8" fill="#ffffff" />
          <circle cx="31" cy="56" r="1.8" fill="#ffffff" />
        </svg>
      );
    case "cube-snow":
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="73" rx="22" ry="4" fill="#000000" opacity="0.28" />
          <rect x="16" y="22" width="48" height="48" rx="3" fill="#e6f0f9" />
          <rect x="36.5" y="22" width="7" height="48" fill="#b91c1c" />
          <rect x="16" y="42" width="48" height="7" fill="#b91c1c" />
          <circle cx="26" cy="32" r="2.2" fill="#dc2626" />
          <circle cx="54" cy="32" r="2.2" fill="#dc2626" />
          <circle cx="26" cy="56" r="2.2" fill="#15803d" />
          <circle cx="54" cy="56" r="2.2" fill="#15803d" />
          <circle cx="34" cy="18" r="4.5" fill="none" stroke="#b91c1c" strokeWidth="3" />
          <circle cx="46" cy="18" r="4.5" fill="none" stroke="#b91c1c" strokeWidth="3" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
          <ellipse cx="40" cy="73" rx="22" ry="4" fill="#000000" opacity="0.28" />
          <rect x="16" y="22" width="48" height="48" rx="3" fill="#9a5c32" />
          <path d="M16 28 q6 -5 12 0 t12 0 t12 0 t12 0" fill="none" stroke="#f8fbff" strokeWidth="2.4" />
          <rect x="36.5" y="22" width="7" height="48" fill="#f8fbff" />
          <rect x="16" y="42" width="48" height="7" fill="#f8fbff" />
          <circle cx="34" cy="18" r="4.5" fill="none" stroke="#f8fbff" strokeWidth="3" />
          <circle cx="46" cy="18" r="4.5" fill="none" stroke="#f8fbff" strokeWidth="3" />
        </svg>
      );
  }
}

function GiftWorkshopLanding({ gifts }: { gifts: VirtualGift[] }) {
  const [tipIndex, setTipIndex] = useState(0);
  const [peekParcel, setPeekParcel] = useState<ShelfParcel | null>(null);
  const draftOrFirst = gifts.find((g) => g.status === "draft") || gifts[0];
  const sentCount = gifts.filter((g) => g.status === "sent").length;

  const openFromIdea = (ideaIdx: number) => {
    const chosen = GIFT_IDEAS[ideaIdx % GIFT_IDEAS.length];
    const newId = uid("gift");
    saveLocalGift({
      ...chosen,
      id: newId,
      status: "draft",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      items: chosen.items.map((it) => ({ ...it, id: uid("item") })),
    });
    setPeekParcel(null);
    navigate(`/gifts/edit/${newId}`, { curtain: true, label: "wrapping a gift" });
  };

  return (
    <div
      className="relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip text-snow"
      style={{
        backgroundColor: "#081c30",
        backgroundImage:
          "repeating-linear-gradient(180deg, rgba(125,211,252,0.03) 0px, rgba(125,211,252,0.03) 1px, transparent 1px, transparent 58px)",
      }}
    >
      <StudioHeader back="/playground" backLabel="The village" title="The Winter Post Office" />

      {/* Hanging String Fairy Lights Garland across the top */}
      <div className="pointer-events-none relative w-full overflow-hidden">
        <svg viewBox="0 0 1440 48" className="block h-11 w-full" preserveAspectRatio="none" aria-hidden="true">
          <path d="M-20 4 Q360 40 720 6 T1460 10" fill="none" stroke="#030914" strokeWidth="2.5" opacity="0.7" />
          {Array.from({ length: 24 }, (_, i) => {
            const x = 30 + i * 60;
            const phase = (i % 12) / 12;
            const y = 8 + Math.sin(phase * Math.PI) * 20;
            const palette = ["#fbbf24", "#7dd3fc", "#f87171", "#fef08a", "#2dd4bf"];
            const col = palette[i % palette.length];
            return (
              <g key={i}>
                <circle cx={x} cy={y} r="10" fill={col} opacity="0.24" />
                <circle cx={x} cy={y} r="4" fill={col} />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Main Workshop Grid */}
      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-10 px-4 pb-10 pt-4 sm:px-8 lg:grid-cols-[1.05fr_0.95fr]">
        {/* Left Workshop Copy & Actions */}
        <section className="max-w-xl">
          <p className="caps text-[0.6rem] text-aurora">The Virtual Gift Workshop</p>
          <h1 className="font-display mt-3 text-4xl font-normal leading-[1.06] text-snow sm:text-6xl">
            Someone deserves a little surprise.{" "}
            <span className="italic text-frost">Let&apos;s make one!</span>
          </h1>
          <p className="font-display mt-5 max-w-md text-lg italic leading-relaxed text-frost/80">
            Create a little something special, wrap it up in magic and send it to someone you love.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate("/gifts/new", { curtain: true, label: "wrapping a gift" })}
              className="caps inline-flex min-h-[48px] items-center gap-2 rounded bg-snow px-6 py-3 text-[0.62rem] font-semibold text-glacier shadow-lg transition-transform hover:-translate-y-0.5"
            >
              Create a gift
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (draftOrFirst) {
                  navigate(`/gifts/edit/${draftOrFirst.id}`, {
                    curtain: true,
                    label: draftOrFirst.heading,
                  });
                } else {
                  navigate("/gifts/library", { curtain: true, label: "my gifts" });
                }
              }}
              className="caps inline-flex min-h-[48px] items-center gap-2 rounded border border-aurora/35 bg-midnight/60 px-6 py-3 text-[0.62rem] font-semibold text-snow transition-colors hover:border-brass hover:text-brass"
            >
              Continue a saved gift
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-5 border-b border-aurora/15 pb-4 text-xs">
            <button
              type="button"
              onClick={() => navigate("/gifts/library", { curtain: true, label: "my gifts" })}
              className="caps inline-flex items-center gap-1.5 border-b border-aurora/35 pb-0.5 text-[0.58rem] text-frost/85 hover:border-brass hover:text-brass"
            >
              <Gift className="h-3.5 w-3.5" />
              My sent gifts ({sentCount || gifts.length})
            </button>
            <button
              type="button"
              onClick={() => navigate("/gifts/ideas", { curtain: true, label: "gift ideas" })}
              className="caps inline-flex items-center gap-1.5 border-b border-aurora/35 pb-0.5 text-[0.58rem] text-frost/85 hover:border-brass hover:text-brass"
            >
              <Lightbulb className="h-3.5 w-3.5" />
              Explore gift ideas
            </button>
          </div>

          <p className="font-display mt-3 text-sm italic text-frost/60">
            Your collection: 2 ribbons · 1 bow · {gifts.length} saved parcel{gifts.length === 1 ? "" : "s"}
          </p>
        </section>

        {/* Right Shelves + Elf Workbench */}
        <section className="flex flex-col gap-5">
          {/* Top Shelf */}
          <div>
            <div className="grid grid-cols-4 items-end gap-2 px-2">
              {SHELF_PARCELS.slice(0, 4).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    frostAudio.playTone("pop");
                    setPeekParcel(p);
                  }}
                  title={p.label}
                  className="group flex flex-col items-center transition-transform hover:-translate-y-1.5"
                >
                  <ParcelSvg id={p.id} className="h-16 w-16 sm:h-20 sm:w-20" />
                </button>
              ))}
            </div>
            <div className="h-2.5 w-full rounded bg-[#030b16] shadow-[0_6px_12px_rgba(0,0,0,0.45)]" />
          </div>

          {/* Bottom Shelf */}
          <div>
            <div className="grid grid-cols-4 items-end gap-2 px-2">
              {SHELF_PARCELS.slice(4, 8).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    frostAudio.playTone("pop");
                    setPeekParcel(p);
                  }}
                  title={p.label}
                  className="group flex flex-col items-center transition-transform hover:-translate-y-1.5"
                >
                  <ParcelSvg id={p.id} className="h-16 w-16 sm:h-20 sm:w-20" />
                </button>
              ))}
            </div>
            <div className="h-2.5 w-full rounded bg-[#030b16] shadow-[0_6px_12px_rgba(0,0,0,0.45)]" />
          </div>

          <p className="font-display -mt-2 text-center text-sm italic text-frost/65">
            tap a present to peek inside
          </p>

          {/* Elf Wrapping Counter */}
          <div className="relative overflow-hidden rounded-lg border-t-[5px] border-[#030b16] bg-[#0c253f]/90 px-5 pb-4 pt-5 shadow-xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <FrostElf
                size={76}
                message={WORKSHOP_ELF_TIPS[tipIndex % WORKSHOP_ELF_TIPS.length]}
                onClick={() => {
                  frostAudio.playTone("pop");
                  setTipIndex((i) => i + 1);
                }}
              />
              <div className="flex items-end gap-3">
                <ParcelSvg id="box-red" className="h-14 w-14" />
                {/* Spool of crimson ribbon & tag */}
                <svg viewBox="0 0 80 44" className="h-10 w-20" aria-hidden="true">
                  <circle cx="18" cy="26" r="12" fill="#be123c" />
                  <circle cx="18" cy="26" r="4.5" fill="#78350f" />
                  <path d="M29 28 Q42 32 54 27" fill="none" stroke="#be123c" strokeWidth="2.5" />
                  <polygon points="52,24 68,24 73,29 68,34 52,34" fill="#f8fbff" />
                  <path d="M56 14 q-6 -6 -10 -2 t10 2 q6 -6 10 -2 t-10 2" fill="#0f3d2e" />
                </svg>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Conveyor Belt of Wrapped Gifts */}
      <div className="w-full overflow-hidden border-t border-aurora/20 bg-[#040d1a] py-2">
        <div className="animate-frost-conveyor flex items-center gap-12 px-6">
          {[...SHELF_PARCELS, ...SHELF_PARCELS].map((p, idx) => (
            <button
              key={`${p.id}-${idx}`}
              type="button"
              onClick={() => {
                frostAudio.playTone("pop");
                setPeekParcel(p);
              }}
              aria-label={`Peek inside ${p.label}`}
              className="shrink-0 transition-transform hover:scale-110"
            >
              <ParcelSvg id={p.id} className="h-11 w-11" />
            </button>
          ))}
        </div>
      </div>

      {/* Quick Peek Present Modal */}
      {peekParcel && (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-black/65 px-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={peekParcel.label}
          onClick={() => setPeekParcel(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="frost-glass relative w-full max-w-sm rounded-2xl p-6 text-center shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setPeekParcel(null)}
              aria-label="Close peek"
              className="absolute right-4 top-4 text-frost/60 hover:text-snow"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="mx-auto flex justify-center">
              <ParcelSvg id={peekParcel.id} className="h-24 w-24" />
            </div>
            <h3 className="font-display mt-2 text-2xl text-snow">{peekParcel.label}</h3>
            <p className="mt-2 text-sm text-frost/80">{peekParcel.inside}</p>
            <button
              type="button"
              onClick={() => openFromIdea(peekParcel.ideaIndex)}
              className="caps mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brass px-5 py-2.5 text-[0.6rem] font-semibold text-glacier"
            >
              <Gift className="h-3.5 w-3.5" />
              Wrap a gift like this
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
