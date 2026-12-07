import React from "react";

export interface StickerCatalogItem {
  id: string;
  label: string;
  category: string;
}

export const SNOWMAN_STICKERS: StickerCatalogItem[] = [
  { id: "robin", label: "Robin", category: "extras" },
  { id: "bunny", label: "Snow bunny", category: "extras" },
  { id: "broom", label: "Broom", category: "extras" },
  { id: "lantern", label: "Lantern", category: "extras" },
  { id: "present", label: "Present", category: "extras" },
  { id: "candycane", label: "Candy cane", category: "extras" },
  { id: "cocoa", label: "Hot cocoa", category: "extras" },
  { id: "heart", label: "Heart", category: "extras" },
  { id: "star", label: "Star", category: "extras" },
  { id: "sled", label: "Sled", category: "extras" },
  { id: "pine", label: "Little tree", category: "extras" },
  { id: "snowflake", label: "Snowflake", category: "extras" },
];

export const TREE_BAUBLES: StickerCatalogItem[] = [
  { id: "b-red", label: "Red bauble", category: "baubles" },
  { id: "b-gold", label: "Gold bauble", category: "baubles" },
  { id: "b-blue", label: "Blue bauble", category: "baubles" },
  { id: "b-green", label: "Green bauble", category: "baubles" },
  { id: "b-silver", label: "Silver bauble", category: "baubles" },
  { id: "b-pink", label: "Pink bauble", category: "baubles" },
  { id: "b-stripe", label: "Striped bauble", category: "baubles" },
  { id: "b-dots", label: "Spotty bauble", category: "baubles" },
  { id: "b-plum", label: "Plum bauble", category: "baubles" },
];

export const TREE_ORNAMENTS: StickerCatalogItem[] = [
  { id: "o-cane", label: "Candy cane", category: "ornaments" },
  { id: "o-ginger", label: "Gingerbread", category: "ornaments" },
  { id: "o-bell", label: "Bell", category: "ornaments" },
  { id: "o-flake", label: "Snowflake", category: "ornaments" },
  { id: "o-star", label: "Star", category: "ornaments" },
  { id: "o-heart", label: "Heart", category: "ornaments" },
  { id: "o-bird", label: "Little bird", category: "ornaments" },
  { id: "o-pinecone", label: "Pinecone", category: "ornaments" },
  { id: "o-stocking", label: "Stocking", category: "ornaments" },
  { id: "o-icicle", label: "Icicle", category: "ornaments" },
];

export const TREE_GIFTS: StickerCatalogItem[] = [
  { id: "g-green", label: "Green gift", category: "presents" },
  { id: "g-red", label: "Red gift", category: "presents" },
  { id: "g-pink", label: "Pink gift", category: "presents" },
  { id: "g-blue", label: "Blue gift", category: "presents" },
  { id: "g-gold", label: "Gold gift", category: "presents" },
];

export const GINGERBREAD_STICKERS: StickerCatalogItem[] = [
  { id: "s-gum-red", label: "Red gumdrop", category: "sweets" },
  { id: "s-gum-green", label: "Green gumdrop", category: "sweets" },
  { id: "s-gum-yellow", label: "Yellow gumdrop", category: "sweets" },
  { id: "s-gum-purple", label: "Purple gumdrop", category: "sweets" },
  { id: "s-mint", label: "Peppermint", category: "sweets" },
  { id: "s-cane", label: "Candy cane", category: "sweets" },
  { id: "s-lolly", label: "Lollipop", category: "sweets" },
  { id: "s-choc", label: "Chocolate", category: "sweets" },
  { id: "s-button", label: "Choc button", category: "sweets" },
  { id: "s-bean", label: "Jelly beans", category: "sweets" },
  { id: "s-licorice", label: "Liquorice", category: "sweets" },
  { id: "s-heart", label: "Candy heart", category: "sweets" },
  { id: "s-star", label: "Star cookie", category: "sweets" },
  { id: "s-flake", label: "Icing snowflake", category: "sweets" },
  { id: "s-mallow", label: "Marshmallow", category: "sweets" },
  { id: "s-man", label: "Gingerbread friend", category: "sweets" },
  { id: "s-wreath", label: "Wreath", category: "sweets" },
  { id: "s-sprinkles", label: "Sprinkles", category: "sweets" },
];

