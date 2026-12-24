import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Copy,
  Dices,
  Download,
  Eye,
  FlipHorizontal2,
  Home,
  Minus,
  Mountain,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  Save,
  Share2,
  Signpost,
  Trash2,
  Trees,
  Undo2,
  Users,
  X,
} from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { ChallengePanel } from "../../components/ChallengePanel";
import { FrostElf } from "../../components/FrostElf";
import {
  HORIZON_OPTIONS,
  HorizonThumbnail,
  SKY_OPTIONS,
  SkyThumbnail,
  SNOW_OPTIONS,
  TIME_OPTIONS,
  VILLAGE_FOLK_CATALOG,
  VILLAGE_HOUSES_CATALOG,
  VILLAGE_STREET_CATALOG,
  VILLAGE_TREES_CATALOG,
  VillageItemGlyph,
  VillageItemPreview,
  type VillageHorizon,
  type VillageSnow,
  type VillageSky,
  type VillageTab,
  type VillageTime,
} from "../../components/ModelVillageArt";
import { frostAudio } from "../../lib/audio";
import { svgElementToPngDataUrl, triggerDownload } from "../../lib/exportCanvas";
import { navigate } from "../../lib/router";
import {
  ALL_CHALLENGES,
  completeChallenges,
  getCreation,
  listCompletedChallenges,
  trySaveCreation,
  uid,
  unlockSticker,
} from "../../lib/storage";

interface VillagePlacedItem {
  id: string;
  type: string;
  x: number;
  y: number;
  scale: number;
  rotation?: number;
  flip?: boolean;
}

interface VillageOpts {
  sky: VillageSky;
  time: VillageTime;
  horizon: VillageHorizon;
  pond: boolean;
  path: boolean;
  snow: VillageSnow;
}

interface HistorySnapshot {
  opts: VillageOpts;
  items: VillagePlacedItem[];
}

const DEFAULT_OPTS: VillageOpts = {
  sky: "starry",
  time: "dusk",
  horizon: "mountains",
  pond: false,
  path: false,
  snow: "little",
};

const DEFAULT_ITEMS: VillagePlacedItem[] = [
  { id: "mv-start-1", type: "h-blue", x: 105, y: 446, scale: 1.55, rotation: 0, flip: false },
];

const TIPS = [
  "Place a bakery, toy shop and cocoa café to complete the high street challenge!",
  "Try switching Time of Day to Late night so all the windows and lampposts glow.",
  "Add 5 villagers and animals to make your snowy town feel alive!",
  "Click any house or tree on the scene to resize, turn, flip, or remove it.",
];

const ALL_CATALOG = [
  ...VILLAGE_HOUSES_CATALOG,
  ...VILLAGE_TREES_CATALOG,
  ...VILLAGE_FOLK_CATALOG,
  ...VILLAGE_STREET_CATALOG,
];

function buildStars() {
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: 64 }, () => ({
    x: rand() * 800,
    y: 12 + rand() * 215,
    r: 1 + rand() * 2.1,
    o: 0.45 + rand() * 0.55,
  }));
}

function buildFlakes(count: number) {
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  return Array.from({ length: count }, (_, idx) => ({
    id: idx,
    x: rand() * 800,
    y: rand() * 500,
    r: 1.3 + rand() * 2.6,
    o: 0.45 + rand() * 0.5,
    dur: 6 + rand() * 9,
    drift: (rand() - 0.5) * 44,
    begin: -rand() * 14,
  }));
}

const STATIC_STARS = buildStars();

