import { Play } from "lucide-react";

export type WrapPaperId =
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

export type WrapShapeId =
  | "square"
  | "hatbox"
  | "heart"
  | "star"
  | "flat"
  | "stocking"
  | "tall";

export type WrapTrimmingId =
  | "bow"
  | "ribbon"
  | "candycane"
  | "bells"
  | "holly"
  | "snowflake"
  | "seal"
  | "tag";

export interface WrapConfig {
  paper: WrapPaperId;
  shape: WrapShapeId;
  trimmings: WrapTrimmingId[];
  tagWords: string;
}

export const DEFAULT_WRAP_CONFIG: WrapConfig = {
  paper: "trees",
  shape: "square",
  trimmings: ["bow", "ribbon", "holly", "tag"],
  tagWords: "To you, with love",
};

const WRAP_PAPERS: ReadonlyArray<{ id: WrapPaperId; label: string; bg: string }> = [
  { id: "trees", label: "Pine trees", bg: "#991b1b" },
  { id: "gingerbread", label: "Gingerbread", bg: "#92572d" },
  { id: "pinkstars", label: "Pink stars", bg: "#e8a5be" },
  { id: "hollybow", label: "Holly bows", bg: "#f3ede2" },
  { id: "golddiamond", label: "Gold diamond", bg: "#c9ad59" },
  { id: "candystripe", label: "Candy stripe", bg: "#b91c1c" },
  { id: "pineflakes", label: "Pine flakes", bg: "#143d24" },
  { id: "doodle", label: "Doodle cream", bg: "#f8f4ec" },
  { id: "plaid", label: "Soft plaid", bg: "#ece4d6" },
  { id: "starrynight", label: "Starry night", bg: "#0f2419" },
  { id: "teal", label: "Nordic teal", bg: "#183e47" },
  { id: "berry", label: "Deep berry", bg: "#6c1414" },
];

const WRAP_SHAPES: ReadonlyArray<{ id: WrapShapeId; label: string }> = [
  { id: "square", label: "Square" },
  { id: "hatbox", label: "Hatbox" },
  { id: "heart", label: "Heart" },
  { id: "star", label: "Star" },
  { id: "flat", label: "Flat" },
  { id: "stocking", label: "Stocking" },
  { id: "tall", label: "Tall" },
];

const WRAP_TRIMMINGS: ReadonlyArray<{ id: WrapTrimmingId; label: string }> = [
  { id: "bow", label: "Bow" },
  { id: "ribbon", label: "Ribbon" },
  { id: "candycane", label: "Candy cane" },
  { id: "bells", label: "Bells" },
  { id: "holly", label: "Holly" },
  { id: "snowflake", label: "Snowflake" },
  { id: "seal", label: "Seal" },
  { id: "tag", label: "Tag" },
];

