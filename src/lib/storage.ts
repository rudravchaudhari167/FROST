export type CreationKind =
  | "snowman"
  | "tree"
  | "gingerbread"
  | "village"
  | "colouring"
  | "photobooth";

export interface SavedCreation {
  id: string;
  kind: CreationKind;
  title: string;
  data: Record<string, unknown>;
  thumbnail?: string;
  createdAt: string;
  updatedAt: string;
}

export interface GlobeItem {
  id: string;
  kind: string;
  x: number;
  y: number;
  scale: number;
  flip?: boolean;
}

export interface SnowGlobeConfig {
  id: string;
  title: string;
  plaque: string;
  shape: "round" | "oval" | "heart" | "vintage";
  base: "walnut" | "velvet" | "marble" | "brass" | "ice";
  sky: "midnight" | "aurora" | "sunset" | "daytime" | "rose";
  particle: "snow" | "glitter" | "gold" | "stars" | "confetti";
  weather: "gentle" | "blizzard" | "starfall" | "mist" | "fireflies";
  lighting: "warm" | "cool" | "golden" | "aurora";
  terrain: "hills" | "mountains" | "forest" | "lake" | "flat";
  tune: "jingle" | "silent" | "wish" | "frost";
  items: GlobeItem[];
  createdAt: string;
  updatedAt: string;
}

export type GiftItemType =
  | "letter"
  | "flowers"
  | "music"
  | "teddy"
  | "coupon"
  | "mystery";

export interface GiftItem {
  id: string;
  type: GiftItemType;
  title: string;
  body: string;
  variant?: string;
  mediaUrl?: string;
}

export interface VirtualGift {
  id: string;
  recipient: string;
  sender: string;
  heading: string;
  wrapTheme: "midnight" | "cranberry" | "pine" | "champagne" | "nordic";
  ribbonColor: "gold" | "snow" | "cranberry" | "ice";
  sealText: string;
  items: GiftItem[];
  status: "draft" | "sent";
  reactions?: string[];
  createdAt: string;
  updatedAt: string;
}