export const VILLAGE_HOUSES: StickerCatalogItem[] = [
  { id: "h-red", label: "Red cottage", category: "houses" },
  { id: "h-blue", label: "Blue cottage", category: "houses" },
  { id: "h-cream", label: "Cream cottage", category: "houses" },
  { id: "h-town", label: "Townhouse", category: "houses" },
  { id: "h-chapel", label: "Chapel", category: "houses" },
  { id: "h-bakery", label: "Bakery", category: "houses" },
  { id: "h-toys", label: "Toy shop", category: "houses" },
  { id: "h-cafe", label: "Cocoa café", category: "houses" },
];

export const VILLAGE_NATURE: StickerCatalogItem[] = [
  { id: "t-pine", label: "Pine tree", category: "nature" },
  { id: "t-snowy", label: "Snowy pine", category: "nature" },
  { id: "t-small", label: "Little pine", category: "nature" },
  { id: "t-lit", label: "Lit-up tree", category: "nature" },
  { id: "t-bare", label: "Bare tree", category: "nature" },
  { id: "t-pond", label: "Frozen pond", category: "nature" },
  { id: "t-bush", label: "Holly bush", category: "nature" },
];

export const VILLAGE_FOLK: StickerCatalogItem[] = [
  { id: "p-child", label: "Child in a scarf", category: "folk" },
  { id: "p-caroller", label: "Carol singer", category: "folk" },
  { id: "p-skater", label: "Ice skater", category: "folk" },
  { id: "p-snowman", label: "Snowman", category: "folk" },
  { id: "p-dog", label: "Puppy", category: "folk" },
  { id: "p-reindeer", label: "Reindeer", category: "folk" },
  { id: "p-sleigh", label: "Sleigh", category: "folk" },
];

export const VILLAGE_STREET: StickerCatalogItem[] = [
  { id: "x-lamp", label: "Lamppost", category: "street" },
  { id: "x-bench", label: "Bench", category: "street" },
  { id: "x-fence", label: "Fence", category: "street" },
  { id: "x-well", label: "Wishing well", category: "street" },
  { id: "x-bunting", label: "Bunting", category: "street" },
  { id: "x-sign", label: "Signpost", category: "street" },
];

const BAUBLE_COLORS: Record<string, string> = {
  "b-red": "#b91c1c",
  "b-gold": "#e9b949",
  "b-blue": "#2563eb",
  "b-green": "#15803d",
  "b-silver": "#cbd5e1",
  "b-pink": "#ec4899",
  "b-plum": "#7e22ce",
};

const GUM_COLORS: Record<string, string> = {
  "s-gum-red": "#dc2626",
  "s-gum-green": "#16a34a",
  "s-gum-yellow": "#eab308",
  "s-gum-purple": "#9333ea",
};

const GIFT_COLORS: Record<string, [string, string]> = {
  "g-green": ["#166534", "#f8fafc"],
  "g-red": ["#b91c1c", "#e9b949"],
  "g-pink": ["#db2777", "#fffbf7"],
  "g-blue": ["#1d4ed8", "#bae6fd"],
  "g-gold": ["#d97706", "#b91c1c"],
};

