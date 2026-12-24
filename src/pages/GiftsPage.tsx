import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookmarkPlus,
  Check,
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

const WRAP_THEMES: Record<
  VirtualGift["wrapTheme"],
  { label: string; bg: string; pattern: string }
> = {
  midnight: { label: "Midnight Velvet", bg: "#0b1d35", pattern: "border-aurora/40" },
  cranberry: { label: "Cranberry Tartan", bg: "#881337", pattern: "border-brass/50" },
  pine: { label: "Nordic Pine", bg: "#0f3d2e", pattern: "border-brass/40" },
  champagne: { label: "Champagne Gold", bg: "#78350f", pattern: "border-amber-200/50" },
  nordic: { label: "Frost Knit", bg: "#164e63", pattern: "border-snow/40" },
};

const RIBBON_COLORS: Record<VirtualGift["ribbonColor"], { label: string; hex: string }> = {
  gold: { label: "Brass Gold", hex: "#e8b86d" },
  snow: { label: "Frost White", hex: "#f8fbff" },
  cranberry: { label: "Cranberry", hex: "#be123c" },
  ice: { label: "Glacier Blue", hex: "#7dd3fc" },
};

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
    items: [
      {
        id: uid("item"),
        type: "letter",
        title: "Holiday Note",
        body: "Wishing you warmth, laughter, and magic this winter.",
      },
    ],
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