export function ModelVillageStudio({ id }: { id?: string }) {
  const existing = id ? getCreation(id) : undefined;
  const initialData = (existing?.data || {}) as Record<string, unknown>;

  const [recordId] = useState(() => existing?.id || uid("village"));
  const [villageName, setVillageName] = useState(() => existing?.title || "");
  const [tab, setTab] = useState<VillageTab>("houses");

  const [opts, setOpts] = useState<VillageOpts>(() => ({
    sky: (initialData.sky as VillageSky) || DEFAULT_OPTS.sky,
    time: (initialData.time as VillageTime) || DEFAULT_OPTS.time,
    horizon: (initialData.horizon as VillageHorizon) || DEFAULT_OPTS.horizon,
    pond: typeof initialData.pond === "boolean" ? initialData.pond : DEFAULT_OPTS.pond,
    path: typeof initialData.path === "boolean" ? initialData.path : DEFAULT_OPTS.path,
    snow: (initialData.snow as VillageSnow) || DEFAULT_OPTS.snow,
  }));

  const [items, setItems] = useState<VillagePlacedItem[]>(() => {
    const saved = (initialData.__stickers || initialData.items) as VillagePlacedItem[] | undefined;
    if (Array.isArray(saved) && saved.length > 0) return saved;
    return DEFAULT_ITEMS;
  });

  const [past, setPast] = useState<HistorySnapshot[]>([]);
  const [future, setFuture] = useState<HistorySnapshot[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showOff, setShowOff] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);
  const [tipIndex, setTipIndex] = useState(0);
  const [elfCheer, setElfCheer] = useState(false);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    id: string;
    offsetX: number;
    offsetY: number;
    snapshotSaved: boolean;
  } | null>(null);

  const challenges = ALL_CHALLENGES.filter((c) => c.workshop === "Model Village");
  const flakes = useMemo(() => {
    const meta = SNOW_OPTIONS.find((s) => s.id === opts.snow);
    return buildFlakes(meta ? meta.count : 0);
  }, [opts.snow]);

  useEffect(() => {
    document.title = "Make a Mini Village · FROST";
  }, []);

  const notify = (text: string, isError = false) => {
    setToast({ text, isError });
    window.setTimeout(() => setToast(null), 3600);
  };

  const evaluateChallenges = (nextItems: VillagePlacedItem[]) => {
    const earned: string[] = [];
    if (["h-bakery", "h-toys", "h-cafe"].every((t) => nextItems.some((s) => s.type === t))) {
      earned.push("high-street");
    }
    if (nextItems.filter((s) => s.type.startsWith("p-")).length >= 5) {
      earned.push("folk");
    }
    if (nextItems.filter((s) => s.type === "x-lamp").length >= 3) {
      earned.push("lamps");
    }
    if (earned.length > 0) {
      const newly = completeChallenges(earned);
      setCompletedChallenges(listCompletedChallenges());
      if (newly.length > 0) {
        setElfCheer(true);
        window.setTimeout(() => setElfCheer(false), 1100);
        frostAudio.playTone("sparkle");
      }
    }
  };

  const pushHistory = (prevOpts: VillageOpts = opts, prevItems: VillagePlacedItem[] = items) => {
    setPast((p) => [...p.slice(-29), { opts: prevOpts, items: prevItems }]);
    setFuture([]);
  };

  const updateOpts = (patch: Partial<VillageOpts>) => {
    pushHistory();
    const next = { ...opts, ...patch };
    setOpts(next);
    frostAudio.playTone("pop");
  };

  const addItem = (type: string) => {
    const def = ALL_CATALOG.find((c) => c.id === type);
    const baseScale = def ? def.defaultScale : 1;
    const isBuilding = type.startsWith("h-");
    const newItem: VillagePlacedItem = {
      id: uid("mv"),
      type,
      x: 180 + Math.random() * 440,
      y: isBuilding ? 315 + Math.random() * 105 : 335 + Math.random() * 130,
      scale: Number((baseScale * (isBuilding ? 1.32 : 1.05)).toFixed(2)),
      rotation: 0,
      flip: false,
    };
    pushHistory();
    const next = [...items, newItem];
    setItems(next);
    setSelectedId(newItem.id);
    evaluateChallenges(next);
    frostAudio.playTone("pop");
  };

  const updateSelected = (patch: Partial<VillagePlacedItem>) => {
    if (!selectedId) return;
    pushHistory();
    const next = items.map((it) => (it.id === selectedId ? { ...it, ...patch } : it));
    setItems(next);
    evaluateChallenges(next);
  };

  const duplicateSelected = () => {
    const target = items.find((it) => it.id === selectedId);
    if (!target) return;
    pushHistory();
    const copy: VillagePlacedItem = {
      ...target,
      id: uid("mv"),
      x: Math.min(760, target.x + 36),
      y: Math.min(478, target.y + 12),
    };
    const next = [...items, copy];
    setItems(next);
    setSelectedId(copy.id);
    evaluateChallenges(next);
    frostAudio.playTone("pop");
  };

  const removeSelected = () => {
    if (!selectedId) return;
    pushHistory();
    const next = items.filter((it) => it.id !== selectedId);
    setItems(next);
    setSelectedId(null);
    evaluateChallenges(next);
    frostAudio.playTone("pop");
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setFuture((f) => [{ opts, items }, ...f.slice(0, 29)]);
    setPast((p) => p.slice(0, -1));
    setOpts(prev.opts);
    setItems(prev.items);
    setSelectedId(null);
    evaluateChallenges(prev.items);
    frostAudio.playTone("pop");
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setPast((p) => [...p.slice(-29), { opts, items }]);
    setFuture((f) => f.slice(1));
    setOpts(next.opts);
    setItems(next.items);
    setSelectedId(null);
    evaluateChallenges(next.items);
    frostAudio.playTone("pop");
  };

  const handleReset = () => {
    pushHistory();
    setOpts(DEFAULT_OPTS);
    setItems(DEFAULT_ITEMS);
    setSelectedId(null);
    frostAudio.playTone("pop");
  };

  const handleSurprise = () => {
    pushHistory();
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const pickOther = <T,>(arr: T[], current: T) => {
      const others = arr.filter((v) => v !== current);
      return others.length > 0 ? pick(others) : arr[0];
    };
    const shuffle = <T,>(arr: T[]) => {
      const copy = [...arr];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    const randBetween = (min: number, max: number) => min + Math.random() * (max - min);

    const skies: VillageSky[] = ["starry", "pink", "snowy", "aurora"];
    const times: VillageTime[] = ["day", "dusk", "night"];
    const horizons: VillageHorizon[] = ["mountains", "hills", "flat"];
    const snows: VillageSnow[] = ["none", "little", "snowy", "blizzard"];

    const nextOpts: VillageOpts = {
      sky: pickOther(skies, opts.sky),
      time: pick(times),
      horizon: pickOther(horizons, opts.horizon),
      pond: Math.random() > 0.4,
      path: Math.random() > 0.3,
      snow: pick(snows),
    };

    const nextItems: VillagePlacedItem[] = [];

    // 1. Random houses & shops arranged cleanly across the village street
    const houseCount = 3 + Math.floor(Math.random() * 3); // 3 to 5 buildings
    const chosenHouses = shuffle(VILLAGE_HOUSES_CATALOG).slice(0, houseCount);
    const slotWidth = 640 / houseCount;
    chosenHouses.forEach((house, idx) => {
      const baseX = 80 + slotWidth * idx + slotWidth * 0.5;
      const x = Math.max(78, Math.min(722, baseX + randBetween(-26, 26)));
      const y = randBetween(308, 368);
      const scale = Number((house.defaultScale * randBetween(1.18, 1.46)).toFixed(2));
      nextItems.push({
        id: uid("mv"),
        type: house.id,
        x,
        y,
        scale,
        rotation: 0,
        flip: Math.random() > 0.65,
      });
    });

    // 2. Random trees & bushes (avoid duplicate pond sticker when ground pond is enabled)
    const treePool = VILLAGE_TREES_CATALOG.filter((t) => !(nextOpts.pond && t.id === "t-pond"));
    const treeCount = 4 + Math.floor(Math.random() * 3); // 4 to 6 trees/nature items
    for (let i = 0; i < treeCount; i++) {
      const tree = pick(treePool);
      const isPond = tree.id === "t-pond";
      const isBush = tree.id === "t-bush";
      nextItems.push({
        id: uid("mv"),
        type: tree.id,
        x: isPond ? randBetween(420, 650) : randBetween(46, 754),
        y: isPond ? randBetween(405, 458) : isBush ? randBetween(385, 468) : randBetween(295, 392),
        scale: Number((tree.defaultScale * randBetween(0.85, 1.24)).toFixed(2)),
        rotation: 0,
        flip: Math.random() > 0.5,
      });
    }

    // 3. Random lampposts & street props (benches, fences, well, bunting, signpost)
    const lampCount = 2 + Math.floor(Math.random() * 3); // 2 to 4 glowing lampposts
    for (let i = 0; i < lampCount; i++) {
      nextItems.push({
        id: uid("mv"),
        type: "x-lamp",
        x: Math.max(58, Math.min(742, 95 + (610 / Math.max(1, lampCount - 1)) * i + randBetween(-48, 48))),
        y: randBetween(388, 444),
        scale: Number(randBetween(0.88, 1.12).toFixed(2)),
        rotation: 0,
        flip: false,
      });
    }
    const extraStreetPool = VILLAGE_STREET_CATALOG.filter((s) => s.id !== "x-lamp");
    const extraStreetCount = 2 + Math.floor(Math.random() * 2); // 2 to 3 street details
    shuffle(extraStreetPool)
      .slice(0, extraStreetCount)
      .forEach((prop) => {
        nextItems.push({
          id: uid("mv"),
          type: prop.id,
          x: randBetween(90, 710),
          y: prop.id === "x-bunting" ? randBetween(335, 378) : randBetween(386, 456),
          scale: Number((prop.defaultScale * randBetween(0.88, 1.12)).toFixed(2)),
          rotation: 0,
          flip: Math.random() > 0.5,
        });
      });

    // 4. Random villagers & animals (skater on pond when available!)
    const folkCount = 4 + Math.floor(Math.random() * 3); // 4 to 6 villagers/animals
    const chosenFolk = shuffle(VILLAGE_FOLK_CATALOG);
    for (let i = 0; i < folkCount; i++) {
      const folk = chosenFolk[i % chosenFolk.length];
      const onPond = nextOpts.pond && folk.id === "p-skater";
      nextItems.push({
        id: uid("mv"),
        type: folk.id,
        x: onPond ? randBetween(525, 665) : randBetween(70, 725),
        y: onPond ? randBetween(398, 426) : randBetween(415, 474),
        scale: Number((folk.defaultScale * randBetween(0.88, 1.12)).toFixed(2)),
        rotation: 0,
        flip: Math.random() > 0.5,
      });
    }

    setOpts(nextOpts);
    setItems(nextItems);
    setSelectedId(null);
    evaluateChallenges(nextItems);
    setElfCheer(true);
    window.setTimeout(() => setElfCheer(false), 1100);
    frostAudio.playTone("sparkle");
  };

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 400, y: 360 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * 800,
      y: ((clientY - rect.top) / rect.height) * 500,
    };
  };

  const onItemPointerDown = (e: React.PointerEvent, item: VillagePlacedItem) => {
    e.stopPropagation();
    const p = toSvgCoords(e.clientX, e.clientY);
    dragRef.current = {
      id: item.id,
      offsetX: p.x - item.x,
      offsetY: p.y - item.y,
      snapshotSaved: false,
    };
    setSelectedId(item.id);
    (e.currentTarget as Element).setPointerCapture(e.pointerId);
  };

  const onSvgPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    if (!drag.snapshotSaved) {
      pushHistory();
      drag.snapshotSaved = true;
    }
    const p = toSvgCoords(e.clientX, e.clientY);
    const nx = Math.max(24, Math.min(776, p.x - drag.offsetX));
    const ny = Math.max(120, Math.min(486, p.y - drag.offsetY));
    setItems((prev) => prev.map((it) => (it.id === drag.id ? { ...it, x: nx, y: ny } : it)));
  };

  const onSvgPointerUp = () => {
    dragRef.current = null;
  };

  const exportPng = async (scale = 2) => {
    if (!svgRef.current) return null;
    const prevSelected = selectedId;
    setSelectedId(null);
    await new Promise((r) => setTimeout(r, 40));
    try {
      const dataUrl = await svgElementToPngDataUrl(svgRef.current, 1200, 750, scale);
      return dataUrl;
    } finally {
      setSelectedId(prevSelected);
    }
  };

  const handleDownload = async () => {
    try {
      const png = await exportPng(2);
      if (!png) return;
      const slug = (villageName.trim() || "frost-mini-village").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      triggerDownload(png, `${slug}.png`);
      frostAudio.playTone("sparkle");
      notify("Downloaded high-resolution PNG!");
    } catch {
      notify("Could not export PNG — please try again.", true);
    }
  };

  const handleShare = async () => {
    try {
      const png = await exportPng(2);
      if (!png) return;
      const slug = (villageName.trim() || "frost-mini-village").toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const res = await fetch(png);
      const blob = await res.blob();
      const file = new File([blob], `${slug}.png`, { type: "image/png" });
      if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
        await navigator.share({
          title: villageName.trim() || "FROST Mini Village",
          text: "Look at the winter village I built at FROST!",
          files: [file],
        });
        return;
      }
      if (typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        frostAudio.playTone("sparkle");
        notify("Village image copied to clipboard!");
        return;
      }
      triggerDownload(png, `${slug}.png`);
      notify("Image downloaded — ready to share!");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      notify("Could not share image right now.", true);
    }
  };

  const handleSave = async () => {
    try {
      let thumb: string | undefined;
      const png = await exportPng(1);
      if (png) {
        const img = new Image();
        thumb = await new Promise<string | undefined>((resolve) => {
          img.onload = () => {
            const c = document.createElement("canvas");
            const w = 480;
            const h = Math.round((img.height / img.width) * w);
            c.width = w;
            c.height = h;
            c.getContext("2d")!.drawImage(img, 0, 0, w, h);
            resolve(c.toDataURL("image/jpeg", 0.72));
          };
          img.onerror = () => resolve(undefined);
          img.src = png;
        });
      }

      const { persisted } = trySaveCreation({
        id: recordId,
        kind: "village",
        title: villageName.trim() || "Little Frostbury",
        data: { ...opts, __stickers: items },
        thumbnail: thumb,
      });

      if (persisted) {
        const badge = unlockSticker("made:village");
        evaluateChallenges(items);
        setElfCheer(true);
        window.setTimeout(() => setElfCheer(false), 1100);
        frostAudio.playTone("sparkle");
        notify(badge ? "Saved & unlocked Model Village badge!" : "Saved to My Creations!");
      } else {
        notify("Storage full — delete old creations in My Creations.", true);
      }
    } catch {
      notify("Could not save village — please try again.", true);
    }
  };

  const selectedItem = items.find((it) => it.id === selectedId);
  const glowLights = opts.time !== "day";
  const snowGroundColor = opts.time === "night" ? "#b7c9dc" : opts.time === "dusk" ? "#cad4e1" : "#eef4f9";
  const mountainColor = opts.time === "night" ? "#26374f" : opts.time === "dusk" ? "#455a74" : "#6c89a6";
  const hillColor = opts.time === "night" ? "#334861" : opts.time === "dusk" ? "#6c7f96" : "#a3bdd3";

  const tabs: { id: VillageTab; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "houses", label: "Houses", Icon: Home },
    { id: "trees", label: "Trees", Icon: Trees },
    { id: "villagers", label: "Villagers", Icon: Users },
    { id: "street", label: "Street", Icon: Signpost },
    { id: "land", label: "Land", Icon: Mountain },
  ];

  const sortedItems = [...items].sort((a, b) => a.y - b.y);

  return (
    <div className="frost-stripes-fjord frost-grain min-h-[100dvh] text-snow">
      <StudioHeader back="/playground" backLabel="The village" title="Make a Mini Village" />

      <main className="mx-auto max-w-[1380px] px-4 pb-16 pt-5 lg:px-8">
        {/* Top Toolbar + Compact Elf Helper */}
        <div className="relative mb-5 flex flex-col items-center">
          <p className="caps text-[0.58rem] tracking-[0.26em] text-aurora/85">The Model Village</p>

          <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {[
              { label: "Undo", Icon: Undo2, onClick: handleUndo, disabled: past.length === 0 },
              { label: "Redo", Icon: Redo2, onClick: handleRedo, disabled: future.length === 0 },
              { label: "Reset", Icon: RotateCcw, onClick: handleReset, disabled: false },
              { label: "Surprise", Icon: Dices, onClick: handleSurprise, disabled: false },
              { label: showOff ? "Edit" : "Show off", Icon: Eye, onClick: () => setShowOff((v) => !v), disabled: false },
              { label: "Download", Icon: Download, onClick: () => void handleDownload(), disabled: false },
              { label: "Share", Icon: Share2, onClick: () => void handleShare(), disabled: false },
            ].map(({ label, Icon, onClick, disabled }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                disabled={disabled}
                className="group flex flex-col items-center gap-1 disabled:opacity-35"
              >
                <span className="grid h-10 w-10 place-items-center rounded-full border border-aurora/35 bg-midnight/85 text-snow transition-transform group-hover:-translate-y-0.5 group-hover:border-brass group-hover:text-brass">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="caps text-[0.46rem] text-frost/80">{label}</span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => void handleSave()}
              className="group flex flex-col items-center gap-1"
            >
              <span className="grid h-10 w-10 place-items-center rounded-full bg-snow text-glacier shadow-lg transition-transform group-hover:-translate-y-0.5 group-hover:bg-brass">
                <Save className="h-4 w-4" />
              </span>
              <span className="caps text-[0.46rem] font-semibold text-snow">Save</span>
            </button>
          </div>

          {toast && (
            <div
              role="status"
              className={`mt-3 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium ${
                toast.isError
                  ? "border-rose-400/50 bg-rose-900/40 text-rose-200"
                  : "border-brass/50 bg-brass/20 text-brass"
              }`}
            >
              <Check className="h-3.5 w-3.5" />
              {toast.text}
              {!toast.isError && toast.text.includes("Saved") && (
                <button
                  type="button"
                  onClick={() => navigate("/playground/creations", { curtain: true, label: "my creations" })}
                  className="ml-1 underline underline-offset-2 hover:text-snow"
                >
                  View
                </button>
              )}
            </div>
          )}

          {/* Pip visible right in the upper header area on larger screens */}
          <div className="mt-3 flex items-center justify-center lg:absolute lg:left-0 lg:top-0 lg:mt-0">
            <FrostElf
              size={62}
              cheer={elfCheer}
              message={TIPS[tipIndex]}
              bubbleSide="right"
              onClick={() => {
                setTipIndex((i) => (i + 1) % TIPS.length);
                frostAudio.playTone("pop");
              }}
            />
          </div>
        </div>

        {/* Main Studio Grid */}
        <div
          className={`grid gap-6 ${
            showOff ? "mx-auto max-w-5xl grid-cols-1" : "lg:grid-cols-[1.45fr_0.65fr] lg:items-start"
          }`}
        >
          {/* Left Stage Canvas */}
          <section className="flex flex-col gap-3">
            <div className="overflow-hidden rounded-xl border-[6px] border-snow/90 bg-midnight shadow-[0_24px_56px_rgba(0,0,0,0.5)]">
              <svg
                ref={svgRef}
                viewBox="0 0 800 500"
                className="block h-auto w-full touch-none select-none"
                onPointerMove={onSvgPointerMove}
                onPointerUp={onSvgPointerUp}
                onPointerLeave={onSvgPointerUp}
                onClick={() => setSelectedId(null)}
                aria-label="Interactive mini winter village scene"
              >
                <defs>
                  <linearGradient id="mvSkyPink" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#3c2848" />
                    <stop offset="100%" stopColor="#a66f7f" />
                  </linearGradient>
                  <linearGradient id="mvSkySnowy" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#8abfe2" />
                    <stop offset="100%" stopColor="#deedf8" />
                  </linearGradient>
                  <linearGradient id="mvSkyAurora" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="0%" stopColor="#071a22" />
                    <stop offset="100%" stopColor="#123d42" />
                  </linearGradient>
                </defs>

                {/* SKY */}
                <rect
                  width="800"
                  height="500"
                  fill={
                    opts.sky === "pink"
                      ? "url(#mvSkyPink)"
                      : opts.sky === "snowy"
                      ? "url(#mvSkySnowy)"
                      : opts.sky === "aurora"
                      ? "url(#mvSkyAurora)"
                      : "#111f38"
                  }
                />

                {/* AURORA RIBBONS */}
                {opts.sky === "aurora" && (
                  <g>
                    <path d="M0 118 Q220 42 440 132 T800 92 V235 Q560 280 320 185 T0 230 Z" fill="#2dd4bf" opacity="0.28" />
                    <path d="M0 160 Q260 95 500 180 T800 140 V255 Q540 215 280 265 T0 220 Z" fill="#38bdf8" opacity="0.2" />
                  </g>
                )}

                {/* STARS & MOON */}
                {(opts.sky === "starry" || opts.sky === "pink" || opts.sky === "aurora") && (
                  <g>
                    {STATIC_STARS.map((s, i) => (
                      <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fffdf6" opacity={opts.sky === "pink" ? s.o * 0.65 : s.o} />
                    ))}
                    {opts.sky === "starry" && <circle cx="678" cy="76" r="32" fill="#e5dcc7" opacity="0.95" />}
                  </g>
                )}

                {/* HORIZON */}
                {opts.horizon === "mountains" && (
                  <g>
                    <path d="M0 285 L125 148 L242 268 L368 118 L496 258 L612 135 L742 262 L800 222 V500 H0 Z" fill={mountainColor} />
                    {/* Snow caps */}
                    <polygon points="125,148 96,184 114,176 128,186 144,174 156,182" fill="#e8eff5" />
                    <polygon points="368,118 332,160 356,150 374,162 392,148 408,158" fill="#e8eff5" />
                    <polygon points="612,135 582,170 600,162 616,172 632,160 644,168" fill="#e8eff5" />
                  </g>
                )}

                {opts.horizon === "hills" && (
                  <g>
                    <path d="M0 265 Q180 198 380 258 T800 240 V500 H0 Z" fill={hillColor} opacity="0.7" />
                    <path d="M0 282 Q240 232 520 278 T800 260 V500 H0 Z" fill={hillColor} />
                  </g>
                )}

                {/* SNOWY GROUND */}
                <path d="M0 272 Q220 254 440 268 T800 262 V500 H0 Z" fill={snowGroundColor} />

                {/* OPTIONAL WINDING PATH */}
                {opts.path && (
                  <path
                    d="M-20 452 Q180 398 340 420 T720 330 L820 315 L820 352 Q610 385 410 448 T-20 495 Z"
                    fill="#dfd1bc"
                    opacity="0.92"
                  />
                )}

                {/* OPTIONAL FROZEN POND */}
                {opts.pond && (
                  <g>
                    <ellipse cx="595" cy="408" rx="118" ry="38" fill="#f0f7fc" opacity="0.88" />
                    <ellipse cx="595" cy="408" rx="108" ry="32" fill="#a8d5ee" />
                    <path d="M532 400 H575 M612 418 H662 M568 412 H600" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.65" />
                  </g>
                )}

                {/* TIME OF DAY TINT */}
                {opts.time === "night" && (
                  <rect width="800" height="500" fill="#071124" opacity="0.28" className="pointer-events-none" />
                )}
                {opts.time === "dusk" && (
                  <rect width="800" height="500" fill="#3a2748" opacity="0.08" className="pointer-events-none" />
                )}

                {/* PLACED VILLAGE ITEMS (depth-sorted by baseline y) */}
                {sortedItems.map((item) => {
                  const isSel = item.id === selectedId && !showOff;
                  const rot = item.rotation || 0;
                  const sx = item.flip ? -item.scale : item.scale;
                  return (
                    <g
                      key={item.id}
                      transform={`translate(${item.x} ${item.y}) rotate(${rot}) scale(${sx} ${item.scale})`}
                      onPointerDown={(e) => onItemPointerDown(e, item)}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedId(item.id);
                      }}
                      className="cursor-grab active:cursor-grabbing"
                    >
                      {isSel && (
                        <ellipse
                          cx="0"
                          cy="36"
                          rx="38"
                          ry="10"
                          fill="rgba(232,184,109,0.22)"
                          stroke="#e8b86d"
                          strokeWidth="2.2"
                          strokeDasharray="5 4"
                        />
                      )}
                      <g transform="translate(0 -36)">
                        <VillageItemGlyph type={item.type} glowLights={glowLights} />
                      </g>
                    </g>
                  );
                })}

                {/* Optional village name caption in show-off mode / exported PNG */}
                {villageName.trim() && (
                  <text
                    x="400"
                    y="482"
                    textAnchor="middle"
                    fill={opts.time === "day" ? "#0a1d36" : "#0a1d36"}
                    fontSize="24"
                    fontStyle="italic"
                    opacity="0.72"
                    fontFamily="Cormorant Garamond, Georgia, serif"
                    className="pointer-events-none"
                  >
                    {villageName.trim()}
                  </text>
                )}

                {/* ANIMATED SNOWFALL */}
                {flakes.length > 0 && (
                  <g className="pointer-events-none">
                    {flakes.map((f) => (
                      <circle key={f.id} cx={f.x} cy={f.y} r={f.r} fill="#ffffff" opacity={f.o}>
                        <animateTransform
                          attributeName="transform"
                          type="translate"
                          values={`0 -20; ${f.drift} 520`}
                          dur={`${f.dur}s`}
                          begin={`${f.begin}s`}
                          repeatCount="indefinite"
                        />
                      </circle>
                    ))}
                  </g>
                )}
              </svg>
            </div>

            {/* Selected Item Quick-Edit Bar */}
            {selectedItem && !showOff && (
              <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-aurora/30 bg-midnight/90 px-4 py-2.5 shadow-xl">
                <span className="caps mr-2 text-[0.52rem] text-brass">
                  {ALL_CATALOG.find((c) => c.id === selectedItem.type)?.label || "Selected"}
                </span>
                <button
                  type="button"
                  onClick={() => updateSelected({ scale: Math.min(2.6, Number((selectedItem.scale + 0.14).toFixed(2))) })}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2.5 py-1.5 text-xs hover:border-brass"
                  title="Bigger"
                >
                  <Plus className="h-3.5 w-3.5" /> Bigger
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ scale: Math.max(0.45, Number((selectedItem.scale - 0.14).toFixed(2))) })}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2.5 py-1.5 text-xs hover:border-brass"
                  title="Smaller"
                >
                  <Minus className="h-3.5 w-3.5" /> Smaller
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ rotation: (selectedItem.rotation || 0) - 10 })}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2.5 py-1.5 text-xs hover:border-brass"
                  title="Turn left"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ rotation: (selectedItem.rotation || 0) + 10 })}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2.5 py-1.5 text-xs hover:border-brass"
                  title="Turn right"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => updateSelected({ flip: !selectedItem.flip })}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2.5 py-1.5 text-xs hover:border-brass"
                  title="Flip"
                >
                  <FlipHorizontal2 className="h-3.5 w-3.5" /> Flip
                </button>
                <button
                  type="button"
                  onClick={duplicateSelected}
                  className="inline-flex items-center gap-1 rounded border border-aurora/30 bg-glacier px-2.5 py-1.5 text-xs hover:border-brass"
                  title="Duplicate"
                >
                  <Copy className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={removeSelected}
                  className="inline-flex items-center gap-1 rounded border border-rose-400/50 bg-rose-950/60 px-2.5 py-1.5 text-xs text-rose-200 hover:bg-rose-900"
                  title="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="ml-1 inline-flex items-center gap-1 rounded bg-snow px-2.5 py-1.5 text-xs font-semibold text-glacier"
                >
                  <X className="h-3.5 w-3.5" /> Done
                </button>
              </div>
            )}
          </section>

          {/* Right Frosted-Ice Customizer Panel */}
          {!showOff && (
            <div className="flex flex-col gap-5">
              <section className="rounded-xl bg-[#eef4fa] p-4 text-[#0a1d36] shadow-2xl sm:p-5">
                <label className="block">
                  <span className="caps text-[0.54rem] font-semibold tracking-[0.18em] text-[#0369a1]">
                    Name your village
                  </span>
                  <input
                    type="text"
                    value={villageName}
                    onChange={(e) => setVillageName(e.target.value)}
                    placeholder="Little Frostbury, Holly Hollow..."
                    className="font-display mt-2 w-full rounded border border-[#0c4a6e]/20 bg-white px-3.5 py-2.5 text-lg text-[#0a1d36] placeholder:text-[#64748b]/70 focus:border-[#0369a1] focus:outline-none"
                  />
                </label>

                {/* 5 Icon Tabs */}
                <div className="mt-4 grid grid-cols-5 gap-1.5 border-b border-[#0c4a6e]/15 pb-3">
                  {tabs.map(({ id: tid, label, Icon }) => (
                    <button
                      key={tid}
                      type="button"
                      onClick={() => setTab(tid)}
                      className={`flex flex-col items-center gap-1 rounded-lg px-1 py-2.5 text-center transition-all ${
                        tab === tid
                          ? "bg-[#0369a1] text-white shadow"
                          : "text-[#0a1d36]/75 hover:bg-white"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="caps text-[0.44rem] leading-none">{label}</span>
                    </button>
                  ))}
                </div>

                {/* Tab Content */}
                <div className="mt-4">
                  {tab === "houses" && (
                    <>
                      <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Houses &amp; Shops</p>
                      <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {VILLAGE_HOUSES_CATALOG.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addItem(item.id)}
                            className="flex flex-col items-center gap-1 rounded-lg border border-transparent p-1.5 text-center transition-all hover:border-[#0369a1]/40 hover:bg-white"
                          >
                            <VillageItemPreview type={item.id} />
                            <span className="font-display text-[0.72rem] leading-tight text-[#1e293b]">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="font-display mt-3 text-xs italic text-[#475569]">
                        Tap to add, then drag it into place. Tap it again for bigger, smaller, turn, flip and remove.
                      </p>
                    </>
                  )}

                  {tab === "trees" && (
                    <>
                      <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Trees &amp; Nature</p>
                      <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {VILLAGE_TREES_CATALOG.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addItem(item.id)}
                            className="flex flex-col items-center gap-1 rounded-lg border border-transparent p-1.5 text-center transition-all hover:border-[#0369a1]/40 hover:bg-white"
                          >
                            <VillageItemPreview type={item.id} />
                            <span className="font-display text-[0.72rem] leading-tight text-[#1e293b]">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="font-display mt-3 text-xs italic text-[#475569]">
                        Tap to add, then drag it into place. Tap it again for bigger, smaller, turn, flip and remove.
                      </p>
                    </>
                  )}

                  {tab === "villagers" && (
                    <>
                      <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Villagers &amp; Animals</p>
                      <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {VILLAGE_FOLK_CATALOG.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addItem(item.id)}
                            className="flex flex-col items-center gap-1 rounded-lg border border-transparent p-1.5 text-center transition-all hover:border-[#0369a1]/40 hover:bg-white"
                          >
                            <VillageItemPreview type={item.id} />
                            <span className="font-display text-[0.72rem] leading-tight text-[#1e293b]">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="font-display mt-3 text-xs italic text-[#475569]">
                        Tap to add, then drag it into place. Tap it again for bigger, smaller, turn, flip and remove.
                      </p>
                    </>
                  )}

                  {tab === "street" && (
                    <>
                      <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Lampposts, Benches &amp; More</p>
                      <div className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-4">
                        {VILLAGE_STREET_CATALOG.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => addItem(item.id)}
                            className="flex flex-col items-center gap-1 rounded-lg border border-transparent p-1.5 text-center transition-all hover:border-[#0369a1]/40 hover:bg-white"
                          >
                            <VillageItemPreview type={item.id} />
                            <span className="font-display text-[0.72rem] leading-tight text-[#1e293b]">
                              {item.label}
                            </span>
                          </button>
                        ))}
                      </div>
                      <p className="font-display mt-3 text-xs italic text-[#475569]">
                        Tap to add, then drag it into place. Tap it again for bigger, smaller, turn, flip and remove.
                      </p>
                    </>
                  )}

                  {tab === "land" && (
                    <div className="space-y-4">
                      {/* SKY */}
                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Sky</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {SKY_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ sky: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1 text-center transition-all ${
                                opts.sky === opt.id
                                  ? "border-[#0369a1] bg-[#d7eaf9]"
                                  : "border-transparent hover:bg-white"
                              }`}
                            >
                              <SkyThumbnail sky={opt.id} />
                              <span className="font-display text-[0.68rem] leading-tight text-[#0a1d36]">
                                {opt.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* TIME OF DAY */}
                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Time of day</p>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {TIME_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ time: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 text-center transition-all ${
                                opts.time === opt.id
                                  ? "border-[#0369a1] bg-[#d7eaf9]"
                                  : "border-transparent hover:bg-white"
                              }`}
                            >
                              <span className="block h-8 w-full rounded" style={{ backgroundColor: opt.swatch }} />
                              <span className="font-display text-[0.68rem] leading-tight text-[#0a1d36]">
                                {opt.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* FAR AWAY */}
                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Far away</p>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {HORIZON_OPTIONS.map((opt) => (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => updateOpts({ horizon: opt.id })}
                              className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 text-center transition-all ${
                                opts.horizon === opt.id
                                  ? "border-[#0369a1] bg-[#d7eaf9]"
                                  : "border-transparent hover:bg-white"
                              }`}
                            >
                              <HorizonThumbnail horizon={opt.id} />
                              <span className="font-display text-[0.68rem] leading-tight text-[#0a1d36]">
                                {opt.label}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* FROZEN POND & WINDING PATH */}
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Frozen pond</p>
                          <div className="mt-2 grid grid-cols-2 gap-1.5">
                            {[
                              { val: true, label: "Yes" },
                              { val: false, label: "No" },
                            ].map((opt) => (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => updateOpts({ pond: opt.val })}
                                className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                  opts.pond === opt.val
                                    ? "border-[#0369a1] bg-[#d7eaf9]"
                                    : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
                                }`}
                              >
                                <svg viewBox="0 0 80 34" className="h-6 w-full" aria-hidden="true">
                                  <rect width="80" height="34" rx="4" fill="#eef4f9" />
                                  {opt.val && <ellipse cx="40" cy="17" rx="28" ry="10" fill="#a8d5ee" />}
                                </svg>
                                <span className="font-display text-[0.68rem] text-[#0a1d36]">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Winding path</p>
                          <div className="mt-2 grid grid-cols-2 gap-1.5">
                            {[
                              { val: true, label: "Yes" },
                              { val: false, label: "No" },
                            ].map((opt) => (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => updateOpts({ path: opt.val })}
                                className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                  opts.path === opt.val
                                    ? "border-[#0369a1] bg-[#d7eaf9]"
                                    : "border-[#0c4a6e]/15 bg-white/80 hover:bg-white"
                                }`}
                              >
                                <svg viewBox="0 0 80 34" className="h-6 w-full" aria-hidden="true">
                                  <rect width="80" height="34" rx="4" fill="#eef4f9" />
                                  {opt.val && (
                                    <path d="M2 30 Q26 12 78 8" fill="none" stroke="#d9c9b2" strokeWidth="6" strokeLinecap="round" />
                                  )}
                                </svg>
                                <span className="font-display text-[0.68rem] text-[#0a1d36]">{opt.label}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* SNOWFALL */}
                      <div>
                        <p className="caps text-[0.54rem] tracking-[0.16em] text-[#0369a1]">Snowfall</p>
                        <div className="mt-2 grid grid-cols-4 gap-2">
                          {SNOW_OPTIONS.map((opt) => {
                            const dots = opt.id === "none" ? 0 : opt.id === "little" ? 5 : opt.id === "snowy" ? 11 : 18;
                            return (
                              <button
                                key={opt.id}
                                type="button"
                                onClick={() => updateOpts({ snow: opt.id })}
                                className={`flex flex-col items-center gap-1 rounded-lg border-2 p-1.5 transition-all ${
                                  opts.snow === opt.id
                                    ? "border-[#0369a1] bg-[#d7eaf9]"
                                    : "border-transparent hover:bg-white"
                                }`}
                              >
                                <svg viewBox="0 0 60 36" className="h-8 w-full rounded bg-[#1e3556]" aria-hidden="true">
                                  {Array.from({ length: dots }, (_, i) => (
                                    <circle
                                      key={i}
                                      cx={(i * 19 + 8) % 52 + 4}
                                      cy={(i * 13 + 7) % 26 + 5}
                                      r={i % 3 === 0 ? 2 : 1.3}
                                      fill="#ffffff"
                                    />
                                  ))}
                                </svg>
                                <span className="font-display text-[0.68rem] leading-tight text-[#0a1d36]">
                                  {opt.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              <ChallengePanel challenges={challenges} completedIds={completedChallenges} />
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