function PaperPatternDef({ id, prefix }: { id: WrapPaperId; prefix: string }) {
  const pid = `${prefix}-${id}`;
  switch (id) {
    case "trees":
      return (
        <pattern id={pid} width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill="#991b1b" />
          <polygon points="13,5 7,17 19,17" fill="#14532d" />
          <circle cx="4" cy="6" r="1.3" fill="#ffffff" />
          <circle cx="22" cy="20" r="1.2" fill="#ffffff" />
          <circle cx="19" cy="6" r="1" fill="#fde047" />
        </pattern>
      );
    case "gingerbread":
      return (
        <pattern id={pid} width="28" height="24" patternUnits="userSpaceOnUse">
          <rect width="28" height="24" fill="#92572d" />
          <path d="M0 10 q7 -5 14 0 t14 0" fill="none" stroke="#f8fbff" strokeWidth="1.8" />
          <circle cx="7" cy="18" r="1.4" fill="#fde047" />
          <circle cx="21" cy="18" r="1.4" fill="#f8fbff" />
        </pattern>
      );
    case "pinkstars":
      return (
        <pattern id={pid} width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill="#e8a5be" />
          <path d="M13 5 l1.5 4 4 .5 -3 2.5 1 4 -3.5 -2 -3.5 2 1 -4 -3 -2.5 4 -.5z" fill="#fffbf7" />
          <circle cx="4" cy="21" r="1.3" fill="#fffbf7" />
        </pattern>
      );
    case "hollybow":
      return (
        <pattern id={pid} width="28" height="26" patternUnits="userSpaceOnUse">
          <rect width="28" height="26" fill="#f3ede2" />
          <path d="M8 14 q-4 -3 -5 2 q3 2 5 -2z M8 14 q4 -3 5 2 q-3 2 -5 -2z" fill="#14532d" />
          <circle cx="8" cy="14" r="1.8" fill="#b91c1c" />
          <circle cx="21" cy="6" r="1.5" fill="#b91c1c" />
        </pattern>
      );
    case "golddiamond":
      return (
        <pattern id={pid} width="24" height="28" patternUnits="userSpaceOnUse">
          <rect width="24" height="28" fill="#c9ad59" />
          <polygon points="12,3 20,14 12,25 4,14" fill="none" stroke="#fef3c7" strokeWidth="1.2" opacity="0.7" />
        </pattern>
      );
    case "candystripe":
      return (
        <pattern id={pid} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(40)">
          <rect width="20" height="20" fill="#ffffff" />
          <rect width="10" height="20" fill="#b91c1c" />
        </pattern>
      );
    case "pineflakes":
      return (
        <pattern id={pid} width="26" height="26" patternUnits="userSpaceOnUse">
          <rect width="26" height="26" fill="#143d24" />
          <g stroke="#e0f2fe" strokeWidth="1.2" strokeLinecap="round">
            <line x1="13" y1="6" x2="13" y2="18" />
            <line x1="8" y1="9" x2="18" y2="15" />
            <line x1="18" y1="9" x2="8" y2="15" />
          </g>
          <circle cx="22" cy="21" r="1.1" fill="#ffffff" />
        </pattern>
      );
    case "doodle":
      return (
        <pattern id={pid} width="32" height="30" patternUnits="userSpaceOnUse">
          <rect width="32" height="30" fill="#f8f4ec" />
          <path d="M5 10 q4 -4 8 0 t8 0" fill="none" stroke="#0f172a" strokeWidth="1.2" />
          <path d="M12 22 c-4 -3 -4 -7 -1 -7 c1 0 1 1 1 1 c0 0 0 -1 1 -1 c3 0 3 4 -1 7z" fill="#b91c1c" />
          <circle cx="24" cy="20" r="2.2" fill="none" stroke="#14532d" strokeWidth="1.2" />
        </pattern>
      );
    case "plaid":
      return (
        <pattern id={pid} width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill="#ece4d6" />
          <line x1="0" y1="10" x2="20" y2="10" stroke="#d5c7b2" strokeWidth="1.5" />
          <line x1="10" y1="0" x2="10" y2="20" stroke="#d5c7b2" strokeWidth="1.5" />
        </pattern>
      );
    case "starrynight":
      return (
        <pattern id={pid} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#0f2419" />
          <circle cx="8" cy="8" r="1.4" fill="#fde047" />
          <circle cx="20" cy="18" r="1.2" fill="#fde047" />
          <circle cx="22" cy="6" r="0.9" fill="#fef3c7" />
        </pattern>
      );
    case "teal":
      return (
        <pattern id={pid} width="28" height="28" patternUnits="userSpaceOnUse">
          <rect width="28" height="28" fill="#183e47" />
          <circle cx="9" cy="10" r="1.1" fill="#e0f2fe" opacity="0.6" />
          <circle cx="22" cy="22" r="0.9" fill="#e0f2fe" opacity="0.5" />
        </pattern>
      );
    default:
      return (
        <pattern id={pid} width="28" height="26" patternUnits="userSpaceOnUse">
          <rect width="28" height="26" fill="#6c1414" />
          <path d="M14 14 q-5 -4 -6 2 q3 2 6 -2z M14 14 q5 -4 6 2 q-3 2 -6 -2z" fill="#14532d" />
          <circle cx="14" cy="14" r="2" fill="#dc2626" />
        </pattern>
      );
  }
}