/* =========================== UNWRAP VIEW (/g/:id & /gifts/preview/:id) =========================== */
function GiftUnwrapView({ gift, isPreview }: { gift: VirtualGift; isPreview?: boolean }) {
  const [opened, setOpened] = useState(false);
  const [activeIdx, setActiveIdx] = useState(0);
  const [reacted, setReacted] = useState<string | null>(null);
  const [playingCarol, setPlayingCarol] = useState(false);

  const wrap = WRAP_THEMES[gift.wrapTheme] || WRAP_THEMES.cranberry;
  const ribbon = RIBBON_COLORS[gift.ribbonColor] || RIBBON_COLORS.gold;

  useEffect(() => {
    document.title = `Gift for ${gift.recipient || "You"} · FROST`;
  }, [gift.recipient]);

  const handleOpen = () => {
    setOpened(true);
    frostAudio.playTone("open");
  };

  const currentItem = gift.items[activeIdx];

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-glacier text-snow">
      <SnowCanvas density={0.45} />
      <StudioHeader
        back={isPreview ? `/gifts/edit/${gift.id}` : "/gifts"}
        backLabel={isPreview ? "Back to Editor" : "Winter Post Office"}
        title={isPreview ? "Gift Preview" : "Special Delivery"}
      />

      <main className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-4 py-12 text-center sm:py-16">
        {!opened ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="frost-glass flex w-full max-w-lg flex-col items-center rounded-3xl p-8 sm:p-12"
          >
            <p className="caps text-[0.65rem] text-brass">A Winter Parcel Has Arrived</p>
            <h2 className="font-display mt-3 text-4xl text-snow sm:text-5xl">
              For <span className="italic text-aurora">{gift.recipient || "You"}</span>
            </h2>
            {gift.sender && (
              <p className="mt-2 font-script text-2xl text-frost/80">from {gift.sender}</p>
            )}

            {/* Wrapped Gift Box */}
            <motion.button
              type="button"
              onClick={handleOpen}
              whileHover={{ scale: 1.04, rotate: -1 }}
              whileTap={{ scale: 0.96 }}
              aria-label="Untie the ribbon and open your gift"
              className="relative mt-10 h-52 w-56 cursor-pointer"
            >
              <div
                className={`absolute bottom-0 left-1/2 h-36 w-48 -translate-x-1/2 rounded-b-xl border shadow-2xl ${wrap.pattern}`}
                style={{ backgroundColor: wrap.bg }}
              >
                <div
                  className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2"
                  style={{ backgroundColor: ribbon.hex }}
                />
                <div className="absolute bottom-3 right-3 -rotate-6 rounded bg-parchment px-2.5 py-1 text-glacier shadow">
                  <span className="font-script text-xl">{gift.sealText || "❄"}</span>
                </div>
              </div>
              <div
                className={`absolute top-8 left-1/2 h-10 w-52 -translate-x-1/2 rounded-lg border shadow-lg ${wrap.pattern}`}
                style={{ backgroundColor: wrap.bg }}
              >
                <div
                  className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2"
                  style={{ backgroundColor: ribbon.hex }}
                />
                <div
                  className="absolute -top-6 left-1/2 h-8 w-8 -translate-x-1/2 rounded-full border-4"
                  style={{ borderColor: ribbon.hex }}
                />
              </div>
            </motion.button>

            <FrostButton variant="brass" className="mt-8" icon={Gift} onClick={handleOpen}>
              Untie ribbon &amp; open
            </FrostButton>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full space-y-6"
          >
            <div>
              <p className="caps text-[0.65rem] text-brass">{gift.heading}</p>
              <h2 className="font-display mt-2 text-4xl text-snow sm:text-5xl">
                For <span className="italic text-aurora">{gift.recipient || "You"}</span>
              </h2>
              {gift.sender && (
                <p className="mt-1 font-script text-3xl text-brass">with love from {gift.sender}</p>
              )}
            </div>

            {/* Item Tabs if multiple */}
            {gift.items.length > 1 && (
              <div className="flex flex-wrap justify-center gap-2">
                {gift.items.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveIdx(idx);
                      frostAudio.playTone("pop");
                    }}
                    className={`caps rounded-full px-4 py-2 text-[0.6rem] transition-colors ${
                      activeIdx === idx
                        ? "bg-brass text-glacier"
                        : "border border-aurora/30 bg-midnight/70 text-frost/80 hover:border-brass"
                    }`}
                  >
                    {idx + 1}. {item.type}
                  </button>
                ))}
              </div>
            )}

            {/* Active Unwrapped Keepsake */}
            <AnimatePresence mode="wait">
              {currentItem && (
                <motion.article
                  key={currentItem.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="frost-glass mx-auto max-w-xl rounded-3xl p-8 text-center shadow-2xl"
                >
                  <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-brass/50 bg-midnight text-4xl">
                    {currentItem.type === "letter" && "✉️"}
                    {currentItem.type === "flowers" && "💐"}
                    {currentItem.type === "music" && "🎵"}
                    {currentItem.type === "teddy" && "🧸"}
                    {currentItem.type === "coupon" && "🎟️"}
                    {currentItem.type === "mystery" && "🔮"}
                  </div>

                  <p className="caps mt-4 text-[0.6rem] text-aurora">{currentItem.type}</p>
                  <h3 className="font-display mt-2 text-3xl text-snow">{currentItem.title}</h3>
                  <p className="mx-auto mt-4 max-w-md font-display text-xl italic leading-relaxed text-frost/90">
                    &ldquo;{currentItem.body}&rdquo;
                  </p>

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
                      className="caps mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-brass bg-brass px-5 text-[0.62rem] text-glacier"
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

/* =========================== GIFT BUILDER (/gifts/new & /gifts/edit/:id) =========================== */
function GiftBuilder({ initial }: { initial: VirtualGift }) {
  const [gift, setGift] = useState<VirtualGift>(initial);
  const [recipientTouched, setRecipientTouched] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Wrap Gift · Winter Post Office · FROST`;
  }, []);

  const recipientInvalid = recipientTouched && !gift.recipient.trim();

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
    const updated: VirtualGift = { ...gift, updatedAt: new Date().toISOString() };
    saveLocalGift(updated);
    setGift(updated);
    frostAudio.playTone("pop");
    setStatus("Draft saved to your Gift Library.");
    window.setTimeout(() => setStatus(null), 3000);
  };

  const handleSealAndSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setRecipientTouched(true);
    if (!gift.recipient.trim()) {
      document.getElementById("gift-recipient")?.focus();
      return;
    }
    if (gift.items.length === 0) {
      setStatus("Pack at least one item inside the gift box!");
      return;
    }
    const sealed: VirtualGift = {
      ...gift,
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

  const wrap = WRAP_THEMES[gift.wrapTheme];
  const ribbon = RIBBON_COLORS[gift.ribbonColor];

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader
        back="/gifts"
        backLabel="Post Office"
        title="Wrap a Virtual Gift"
        right={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                saveLocalGift(gift);
                navigate(`/gifts/preview/${gift.id}`, { curtain: true, label: "previewing gift" });
              }}
              className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-aurora/40 bg-midnight px-3.5 text-[0.58rem] text-aurora"
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </button>
          </div>
        }
      />

      <main className="mx-auto grid max-w-[1340px] gap-6 px-4 py-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:px-8">
        {/* Live Box Preview */}
        <section className="frost-glass flex min-h-[420px] flex-col items-center justify-center rounded-3xl p-6 text-center lg:sticky lg:top-20">
          <p className="caps text-[0.6rem] text-brass">Live Parcel Preview</p>
          <h2 className="font-display mt-2 text-3xl text-snow">
            For {gift.recipient.trim() || "Someone Special"}
          </h2>
          {gift.sender.trim() && (
            <p className="font-script mt-1 text-2xl text-frost/75">from {gift.sender}</p>
          )}

          <div className="relative my-10 h-52 w-56">
            <div
              className={`absolute bottom-0 left-1/2 h-36 w-48 -translate-x-1/2 rounded-b-xl border shadow-2xl transition-colors ${wrap.pattern}`}
              style={{ backgroundColor: wrap.bg }}
            >
              <div
                className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 transition-colors"
                style={{ backgroundColor: ribbon.hex }}
              />
              <div className="absolute bottom-3 right-3 -rotate-6 rounded bg-parchment px-2.5 py-1 text-glacier shadow">
                <span className="font-script text-xl">{gift.sealText || "❄"}</span>
              </div>
            </div>
            <div
              className={`absolute top-8 left-1/2 h-10 w-52 -translate-x-1/2 rounded-lg border shadow-lg transition-colors ${wrap.pattern}`}
              style={{ backgroundColor: wrap.bg }}
            >
              <div
                className="absolute inset-y-0 left-1/2 w-7 -translate-x-1/2 transition-colors"
                style={{ backgroundColor: ribbon.hex }}
              />
              <div
                className="absolute -top-6 left-1/2 h-8 w-8 -translate-x-1/2 rounded-full border-4"
                style={{ borderColor: ribbon.hex }}
              />
            </div>
          </div>

          <p className="text-sm text-frost/75">
            Contains <strong className="text-brass">{gift.items.length}</strong>{" "}
            {gift.items.length === 1 ? "keepsake" : "keepsakes"}
          </p>

          {shareUrl && (
            <div className="mt-6 w-full rounded-2xl border border-brass/50 bg-brass/10 p-4 text-left">
              <p className="caps text-[0.58rem] text-brass">Shareable Gift Link Ready</p>
              <div className="mt-2 flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Shareable gift link"
                  className="w-full rounded-lg border border-aurora/25 bg-glacier px-3 py-2 text-xs text-snow"
                />
                <button
                  type="button"
                  onClick={copyShareUrl}
                  className="caps inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg bg-brass px-3 text-[0.58rem] text-glacier"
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
                  className="caps inline-flex min-h-[34px] items-center rounded-lg border border-aurora/30 bg-midnight px-3 text-[0.55rem] text-aurora hover:border-aurora"
                >
                  Share on WhatsApp
                </a>
                <button
                  type="button"
                  onClick={() => navigate(`/g/${gift.id}`, { curtain: true, label: "opening gift" })}
                  className="caps inline-flex min-h-[34px] items-center rounded-lg border border-brass/40 bg-midnight px-3 text-[0.55rem] text-brass"
                >
                  Open Gift Link
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Form */}
        <form onSubmit={handleSealAndSend} noValidate className="frost-glass flex flex-col gap-5 rounded-3xl p-5 sm:p-6">
          {status && (
            <div role="status" className="flex items-center gap-2 rounded-xl border border-brass/50 bg-brass/20 px-4 py-2.5 text-xs font-medium text-brass">
              <Check className="h-4 w-4" />
              {status}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gift-recipient" className="caps block text-[0.6rem] text-aurora">
                Recipient Name *
              </label>
              <input
                id="gift-recipient"
                name="recipient"
                type="text"
                required
                value={gift.recipient}
                aria-invalid={recipientInvalid}
                aria-describedby="gift-recipient-err"
                onBlur={() => setRecipientTouched(true)}
                onChange={(e) => setGift((p) => ({ ...p, recipient: e.target.value }))}
                placeholder="e.g. Clara"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-aurora/25 bg-glacier/80 px-3.5 text-sm text-snow"
              />
              {recipientInvalid && (
                <p id="gift-recipient-err" className="mt-1 text-xs text-rose-400">
                  Please add who this gift is for.
                </p>
              )}
            </div>

            <div>
              <label htmlFor="gift-sender" className="caps block text-[0.6rem] text-aurora">
                From (Your Name)
              </label>
              <input
                id="gift-sender"
                name="sender"
                type="text"
                value={gift.sender}
                onChange={(e) => setGift((p) => ({ ...p, sender: e.target.value }))}
                placeholder="e.g. Alex"
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-aurora/25 bg-glacier/80 px-3.5 text-sm text-snow"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="gift-heading" className="caps block text-[0.6rem] text-aurora">
                Gift Box Title
              </label>
              <input
                id="gift-heading"
                type="text"
                value={gift.heading}
                onChange={(e) => setGift((p) => ({ ...p, heading: e.target.value }))}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-aurora/25 bg-glacier/80 px-3.5 text-sm text-snow"
              />
            </div>
            <div>
              <label htmlFor="gift-seal" className="caps block text-[0.6rem] text-aurora">
                Gift Tag Stamp
              </label>
              <input
                id="gift-seal"
                type="text"
                maxLength={6}
                value={gift.sealText}
                onChange={(e) => setGift((p) => ({ ...p, sealText: e.target.value }))}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-aurora/25 bg-glacier/80 px-3.5 text-sm text-snow"
              />
            </div>
          </div>

          {/* Wrapping & Ribbon */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="caps text-[0.6rem] text-aurora">Wrapping Paper</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(WRAP_THEMES) as VirtualGift["wrapTheme"][]).map((w) => (
                  <button
                    key={w}
                    type="button"
                    aria-pressed={gift.wrapTheme === w}
                    onClick={() => setGift((p) => ({ ...p, wrapTheme: w }))}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs ${
                      gift.wrapTheme === w
                        ? "border-brass bg-brass/20 text-brass"
                        : "border-aurora/20 bg-glacier/70 text-frost/80"
                    }`}
                  >
                    {WRAP_THEMES[w].label}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <p className="caps text-[0.6rem] text-aurora">Ribbon</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(Object.keys(RIBBON_COLORS) as VirtualGift["ribbonColor"][]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={gift.ribbonColor === r}
                    onClick={() => setGift((p) => ({ ...p, ribbonColor: r }))}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs ${
                      gift.ribbonColor === r
                        ? "border-brass bg-brass/20 text-brass"
                        : "border-aurora/20 bg-glacier/70 text-frost/80"
                    }`}
                  >
                    <span
                      className="h-3 w-3 rounded-full border border-white/30"
                      style={{ backgroundColor: RIBBON_COLORS[r].hex }}
                    />
                    {RIBBON_COLORS[r].label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Pack Keepsakes */}
          <div>
            <p className="caps text-[0.6rem] text-aurora">Add Keepsakes Inside</p>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {ITEM_TYPES.map((t) => (
                <button
                  key={t.type}
                  type="button"
                  onClick={() => addItem(t)}
                  className="flex flex-col items-center gap-1 rounded-xl border border-aurora/25 bg-glacier/70 p-2 text-xs text-snow hover:border-brass"
                >
                  <t.Icon className="h-4 w-4 text-brass" />
                  <span>{t.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {gift.items.map((item, idx) => (
              <div key={item.id} className="rounded-xl border border-aurora/20 bg-glacier/60 p-3.5">
                <div className="flex items-center justify-between">
                  <span className="caps text-[0.58rem] text-brass">
                    #{idx + 1} · {item.type}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={`Remove ${item.title}`}
                    className="rounded p-1 text-cranberry hover:bg-cranberry/15"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  aria-label="Item title"
                  value={item.title}
                  onChange={(e) => updateItem(item.id, { title: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-aurora/20 bg-midnight/80 px-3 py-1.5 text-sm font-semibold text-snow"
                />
                <textarea
                  rows={2}
                  aria-label="Item message"
                  value={item.body}
                  onChange={(e) => updateItem(item.id, { body: e.target.value })}
                  className="mt-2 w-full rounded-lg border border-aurora/20 bg-midnight/80 px-3 py-1.5 text-sm text-frost/90"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={handleSaveDraft}
              className="caps inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-aurora/35 bg-midnight px-5 text-[0.62rem] text-snow hover:border-brass"
            >
              <BookmarkPlus className="h-4 w-4" />
              Save Draft
            </button>
            <FrostButton type="submit" variant="brass" icon={Send} className="flex-1">
              Seal &amp; Create Share Link
            </FrostButton>
          </div>
        </form>
      </main>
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