export function StickerGlyph({ type }: { type: string }): React.ReactElement {
  // Baubles
  if (type in BAUBLE_COLORS) {
    const col = BAUBLE_COLORS[type];
    return (
      <g>
        <rect x="-4" y="-22" width="8" height="6" rx="1" fill="#e8b86d" />
        <circle cx="0" cy="-24" r="3" fill="none" stroke="#e8b86d" strokeWidth="1.8" />
        <circle cx="0" cy="0" r="17" fill={col} />
        <circle cx="-6" cy="-6" r="4.5" fill="#ffffff" opacity="0.45" />
      </g>
    );
  }
  if (type === "b-stripe") {
    return (
      <g>
        <rect x="-4" y="-22" width="8" height="6" rx="1" fill="#e8b86d" />
        <circle cx="0" cy="0" r="17" fill="#b91c1c" />
        <path d="M-15 -6 H15 M-17 2 H17 M-13 10 H13" stroke="#fffbf7" strokeWidth="3.5" />
      </g>
    );
  }
  if (type === "b-dots") {
    return (
      <g>
        <rect x="-4" y="-22" width="8" height="6" rx="1" fill="#e8b86d" />
        <circle cx="0" cy="0" r="17" fill="#166534" />
        <circle cx="-6" cy="-6" r="3" fill="#fde047" />
        <circle cx="7" cy="-4" r="3" fill="#fffbf7" />
        <circle cx="-2" cy="7" r="3" fill="#fb7185" />
        <circle cx="8" cy="8" r="2.5" fill="#fde047" />
      </g>
    );
  }

  // Tree Gifts
  if (type in GIFT_COLORS) {
    const [box, rib] = GIFT_COLORS[type];
    return (
      <g>
        <rect x="-20" y="-18" width="40" height="36" rx="3" fill={box} />
        <rect x="-4" y="-18" width="8" height="36" fill={rib} />
        <rect x="-20" y="-4" width="40" height="8" fill={rib} />
        <circle cx="-6" cy="-22" r="5" fill="none" stroke={rib} strokeWidth="3" />
        <circle cx="6" cy="-22" r="5" fill="none" stroke={rib} strokeWidth="3" />
      </g>
    );
  }

  // Gumdrops
  if (type in GUM_COLORS) {
    return (
      <g>
        <path d="M-14 14 Q-12 -18 0 -18 Q12 -18 14 14 Z" fill={GUM_COLORS[type]} />
        <circle cx="-4" cy="-6" r="2" fill="#ffffff" opacity="0.6" />
        <circle cx="4" cy="2" r="1.5" fill="#ffffff" opacity="0.6" />
      </g>
    );
  }

  // Snowman Extras & Ornaments & Sweets & Village
  switch (type) {
    case "robin":
    case "o-bird":
      return (
        <g>
          <ellipse cx="0" cy="4" rx="15" ry="11" fill="#78350f" />
          <circle cx="10" cy="-6" r="8" fill="#78350f" />
          <ellipse cx="7" cy="4" rx="7" ry="6" fill="#dc2626" />
          <polygon points="17,-7 25,-4 17,-1" fill="#f59e0b" />
          <circle cx="12" cy="-8" r="1.8" fill="#0f172a" />
        </g>
      );
    case "bunny":
      return (
        <g>
          <ellipse cx="-5" cy="-16" rx="4" ry="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <ellipse cx="5" cy="-16" rx="4" ry="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="0" cy="8" r="13" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="0" cy="-3" r="9" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="-3" cy="-5" r="1.6" fill="#0f172a" />
          <circle cx="3" cy="-5" r="1.6" fill="#0f172a" />
          <circle cx="0" cy="-2" r="1.8" fill="#f43f5e" />
        </g>
      );
    case "broom":
      return (
        <g transform="rotate(-18)">
          <rect x="-2.5" y="-26" width="5" height="36" fill="#78350f" />
          <polygon points="-12,26 12,26 7,8 -7,8" fill="#d97706" />
          <rect x="-8" y="7" width="16" height="4" fill="#b91c1c" />
        </g>
      );
    case "lantern":
      return (
        <g>
          <path d="M-8 -16 Q0 -25 8 -16" fill="none" stroke="#1e293b" strokeWidth="2.5" />
          <rect x="-12" y="-14" width="24" height="30" rx="4" fill="#1e293b" />
          <rect x="-7" y="-8" width="14" height="18" rx="2" fill="#fbbf24" />
        </g>
      );
    case "present":
      return (
        <g>
          <rect x="-16" y="-14" width="32" height="28" rx="3" fill="#b91c1c" />
          <rect x="-3" y="-14" width="6" height="28" fill="#e8b86d" />
          <rect x="-16" y="-3" width="32" height="6" fill="#e8b86d" />
        </g>
      );
    case "candycane":
    case "o-cane":
    case "s-cane":
      return (
        <g>
          <path d="M-4 20 V-8 A10 10 0 0 1 16 -8" fill="none" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" />
          <path d="M-4 20 V-8 A10 10 0 0 1 16 -8" fill="none" stroke="#dc2626" strokeWidth="8" strokeDasharray="6 6" strokeLinecap="round" />
        </g>
      );
    case "cocoa":
      return (
        <g>
          <rect x="-14" y="-8" width="24" height="24" rx="4" fill="#b91c1c" />
          <path d="M10 -3 Q18 -3 18 4 Q18 11 10 11" fill="none" stroke="#b91c1c" strokeWidth="4" />
          <ellipse cx="-2" cy="-8" rx="12" ry="4" fill="#78350f" />
          <circle cx="-5" cy="-10" r="3" fill="#ffffff" />
          <circle cx="2" cy="-10" r="3" fill="#ffffff" />
        </g>
      );
    case "heart":
    case "o-heart":
    case "s-heart":
      return (
        <path
          d="M0 16 C-22 2 -22 -16 -8 -16 C-2 -16 0 -10 0 -10 C0 -10 2 -16 8 -16 C22 -16 22 2 0 16Z"
          fill="#e11d48"
          stroke="#fffbf7"
          strokeWidth="2"
        />
      );
    case "star":
    case "o-star":
    case "s-star":
      return (
        <path
          d="M0 -22 L6 -7 L22 -6 L10 5 L13 21 L0 12 L-13 21 L-10 5 L-22 -6 L-6 -7 Z"
          fill="#eab308"
          stroke="#fffbf7"
          strokeWidth="1.5"
        />
      );
    case "sled":
      return (
        <g>
          <path d="M-24 12 H18 Q26 12 26 2" fill="none" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="-22" y="-2" width="40" height="8" rx="3" fill="#b91c1c" />
          <line x1="-14" y1="6" x2="-14" y2="12" stroke="#78350f" strokeWidth="3" />
          <line x1="10" y1="6" x2="10" y2="12" stroke="#78350f" strokeWidth="3" />
        </g>
      );
    case "pine":
    case "t-pine":
    case "t-small":
      return (
        <g>
          <rect x="-4" y="14" width="8" height="10" fill="#5c3422" />
          <polygon points="0,-24 -16,0 16,0" fill="#166534" />
          <polygon points="0,-10 -22,16 22,16" fill="#14532d" />
        </g>
      );
    case "t-snowy":
      return (
        <g>
          <rect x="-4" y="14" width="8" height="10" fill="#5c3422" />
          <polygon points="0,-24 -16,0 16,0" fill="#166534" />
          <polygon points="0,-24 -10,-9 10,-9" fill="#ffffff" />
          <polygon points="0,-10 -22,16 22,16" fill="#14532d" />
        </g>
      );
    case "t-lit":
      return (
        <g>
          <rect x="-4" y="14" width="8" height="10" fill="#5c3422" />
          <polygon points="0,-26 -20,16 20,16" fill="#14532d" />
          <circle cx="-5" cy="-4" r="2.8" fill="#fbbf24" />
          <circle cx="6" cy="4" r="2.8" fill="#fb7185" />
          <circle cx="-7" cy="10" r="2.8" fill="#38bdf8" />
          <circle cx="0" cy="-26" r="4" fill="#fde047" />
        </g>
      );
    case "t-bare":
      return (
        <g stroke="#5c3422" strokeWidth="3.5" strokeLinecap="round">
          <line x1="0" y1="22" x2="0" y2="-18" />
          <line x1="0" y1="2" x2="-14" y2="-10" />
          <line x1="0" y1="-2" x2="14" y2="-14" />
        </g>
      );
    case "t-pond":
      return (
        <ellipse cx="0" cy="4" rx="28" ry="12" fill="#7dd3fc" stroke="#ffffff" strokeWidth="3" />
      );
    case "t-bush":
      return (
        <g>
          <circle cx="-8" cy="4" r="10" fill="#14532d" />
          <circle cx="8" cy="4" r="10" fill="#166534" />
          <circle cx="0" cy="-4" r="11" fill="#15803d" />
          <circle cx="-4" cy="-3" r="2.5" fill="#dc2626" />
          <circle cx="5" cy="2" r="2.5" fill="#dc2626" />
        </g>
      );
    case "snowflake":
    case "o-flake":
    case "s-flake":
      return (
        <g stroke="#e0f2fe" strokeWidth="3" strokeLinecap="round">
          <line x1="0" y1="-18" x2="0" y2="18" />
          <line x1="-16" y1="-9" x2="16" y2="9" />
          <line x1="16" y1="-9" x2="-16" y2="9" />
        </g>
      );
    case "o-ginger":
    case "s-man":
      return (
        <g>
          <circle cx="0" cy="-12" r="8" fill="#b45309" />
          <rect x="-7" y="-4" width="14" height="16" rx="4" fill="#b45309" />
          <path d="M-14 0 H14" stroke="#b45309" strokeWidth="6" strokeLinecap="round" />
          <circle cx="-3" cy="-13" r="1.5" fill="#ffffff" />
          <circle cx="3" cy="-13" r="1.5" fill="#ffffff" />
          <circle cx="0" cy="2" r="2" fill="#dc2626" />
          <circle cx="0" cy="8" r="2" fill="#16a34a" />
        </g>
      );
    case "o-bell":
      return (
        <g>
          <path d="M-12 10 Q-10 -14 0 -14 Q10 -14 12 10 Z" fill="#eab308" />
          <rect x="-15" y="10" width="30" height="4" rx="2" fill="#ca8a04" />
          <circle cx="0" cy="16" r="4" fill="#a16207" />
        </g>
      );
    case "o-pinecone":
      return (
        <g>
          <ellipse cx="0" cy="2" rx="11" ry="15" fill="#78350f" />
          <path d="M-8 -4 Q0 2 8 -4 M-9 4 Q0 10 9 4" stroke="#451a03" strokeWidth="2.5" fill="none" />
        </g>
      );
    case "o-stocking":
      return (
        <g>
          <rect x="-8" y="-16" width="16" height="24" rx="3" fill="#b91c1c" />
          <ellipse cx="2" cy="10" rx="13" ry="8" fill="#b91c1c" />
          <rect x="-10" y="-18" width="20" height="7" rx="2" fill="#ffffff" />
        </g>
      );
    case "o-icicle":
      return <polygon points="-7,-18 7,-18 0,22" fill="#bae6fd" stroke="#ffffff" strokeWidth="1.5" />;

    // Sweets
    case "s-mint":
      return (
        <g>
          <circle cx="0" cy="0" r="15" fill="#ffffff" stroke="#dc2626" strokeWidth="3.5" />
          <path d="M0 -14 V14 M-14 0 H14" stroke="#dc2626" strokeWidth="3" />
        </g>
      );
    case "s-lolly":
      return (
        <g>
          <rect x="-2" y="4" width="4" height="20" fill="#f8fafc" />
          <circle cx="0" cy="-6" r="14" fill="#ec4899" stroke="#fffbf7" strokeWidth="3" />
          <circle cx="0" cy="-6" r="7" fill="none" stroke="#fde047" strokeWidth="3" />
        </g>
      );
    case "s-choc":
      return (
        <g>
          <rect x="-16" y="-12" width="32" height="24" rx="2" fill="#451a03" />
          <path d="M0 -12 V12 M-16 0 H16" stroke="#78350f" strokeWidth="2" />
        </g>
      );
    case "s-button":
      return <circle cx="0" cy="0" r="12" fill="#5c3422" stroke="#f4ebe0" strokeWidth="2" />;
    case "s-bean":
      return (
        <g>
          <ellipse cx="-8" cy="-4" rx="7" ry="4" fill="#22c55e" />
          <ellipse cx="6" cy="2" rx="7" ry="4" fill="#ef4444" />
          <ellipse cx="-4" cy="9" rx="7" ry="4" fill="#eab308" />
        </g>
      );
    case "s-licorice":
      return <circle cx="0" cy="0" r="13" fill="#0f172a" stroke="#f43f5e" strokeWidth="4" />;
    case "s-mallow":
      return <rect x="-11" y="-13" width="22" height="26" rx="6" fill="#ffffff" stroke="#e2e8f0" strokeWidth="2" />;
    case "s-wreath":
      return (
        <g>
          <circle cx="0" cy="0" r="14" fill="none" stroke="#15803d" strokeWidth="7" />
          <circle cx="0" cy="-14" r="4" fill="#dc2626" />
        </g>
      );
    case "s-sprinkles":
      return (
        <g strokeWidth="4" strokeLinecap="round">
          <line x1="-10" y1="-8" x2="-4" y2="-2" stroke="#f43f5e" />
          <line x1="6" y1="-10" x2="12" y2="-4" stroke="#38bdf8" />
          <line x1="-8" y1="8" x2="0" y2="12" stroke="#eab308" />
          <line x1="4" y1="6" x2="12" y2="10" stroke="#22c55e" />
        </g>
      );

    // Village Houses
    case "h-red":
    case "h-blue":
    case "h-cream":
    case "h-town":
    case "h-bakery":
    case "h-toys":
    case "h-cafe": {
      const wall =
        type === "h-blue"
          ? "#3b82f6"
          : type === "h-cream"
          ? "#f4ebe0"
          : type === "h-bakery"
          ? "#c27849"
          : type === "h-toys"
          ? "#166534"
          : type === "h-cafe"
          ? "#78350f"
          : "#9b0e14";
      const roof = type === "h-bakery" ? "#f472b6" : type === "h-toys" ? "#b91c1c" : "#1e293b";
      return (
        <g>
          <rect x="-24" y="-12" width="48" height="36" fill={wall} />
          <polygon points="-28,-10 0,-34 28,-10" fill={roof} />
          <polyline points="-29,-10 0,-35 29,-10" fill="none" stroke="#ffffff" strokeWidth="4" />
          <rect x="-15" y="-2" width="10" height="11" fill="#fde047" />
          <rect x="5" y="-2" width="10" height="11" fill="#fde047" />
          <rect x="-6" y="8" width="12" height="16" fill="#2d1a16" />
        </g>
      );
    }
    case "h-chapel":
      return (
        <g>
          <rect x="-20" y="-12" width="40" height="36" fill="#e2e8f0" />
          <polygon points="-24,-10 0,-44 24,-10" fill="#7d0a00" />
          <circle cx="0" cy="-22" r="5" fill="#fde047" />
          <rect x="-6" y="8" width="12" height="16" rx="6" fill="#2d1a16" />
        </g>
      );

    // Villagers
    case "p-child":
    case "p-caroller":
    case "p-skater":
      return (
        <g>
          <circle cx="0" cy="-14" r="8" fill="#f3cfb2" />
          <path d="M-9 18 L-6 -4 H6 L9 18 Z" fill={type === "p-caroller" ? "#9b0e14" : type === "p-skater" ? "#2563eb" : "#15803d"} />
          <rect x="-7" y="-7" width="14" height="5" fill="#eab308" />
        </g>
      );
    case "p-snowman":
      return (
        <g>
          <circle cx="0" cy="10" r="13" fill="#ffffff" />
          <circle cx="0" cy="-6" r="9" fill="#ffffff" />
          <rect x="-8" y="0" width="16" height="4" fill="#be123c" />
        </g>
      );
    case "p-dog":
      return (
        <g>
          <ellipse cx="0" cy="6" rx="13" ry="8" fill="#a16207" />
          <circle cx="10" cy="-2" r="7" fill="#a16207" />
          <circle cx="13" cy="-3" r="1.5" fill="#0f172a" />
        </g>
      );
    case "p-reindeer":
      return (
        <g>
          <ellipse cx="0" cy="6" rx="15" ry="9" fill="#78350f" />
          <circle cx="11" cy="-4" r="7" fill="#78350f" />
          <path d="M9 -10 L6 -20 M13 -10 L16 -20" stroke="#451a03" strokeWidth="2.5" />
          <circle cx="17" cy="-3" r="3" fill="#dc2626" />
        </g>
      );
    case "p-sleigh":
      return (
        <g>
          <path d="M-22 10 H16 Q24 10 24 0" fill="none" stroke="#e8b86d" strokeWidth="3.5" />
          <path d="M-18 -8 H14 L18 6 H-18 Z" fill="#9b0e14" />
        </g>
      );

    // Street
    case "x-lamp":
      return (
        <g>
          <rect x="-2.5" y="-12" width="5" height="36" fill="#0f172a" />
          <rect x="-8" y="-24" width="16" height="14" rx="2" fill="#fde047" stroke="#0f172a" strokeWidth="2.5" />
        </g>
      );
    case "x-bench":
      return (
        <g>
          <rect x="-18" y="-2" width="36" height="12" rx="2" fill="#78350f" />
          <line x1="-14" y1="10" x2="-14" y2="18" stroke="#1e293b" strokeWidth="3" />
          <line x1="14" y1="10" x2="14" y2="18" stroke="#1e293b" strokeWidth="3" />
        </g>
      );
    case "x-fence":
      return (
        <g fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1">
          <rect x="-18" y="-8" width="7" height="26" />
          <rect x="-3" y="-8" width="7" height="26" />
          <rect x="12" y="-8" width="7" height="26" />
          <rect x="-22" y="0" width="44" height="5" />
        </g>
      );
    case "x-well":
      return (
        <g>
          <rect x="-14" y="2" width="28" height="18" fill="#64748b" />
          <polygon points="-18,-10 0,-24 18,-10" fill="#7d0a00" />
          <line x1="-11" y1="2" x2="-11" y2="-10" stroke="#5c3422" strokeWidth="3" />
          <line x1="11" y1="2" x2="11" y2="-10" stroke="#5c3422" strokeWidth="3" />
        </g>
      );
    case "x-bunting":
      return (
        <g>
          <path d="M-24 -6 Q0 8 24 -6" fill="none" stroke="#e8b86d" strokeWidth="2" />
          <polygon points="-18,-3 -10,-1 -14,8" fill="#dc2626" />
          <polygon points="-4,1 4,1 0,10" fill="#16a34a" />
          <polygon points="10,-1 18,-3 14,8" fill="#eab308" />
        </g>
      );
    case "x-sign":
      return (
        <g>
          <rect x="-2" y="-16" width="4" height="38" fill="#5c3422" />
          <polygon points="-18,-14 14,-14 22,-8 14,-2 -18,-2" fill="#a16207" />
        </g>
      );
    default:
      return <circle cx="0" cy="0" r="10" fill="#e8b86d" />;
  }
}

export function StickerPreviewIcon({ type }: { type: string }) {
  return (
    <svg viewBox="-32 -32 64 64" className="h-9 w-9" aria-hidden="true">
      <StickerGlyph type={type} />
    </svg>
  );
}
