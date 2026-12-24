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
  rotation?: number;
  flip?: boolean;
}

export interface SnowGlobeConfig {
  id: string;
  title: string;
  plaque: string;
  initials?: string;
  engravedMessage?: string;
  quote?: string;
  rememberDate?: string;
  framedPhotoUrl?: string;
  shape: "round" | "oval" | "heart" | "vintage";
  base: "walnut" | "velvet" | "marble" | "brass" | "ice";
  sky: "midnight" | "aurora" | "sunset" | "daytime" | "rose";
  particle: "snow" | "glitter" | "gold" | "stars" | "confetti";
  weather: "gentle" | "blizzard" | "golden" | "starfall" | "aurora" | "mist" | "fireflies";
  lighting: "warm" | "cool" | "golden" | "aurora";
  snowfallAmount?: number;
  particleSpeed?: number;
  brightness?: number;
  alignmentGuides?: boolean;
  showNames?: boolean;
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

export interface GiftWrapConfig {
  paper:
    | "trees"
    | "gingerbread"
    | "pinkstars"
    | "hollybow"
    | "golddiamond"
    | "candystripe"
    | "pineflakes"
    | "doodle"
    | "plaid"
    | "starrynight"
    | "teal"
    | "berry";
  shape: "square" | "hatbox" | "heart" | "star" | "flat" | "stocking" | "tall";
  trimmings: (
    | "bow"
    | "ribbon"
    | "candycane"
    | "bells"
    | "holly"
    | "snowflake"
    | "seal"
    | "tag"
  )[];
  tagWords: string;
}

export interface VirtualGift {
  id: string;
  recipient: string;
  sender: string;
  heading: string;
  wrapTheme: "midnight" | "cranberry" | "pine" | "champagne" | "nordic";
  ribbonColor: "gold" | "snow" | "cranberry" | "ice";
  sealText: string;
  wrapConfig?: GiftWrapConfig;
  items: GiftItem[];
  status: "draft" | "sent";
  reactions?: string[];
  createdAt: string;
  updatedAt: string;
}

const KEYS = {
  creations: "frost:creations:v1",
  stickers: "frost:stickers:v1",
  challenges: "frost:challenges:v1",
  photoSnaps: "frost:photo_snaps:v1",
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

function writeJson<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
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

export function trySaveCreation(
  creation: Omit<SavedCreation, "createdAt" | "updatedAt"> & { createdAt?: string }
): { record: SavedCreation; persisted: boolean } {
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
  const persisted = writeJson(KEYS.creations, all);
  return { record, persisted };
}

export function deleteCreation(id: string) {
  writeJson(
    KEYS.creations,
    listCreations().filter((c) => c.id !== id)
  );
}

// Stickers (6 Workshop Badges matching Mistletoe Club Playground)
export interface StickerDef {
  id: string;
  title: string;
  description: string;
  place: string;
  color: string;
  icon: string;
}

export const ALL_STICKERS: StickerDef[] = [
  { id: "made:snowman", title: "Snowy Park", description: "Saved a snowman in Snowy Park.", place: "Snowy Park", color: "#5ab0ff", icon: "⛄" },
  { id: "made:tree", title: "Christmas Square", description: "Decorated a Christmas tree in Christmas Square.", place: "Christmas Square", color: "#2a7d4a", icon: "🎄" },
  { id: "made:gingerbread", title: "Gingerbread Bakery", description: "Baked & iced a house in Gingerbread Bakery.", place: "Gingerbread Bakery", color: "#b9733f", icon: "🏠" },
  { id: "made:village", title: "Model Village", description: "Built a mini town at The Model Village.", place: "The Model Village", color: "#a10b0b", icon: "🏘️" },
  { id: "made:colouring", title: "Art Studio", description: "Coloured a picture in the Art Studio.", place: "Art Studio", color: "#6c4a9e", icon: "🎨" },
  { id: "made:photo", title: "Photo Booth", description: "Snapped a photo in Santa's Photo Booth.", place: "Santa's Photo Booth", color: "#e9b949", icon: "📸" },
];

export interface ChallengeDef {
  id: string;
  workshop: string;
  text: string;
}

export const ALL_CHALLENGES: ChallengeDef[] = [
  // Snowy Park (3)
  { id: "dapper", workshop: "Snowy Park", text: "Give your snowman a top hat and a bow tie" },
  { id: "friends", workshop: "Snowy Park", text: "Give your snowman two little friends" },
  { id: "name", workshop: "Snowy Park", text: "Give your snowman a name" },
  // Christmas Square (3)
  { id: "ten", workshop: "Christmas Square", text: "Hang 10 baubles on your tree" },
  { id: "glow", workshop: "Christmas Square", text: "Turn the lights off and let the tree glow" },
  { id: "gifts", workshop: "Christmas Square", text: "Put 3 extra presents under the tree" },
  // Gingerbread Bakery (3)
  { id: "sweet", workshop: "Gingerbread Bakery", text: "Stick 12 sweets on your house" },
  { id: "castle", workshop: "Gingerbread Bakery", text: "Build the candy castle with a candy cane door" },
  { id: "path", workshop: "Gingerbread Bakery", text: "Lay a chocolate path to the door" },
  // Model Village (3)
  { id: "high-street", workshop: "Model Village", text: "Build a high street: bakery, toy shop and café" },
  { id: "folk", workshop: "Model Village", text: "Welcome 5 villagers" },
  { id: "lamps", workshop: "Model Village", text: "Light the way with 3 lampposts" },
  // Art Studio (3)
  { id: "rainbow", workshop: "Art Studio", text: "Use 6 different colours in one picture" },
  { id: "bucket", workshop: "Art Studio", text: "Fill 15 shapes with the paint bucket" },
  { id: "keep", workshop: "Art Studio", text: "Save a finished picture to My Creations" },
  // Photo Booth (3)
  { id: "reindeer", workshop: "Photo Booth", text: "Become a reindeer: antlers and a Rudolph nose" },
  { id: "dressup", workshop: "Photo Booth", text: "Wear 5 things at once" },
  { id: "three", workshop: "Photo Booth", text: "Take 3 photos" },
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

export function listCompletedChallenges(): string[] {
  return readJson<string[]>(KEYS.challenges, []);
}

export function completeChallenges(ids: string[]): string[] {
  const current = listCompletedChallenges();
  const newlyCompleted = ids.filter((id) => !current.includes(id));
  if (newlyCompleted.length > 0) {
    writeJson(KEYS.challenges, [...current, ...newlyCompleted]);
  }
  return newlyCompleted;
}

export function incrementPhotoSnapCount(): number {
  const next = readJson<number>(KEYS.photoSnaps, 0) + 1;
  writeJson(KEYS.photoSnaps, next);
  return next;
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
}

export function deleteLocalGift(id: string) {
  writeJson(
    KEYS.gifts,
    listGifts().filter((g) => g.id !== id)
  );
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(encoded: string): Uint8Array {
  const padded = encoded.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((encoded.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function encodePayload<T>(data: T): string {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  return bytesToBase64Url(bytes);
}

export function decodePayload<T>(encoded: string): T | null {
  try {
    const raw = encoded.startsWith("z.") ? encoded.slice(2) : encoded;
    if (encoded.startsWith("z.")) return null;
    const bytes = base64UrlToBytes(raw);
    return JSON.parse(new TextDecoder().decode(bytes)) as T;
  } catch {
    return null;
  }
}

export async function encodeCompressedPayload<T>(data: T): Promise<string> {
  const json = JSON.stringify(data);
  const rawBytes = new TextEncoder().encode(json);
  try {
    if (typeof CompressionStream !== "undefined") {
      const cs = new CompressionStream("deflate-raw");
      const writer = cs.writable.getWriter();
      await writer.write(rawBytes);
      await writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      const compressed = `z.${bytesToBase64Url(new Uint8Array(buf))}`;
      const plain = bytesToBase64Url(rawBytes);
      return compressed.length < plain.length ? compressed : plain;
    }
  } catch {
    // fallback to plain base64url
  }
  return bytesToBase64Url(rawBytes);
}

export async function decodeCompressedPayload<T>(encoded: string): Promise<T | null> {
  try {
    if (!encoded.startsWith("z.")) {
      return decodePayload<T>(encoded);
    }
    if (typeof DecompressionStream === "undefined") return null;
    const bytes = base64UrlToBytes(encoded.slice(2));
    const ds = new DecompressionStream("deflate-raw");
    const writer = ds.writable.getWriter();
    await writer.write(bytes as unknown as BufferSource);
    await writer.close();
    const text = await new Response(ds.readable).text();
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function compactGiftForUrl(gift: VirtualGift): Partial<VirtualGift> {
  const items = gift.items.map((it) => {
    const out: Record<string, string> = { id: it.id, type: it.type, title: it.title, body: it.body };
    if (it.variant) out.variant = it.variant;
    if (it.mediaUrl) out.mediaUrl = it.mediaUrl;
    return out as unknown as VirtualGift["items"][number];
  });
  return {
    id: gift.id,
    recipient: gift.recipient,
    sender: gift.sender,
    heading: gift.heading,
    wrapTheme: gift.wrapTheme,
    ribbonColor: gift.ribbonColor,
    sealText: gift.sealText,
    ...(gift.wrapConfig ? { wrapConfig: gift.wrapConfig } : {}),
    items,
  };
}

function normalizeSharedGift(raw: Partial<VirtualGift>, fallbackId: string): VirtualGift {
  const now = new Date().toISOString();
  return {
    id: raw.id || fallbackId,
    recipient: raw.recipient || "",
    sender: raw.sender || "",
    heading: raw.heading || "A little Christmas surprise",
    wrapTheme: raw.wrapTheme || "midnight",
    ribbonColor: raw.ribbonColor || "gold",
    sealText: raw.sealText || "F",
    wrapConfig: raw.wrapConfig,
    items: Array.isArray(raw.items) ? raw.items : [],
    status: raw.status || "sent",
    reactions: raw.reactions || [],
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || now,
  };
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
    // Static / offline deployment fallback uses compressed self-contained share URL
  }
  const encoded = await encodeCompressedPayload(compactGiftForUrl(gift));
  return {
    gift,
    shareUrl: `${window.location.origin}/g/${encodeURIComponent(gift.id)}?d=${encoded}`,
  };
}

export async function fetchSharedGift(id: string, queryPayload?: string | null): Promise<VirtualGift | null> {
  if (queryPayload) {
    const decoded = await decodeCompressedPayload<Partial<VirtualGift>>(queryPayload);
    if (decoded) return normalizeSharedGift(decoded, id);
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