function PresentShapeBody({ shape, fillUrl }: { shape: WrapShapeId; fillUrl: string }) {
  switch (shape) {
    case "hatbox":
      return (
        <g>
          <rect x="64" y="92" width="132" height="122" rx="22" fill={fillUrl} />
          <ellipse cx="130" cy="94" rx="68" ry="18" fill={fillUrl} stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
        </g>
      );
    case "heart":
      return (
        <path
          d="M130 220 C42 162 42 78 88 68 C114 62 130 88 130 88 C130 88 146 62 172 68 C218 78 218 162 130 220Z"
          fill={fillUrl}
        />
      );
    case "star":
      return (
        <path
          d="M130 46 L154 104 L216 108 L168 148 L184 210 L130 176 L76 210 L92 148 L44 108 L106 104 Z"
          fill={fillUrl}
        />
      );
    case "flat":
      return (
        <g>
          <rect x="44" y="132" width="172" height="82" rx="6" fill={fillUrl} />
          <rect x="38" y="114" width="184" height="28" rx="5" fill={fillUrl} stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
        </g>
      );
    case "stocking":
      return (
        <g>
          <path d="M106 72 H164 V162 Q164 212 112 216 Q66 216 70 176 Q74 148 106 148Z" fill={fillUrl} />
          <rect x="100" y="54" width="70" height="26" rx="8" fill="#f8fbff" />
        </g>
      );
    case "tall":
      return (
        <g>
          <rect x="82" y="58" width="96" height="158" rx="5" fill={fillUrl} />
          <rect x="76" y="42" width="108" height="26" rx="4" fill={fillUrl} stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
        </g>
      );
    default:
      return (
        <g>
          <rect x="62" y="88" width="136" height="128" rx="4" fill={fillUrl} />
          <rect x="54" y="70" width="152" height="30" rx="4" fill={fillUrl} stroke="rgba(0,0,0,0.12)" strokeWidth="2" />
        </g>
      );
  }
}

export function PresentPreviewSvg({
  config,
  className = "h-72 w-72",
  prefix = "wrap-main",
}: {
  config: WrapConfig;
  className?: string;
  prefix?: string;
}) {
  const fillUrl = `url(#${prefix}-${config.paper})`;
  const has = (t: WrapTrimmingId) => config.trimmings.includes(t);

  return (
    <svg viewBox="0 0 280 260" className={className} aria-label="Wrapped gift live preview">
      <defs>
        <PaperPatternDef id={config.paper} prefix={prefix} />
      </defs>
      {/* Floor shadow */}
      <ellipse cx="130" cy="228" rx="76" ry="11" fill="#000000" opacity="0.28" />

      <PresentShapeBody shape={config.shape} fillUrl={fillUrl} />

      {/* Ribbon cross */}
      {has("ribbon") && (
        <g fill="#f8fbff">
          <rect x="122" y={config.shape === "tall" ? 42 : config.shape === "flat" ? 114 : 68} width="16" height={config.shape === "flat" ? 100 : config.shape === "tall" ? 174 : 148} />
          <rect x={config.shape === "flat" ? 44 : 62} y={config.shape === "flat" ? 156 : 138} width={config.shape === "flat" ? 172 : 136} height="16" />
        </g>
      )}

      {/* Candy cane tucked */}
      {has("candycane") && (
        <g transform="translate(88 68) rotate(-22)">
          <path d="M0 32 V4 A9 9 0 0 1 18 4" fill="none" stroke="#ffffff" strokeWidth="7" strokeLinecap="round" />
          <path d="M0 32 V4 A9 9 0 0 1 18 4" fill="none" stroke="#dc2626" strokeWidth="7" strokeDasharray="5 5" strokeLinecap="round" />
        </g>
      )}

      {/* Holly sprig */}
      {has("holly") && (
        <g transform="translate(84 82)">
          <path d="M0 0 Q-18 -10 -22 6 Q-8 14 0 0Z M0 0 Q18 -10 22 6 Q8 14 0 0Z" fill="#14532d" />
          <circle cx="-4" cy="2" r="4.5" fill="#dc2626" />
          <circle cx="5" cy="3" r="4.5" fill="#dc2626" />
        </g>
      )}

      {/* Ribbon Bow on top */}
      {has("bow") && (
        <g transform={`translate(130 ${config.shape === "tall" ? 46 : config.shape === "flat" ? 116 : 70})`}>
          <path d="M0 0 C-18 -26 -42 -12 -22 4 Z" fill="#f8fbff" />
          <path d="M0 0 C18 -26 42 -12 22 4 Z" fill="#f8fbff" />
          <path d="M-4 4 L-18 32 M4 4 L18 32" stroke="#f8fbff" strokeWidth="7" strokeLinecap="round" />
          <circle cx="0" cy="0" r="8" fill="#e2e8f0" />
        </g>
      )}

      {/* Golden Bells */}
      {has("bells") && (
        <g transform="translate(152 84)">
          <path d="M-10 12 Q-9 -6 0 -6 Q9 -6 10 12Z" fill="#eab308" />
          <path d="M4 16 Q5 -2 14 -2 Q23 -2 24 16Z" fill="#facc15" />
          <circle cx="0" cy="14" r="2.8" fill="#92400e" />
          <circle cx="14" cy="18" r="2.8" fill="#92400e" />
        </g>
      )}

      {/* Snowflake Charm */}
      {has("snowflake") && (
        <g transform="translate(174 114)" stroke="#bae6fd" strokeWidth="2.8" strokeLinecap="round">
          <line x1="0" y1="-12" x2="0" y2="12" />
          <line x1="-10.5" y1="-6" x2="10.5" y2="6" />
          <line x1="10.5" y1="-6" x2="-10.5" y2="6" />
        </g>
      )}

      {/* Monogram Wax Seal */}
      {has("seal") && (
        <g transform="translate(130 146)">
          <circle r="16" fill="#991b1b" stroke="#e8b86d" strokeWidth="2" />
          <text y="6" textAnchor="middle" fill="#f8fbff" fontSize="14" fontStyle="italic" fontFamily="Cormorant Garamond, serif">
            F
          </text>
        </g>
      )}

      {/* Hanging Paper Gift Tag */}
      {has("tag") && (
        <g transform="translate(148 92) rotate(14)">
          <path d="M-18 -14 Q-6 -4 14 2" fill="none" stroke="#e2e8f0" strokeWidth="1.5" />
          <polygon points="10,-8 100,-8 100,26 10,26 0,9" fill="#f8f4ec" stroke="#d5c6b0" strokeWidth="1" />
          <circle cx="10" cy="9" r="3" fill="#0c2640" />
          <text
            x="55"
            y="13"
            textAnchor="middle"
            fill="#1e293b"
            fontSize="9.5"
            fontStyle="italic"
            fontFamily="Cormorant Garamond, serif"
          >
            {(config.tagWords || "To you, with love").slice(0, 18)}
          </text>
        </g>
      )}
    </svg>
  );
}

