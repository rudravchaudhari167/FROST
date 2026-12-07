import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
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
  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader back="/" backLabel="FROST Home" title="The Winter Post Office" />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-8">
        <section className="frost-glass relative overflow-hidden rounded-3xl p-8 sm:p-12">
          <SnowCanvas density={0.3} />
          <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <p className="caps text-[0.64rem] text-brass">The Winter Post Office</p>
              <h2 className="font-display mt-3 text-4xl font-medium leading-tight text-snow sm:text-5xl">
                Send a little Christmas joy, <span className="italic text-aurora">wrapped in a link</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-frost/80">
                Pack a virtual parcel with handwritten letters, winter bouquets, playable music box carols, plush companions, and cosy treat vouchers.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <FrostButton
                  variant="brass"
                  icon={Gift}
                  onClick={() => navigate("/gifts/new", { curtain: true, label: "wrapping a gift" })}
                >
                  Wrap a new gift
                </FrostButton>
                <FrostButton
                  variant="outline"
                  icon={Lightbulb}
                  onClick={() => navigate("/gifts/ideas", { curtain: true, label: "gift ideas" })}
                >
                  Browse ideas
                </FrostButton>
                <FrostButton
                  variant="ice"
                  onClick={() => navigate("/gifts/library", { curtain: true, label: "my gift shelf" })}
                >
                  My Gifts ({gifts.length})
                </FrostButton>
              </div>
            </div>
            <FrostElf message="Pack a letter, a song, and a polar bear, then seal it with frost!" />
          </div>
        </section>
      </main>
    </div>
  );
}