const KEYS = {
  creations: "frost:creations:v1",
  stickers: "frost:stickers:v1",
  globes: "frost:globes:v1",
  gifts: "frost:gifts:v1",
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function uid(prefix = "fr"): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

// Creations
export function listCreations(): SavedCreation[] {
  return readJson<SavedCreation[]>(KEYS.creations, []);
}

export function getCreation(id: string): SavedCreation | undefined {
  return listCreations().find((c) => c.id === id);
}

export function saveCreation(creation: Omit<SavedCreation, "createdAt" | "updatedAt"> & { createdAt?: string }): SavedCreation {
  const all = listCreations();
  const now = new Date().toISOString();
  const existingIdx = all.findIndex((c) => c.id === creation.id);
  const record: SavedCreation = {
    ...creation,
    createdAt: creation.createdAt || (existingIdx >= 0 ? all[existingIdx].createdAt : now),
    updatedAt: now,
  };
  if (existingIdx >= 0) {
    all[existingIdx] = record;
  } else {
    all.unshift(record);
  }
  writeJson(KEYS.creations, all);
  return record;
}

export function deleteCreation(id: string) {
  writeJson(
    KEYS.creations,
    listCreations().filter((c) => c.id !== id)
  );
}

// Stickers
export interface StickerDef {
  id: string;
  title: string;
  description: string;
  place: string;
  icon: string;
}

export const ALL_STICKERS: StickerDef[] = [
  { id: "first-snowman", title: "Snow Sculptor", description: "Built and saved your first snowman in Snowy Park.", place: "Snowy Park", icon: "⛄" },
  { id: "tree-trimmer", title: "Starlight Trimmer", description: "Decorated a Christmas tree in Christmas Square.", place: "Christmas Square", icon: "🎄" },
  { id: "sugar-architect", title: "Sugar Architect", description: "Iced a gingerbread chalet in the Bakery.", place: "Gingerbread Bakery", icon: "🏠" },
  { id: "village-mayor", title: "Winter Mayor", description: "Designed a miniature winter village.", place: "The Model Village", icon: "🏘️" },
  { id: "frost-painter", title: "Frost Artist", description: "Finished a festive artwork in the Art Studio.", place: "Art Studio", icon: "🎨" },
  { id: "santa-pose", title: "Reindeer Snapshot", description: "Tried on festive props in Santa's Photo Booth.", place: "Santa's Photo Booth", icon: "📸" },
  { id: "glass-maker", title: "Crystal Artisan", description: "Crafted a 3D snow globe in the Glass Atelier.", place: "Glass Atelier", icon: "🔮" },
  { id: "post-courier", title: "Winter Courier", description: "Wrapped and sealed a virtual gift box.", place: "Winter Post Office", icon: "🎁" },
];

export function listUnlockedStickers(): string[] {
  return readJson<string[]>(KEYS.stickers, []);
}

export function unlockSticker(id: string): boolean {
  const current = listUnlockedStickers();
  if (current.includes(id)) return false;
  writeJson(KEYS.stickers, [...current, id]);
  return true;
}

// Snow Globes
export function listGlobes(): SnowGlobeConfig[] {
  return readJson<SnowGlobeConfig[]>(KEYS.globes, []);
}

export function getGlobe(id: string): SnowGlobeConfig | undefined {
  return listGlobes().find((g) => g.id === id);
}

export function saveGlobe(globe: Omit<SnowGlobeConfig, "createdAt" | "updatedAt"> & { createdAt?: string }): SnowGlobeConfig {
  const all = listGlobes();
  const now = new Date().toISOString();
  const idx = all.findIndex((g) => g.id === globe.id);
  const record: SnowGlobeConfig = {
    ...globe,
    createdAt: globe.createdAt || (idx >= 0 ? all[idx].createdAt : now),
    updatedAt: now,
  };
  if (idx >= 0) all[idx] = record;
  else all.unshift(record);
  writeJson(KEYS.globes, all);
  unlockSticker("glass-maker");
  return record;
}

export function deleteGlobe(id: string) {
  writeJson(
    KEYS.globes,
    listGlobes().filter((g) => g.id !== id)
  );
}

// Virtual Gifts (preserves /api/gifts contract when backend exists, with full local + URL payload fallback)
export function listGifts(): VirtualGift[] {
  return readJson<VirtualGift[]>(KEYS.gifts, []);
}

export function getLocalGift(id: string): VirtualGift | undefined {
  return listGifts().find((g) => g.id === id);
}

export function saveLocalGift(gift: VirtualGift) {
  const all = listGifts();
  const idx = all.findIndex((g) => g.id === gift.id);
  if (idx >= 0) all[idx] = gift;
  else all.unshift(gift);
  writeJson(KEYS.gifts, all);
  if (gift.status === "sent") unlockSticker("post-courier");
}

export function deleteLocalGift(id: string) {
  writeJson(
    KEYS.gifts,
    listGifts().filter((g) => g.id !== id)
  );
}

export function encodePayload<T>(data: T): string {
  const json = JSON.stringify(data);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodePayload<T>(encoded: string): T | null {
  try {
    const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

export async function publishOrSaveGift(gift: VirtualGift): Promise<{ gift: VirtualGift; shareUrl: string }> {
  saveLocalGift(gift);
  try {
    const res = await fetch("/api/gifts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ gift, status: gift.status }),
    });
    if (res.ok) {
      const json = (await res.json()) as { id?: string };
      if (json?.id) {
        const updated = { ...gift, id: json.id };
        saveLocalGift(updated);
        return {
          gift: updated,
          shareUrl: `${window.location.origin}/g/${encodeURIComponent(updated.id)}`,
        };
      }
    }
  } catch {
    // Static / offline deployment fallback uses self-contained share URL
  }
  const encoded = encodePayload(gift);
  return {
    gift,
    shareUrl: `${window.location.origin}/g/${encodeURIComponent(gift.id)}?d=${encoded}`,
  };
}

export async function fetchSharedGift(id: string, queryPayload?: string | null): Promise<VirtualGift | null> {
  if (queryPayload) {
    const decoded = decodePayload<VirtualGift>(queryPayload);
    if (decoded) return decoded;
  }
  const local = getLocalGift(id);
  if (local) return local;
  try {
    const res = await fetch(`/api/gifts/${encodeURIComponent(id)}`, { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { gift?: VirtualGift } | VirtualGift;
      if ("gift" in data && data.gift) return data.gift;
      if ("id" in data) return data as VirtualGift;
    }
  } catch {
    // ignore
  }
  return null;
}