export function WrapTableWorkbench({
  config,
  onChange,
  recipient,
  sender,
  recipientInvalid,
  onRecipientBlur,
  onRecipientChange,
  onSenderChange,
  onPreviewOpening,
}: {
  config: WrapConfig;
  onChange: (next: WrapConfig) => void;
  recipient: string;
  sender: string;
  recipientInvalid: boolean;
  onRecipientBlur: () => void;
  onRecipientChange: (v: string) => void;
  onSenderChange: (v: string) => void;
  onPreviewOpening: () => void;
}) {
  const toggleTrimming = (id: WrapTrimmingId) => {
    const exists = config.trimmings.includes(id);
    onChange({
      ...config,
      trimmings: exists ? config.trimmings.filter((t) => t !== id) : [...config.trimmings, id],
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
      {/* Left Wrapping Options Card */}
      <section className="rounded-xl bg-[#e6f0f9] p-5 text-[#0a1d36] shadow-2xl sm:p-6">
        {/* 12 Wrapping Paper Swatches */}
        <div>
          <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Paper</p>
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6">
            {WRAP_PAPERS.map((wp) => {
              const active = config.paper === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  title={wp.label}
                  aria-label={wp.label}
                  onClick={() => onChange({ ...config, paper: wp.id })}
                  className={`overflow-hidden rounded-lg border-2 p-1 transition-all ${
                    active
                      ? "border-[#0369a1] bg-[#d7eaf9] shadow-sm"
                      : "border-[#0c4a6e]/15 bg-white/75 hover:border-[#0369a1]/45"
                  }`}
                >
                  <svg viewBox="0 0 44 44" className="block h-11 w-full rounded" aria-hidden="true">
                    <defs>
                      <PaperPatternDef id={wp.id} prefix="sw" />
                    </defs>
                    <rect width="44" height="44" fill={`url(#sw-${wp.id})`} />
                  </svg>
                </button>
              );
            })}
          </div>
        </div>

        {/* 7 Shapes */}
        <div className="mt-6">
          <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Shape</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {WRAP_SHAPES.map((sh) => {
              const active = config.shape === sh.id;
              return (
                <button
                  key={sh.id}
                  type="button"
                  title={sh.label}
                  aria-label={sh.label}
                  onClick={() => onChange({ ...config, shape: sh.id })}
                  className={`grid h-14 place-items-center rounded-lg border-2 p-1 transition-all ${
                    active
                      ? "border-[#0369a1] bg-[#d7eaf9] shadow-sm"
                      : "border-[#0c4a6e]/15 bg-white/75 hover:bg-white"
                  }`}
                >
                  <PresentPreviewSvg
                    config={{ paper: "trees", shape: sh.id, trimmings: ["ribbon"], tagWords: "" }}
                    className="h-10 w-10"
                    prefix={`sh-${sh.id}`}
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* 8 Trimmings */}
        <div className="mt-6">
          <p className="caps mb-2.5 text-[0.58rem] text-[#0369a1]">Trimmings</p>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {WRAP_TRIMMINGS.map((tr) => {
              const active = config.trimmings.includes(tr.id);
              return (
                <button
                  key={tr.id}
                  type="button"
                  title={tr.label}
                  aria-pressed={active}
                  onClick={() => toggleTrimming(tr.id)}
                  className={`grid h-12 place-items-center rounded-lg border-2 text-lg transition-all ${
                    active
                      ? "border-[#0369a1] bg-[#d7eaf9] shadow-sm"
                      : "border-[#0c4a6e]/15 bg-white/75 hover:bg-white"
                  }`}
                >
                  {tr.id === "bow"
                    ? "🎀"
                    : tr.id === "ribbon"
                    ? "➕"
                    : tr.id === "candycane"
                    ? "🍬"
                    : tr.id === "bells"
                    ? "🔔"
                    : tr.id === "holly"
                    ? "🌿"
                    : tr.id === "snowflake"
                    ? "❄️"
                    : tr.id === "seal"
                    ? "🔴"
                    : "🏷️"}
                </button>
              );
            })}
          </div>
        </div>

        {/* Words on the Tag */}
        <div className="mt-6">
          <label htmlFor="wrap-tag-words" className="caps mb-1.5 block text-[0.58rem] text-[#0369a1]">
            Words on the tag
          </label>
          <input
            id="wrap-tag-words"
            type="text"
            value={config.tagWords}
            onChange={(e) => onChange({ ...config, tagWords: e.target.value })}
            placeholder="To you, with love"
            className="w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-4 py-2.5 text-sm text-[#0a1d36]"
          />
        </div>

        {/* Recipient & Sender */}
        <div className="mt-5 grid gap-4 border-t border-[#0c4a6e]/15 pt-5 sm:grid-cols-2">
          <div>
            <label htmlFor="gift-recipient" className="caps mb-1.5 block text-[0.56rem] text-[#0369a1]">
              Recipient name *
            </label>
            <input
              id="gift-recipient"
              type="text"
              required
              value={recipient}
              aria-invalid={recipientInvalid}
              onBlur={onRecipientBlur}
              onChange={(e) => onRecipientChange(e.target.value)}
              placeholder="e.g. Clara"
              className="w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-3.5 py-2 text-sm text-[#0a1d36]"
            />
            {recipientInvalid && (
              <p className="mt-1 text-xs text-rose-700">Please add who this gift is for.</p>
            )}
          </div>
          <div>
            <label htmlFor="gift-sender" className="caps mb-1.5 block text-[0.56rem] text-[#0369a1]">
              From (your name)
            </label>
            <input
              id="gift-sender"
              type="text"
              value={sender}
              onChange={(e) => onSenderChange(e.target.value)}
              placeholder="e.g. Alex"
              className="w-full rounded-lg border border-[#0c4a6e]/20 bg-white px-3.5 py-2 text-sm text-[#0a1d36]"
            />
          </div>
        </div>
      </section>

      {/* Right Live Preview Column */}
      <section className="flex flex-col items-center justify-center py-6 text-center lg:sticky lg:top-20">
        <p className="caps text-[0.58rem] text-aurora">Live preview</p>
        <div className="my-4">
          <PresentPreviewSvg config={config} className="h-72 w-72 sm:h-80 sm:w-80 drop-shadow-2xl" />
        </div>
        <button
          type="button"
          onClick={onPreviewOpening}
          className="font-display inline-flex items-center gap-2 text-base italic text-frost/90 transition-colors hover:text-brass"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          Preview the opening
        </button>
      </section>
    </div>
  );
}
