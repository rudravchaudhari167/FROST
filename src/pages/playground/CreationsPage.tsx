import { useEffect, useState } from "react";
import { Check, ChevronDown, ChevronUp, Download, Pencil, Star, Trash2 } from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { FrostButton } from "../../components/FrostButton";
import { navigate } from "../../lib/router";
import {
  ALL_CHALLENGES,
  ALL_STICKERS,
  deleteCreation,
  listCompletedChallenges,
  listCreations,
  listUnlockedStickers,
  type CreationKind,
  type SavedCreation,
} from "../../lib/storage";
import { triggerDownload } from "../../lib/exportCanvas";

const KIND_LABELS: Record<CreationKind, { label: string; one: string; route: string }> = {
  snowman: { label: "Snowmen", one: "Snowman", route: "/playground/snowman" },
  tree: { label: "Trees", one: "Christmas tree", route: "/playground/tree" },
  gingerbread: { label: "Gingerbread", one: "Gingerbread house", route: "/playground/gingerbread" },
  village: { label: "Villages", one: "Mini village", route: "/playground/village" },
  colouring: { label: "Colouring", one: "Colouring", route: "/playground/colouring" },
  photobooth: { label: "Photos", one: "Photo booth", route: "/playground/photobooth" },
};

export function CreationsPage() {
  const [creations, setCreations] = useState<SavedCreation[]>(() => listCreations());
  const [filter, setFilter] = useState<"all" | CreationKind>("all");
  const [showAllChallenges, setShowAllChallenges] = useState(false);

  const unlockedStickers = listUnlockedStickers();
  const completedChallenges = listCompletedChallenges();

  useEffect(() => {
    document.title = "My Creations · FROST";
  }, []);

  const filtered = filter === "all" ? creations : creations.filter((c) => c.kind === filter);
  const counts = creations.reduce<Record<string, number>>((acc, item) => {
    acc[item.kind] = (acc[item.kind] || 0) + 1;
    return acc;
  }, {});

  const shelves: SavedCreation[][] = [];
  for (let i = 0; i < filtered.length; i += 4) {
    shelves.push(filtered.slice(i, i + 4));
  }

  return (
    <div className="min-h-[100dvh] bg-[#060e1a] text-snow">
      <StudioHeader back="/playground" backLabel="The village" title="My Creations" />

      <main className="frost-stripes-fjord frost-grain relative overflow-hidden pb-24">
        <div className="mx-auto max-w-5xl px-4 pt-10 text-center">
          <p className="caps text-[0.62rem] text-aurora">The Cosy Cottage</p>
          <h2 className="font-display mt-3 text-4xl sm:text-6xl">
            On the <em className="font-script text-[1.25em] font-normal text-brass">mantelpiece</em>
          </h2>
          <p className="mx-auto mt-3 max-w-md italic text-frost/80">
            Everything you&apos;ve saved in the playground. It lives in this browser, just for you.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              aria-pressed={filter === "all"}
              className={`caps rounded-full px-4 py-2 text-[0.55rem] ${
                filter === "all" ? "bg-brass text-glacier" : "border border-aurora/25 bg-midnight/70 text-frost/85 hover:border-brass"
              }`}
            >
              Everything
            </button>
            {(Object.keys(KIND_LABELS) as CreationKind[]).map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                aria-pressed={filter === k}
                className={`caps rounded-full px-4 py-2 text-[0.55rem] ${
                  filter === k ? "bg-brass text-glacier" : "border border-aurora/25 bg-midnight/70 text-frost/85 hover:border-brass"
                }`}
              >
                {KIND_LABELS[k].label}
                {counts[k] ? ` · ${counts[k]}` : ""}
              </button>
            ))}
          </div>
        </div>

        {/* Frosted Driftwood Mantelpiece Shelves */}
        <div className="mx-auto mt-10 max-w-5xl px-3">
          {filtered.length === 0 ? (
            <div className="py-10 text-center">
              <div className="mx-auto h-4 max-w-xl rounded-sm bg-[#334155] shadow-[0_10px_14px_-6px_rgba(0,0,0,0.6)]" />
              <p className="font-display mt-8 text-2xl">
                The shelves are waiting for your first creation.
              </p>
              <p className="mt-2 italic text-frost/75">
                Build a snowman, decorate a tree or snap a photo, then press Save.
              </p>
              <FrostButton
                variant="brass"
                className="mt-6"
                onClick={() => navigate("/playground", { curtain: true, label: "back to the village" })}
              >
                Back to the village
              </FrostButton>
            </div>
          ) : (
            shelves.map((row, idx) => (
              <div key={idx} className="mb-10">
                <div className="flex flex-wrap items-end justify-center gap-4 px-2 sm:gap-7">
                  {row.map((item) => {
                    const meta = KIND_LABELS[item.kind];
                    return (
                      <article
                        key={item.id}
                        className="group relative flex w-[11.5rem] shrink-0 flex-col items-center sm:w-[13rem]"
                      >
                        <div className="w-full rotate-[-1.5deg] rounded-[3px] border-[7px] border-[#334155] bg-snow p-1.5 shadow-[0_14px_20px_-10px_rgba(0,0,0,0.6)] transition-transform group-even:rotate-[1.5deg] group-hover:-translate-y-1">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="aspect-[4/3] w-full object-cover"
                            />
                          ) : (
                            <div className="grid aspect-[4/3] w-full place-items-center bg-midnight text-xs text-snow">
                              {meta.one}
                            </div>
                          )}
                        </div>
                        <p className="font-display mt-2 max-w-full truncate text-center text-[1.05rem] text-snow">
                          {item.title}
                        </p>
                        <p className="caps text-[0.5rem] text-aurora">
                          {meta.one} ·{" "}
                          {new Date(item.updatedAt).toLocaleDateString(undefined, {
                            day: "numeric",
                            month: "short",
                          })}
                        </p>
                        <div className="mt-2 flex gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              navigate(`${meta.route}/${item.id}`, { curtain: true, label: "back to work" })
                            }
                            aria-label={`Edit ${item.title}`}
                            className="grid h-9 w-9 place-items-center rounded-full bg-snow text-[#0a1d36] shadow hover:bg-brass"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {item.thumbnail && (
                            <button
                              type="button"
                              onClick={() =>
                                triggerDownload(
                                  item.thumbnail!,
                                  `${item.title.toLowerCase().replace(/\s+/g, "-")}.png`
                                )
                              }
                              aria-label={`Download ${item.title}`}
                              className="grid h-9 w-9 place-items-center rounded-full bg-snow text-[#0a1d36] shadow hover:bg-brass"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete “${item.title}” for good?`)) {
                                deleteCreation(item.id);
                                setCreations(listCreations());
                              }
                            }}
                            aria-label={`Delete ${item.title}`}
                            className="grid h-9 w-9 place-items-center rounded-full bg-black/45 text-snow shadow hover:bg-cranberry"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
                <div className="relative mx-auto mt-3 h-4 max-w-4xl rounded-sm bg-[#334155] shadow-[0_12px_16px_-6px_rgba(0,0,0,0.6)]">
                  <div className="absolute inset-x-0 top-0 h-1 rounded-sm bg-[#64748b]" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Frosted Ice Sticker Book: 6 Workshop Badges + 18 Challenge Stars */}
        <section aria-label="My Sticker Book" className="mx-auto mt-6 max-w-4xl px-4">
          <div className="frost-grain rounded-[10px] bg-[#e6f0f9] p-6 text-[#0a1d36] shadow-2xl sm:p-8">
            <p className="caps text-center text-[0.6rem] text-[#0369a1]">My sticker book</p>
            <h3 className="font-display mt-2 text-center text-3xl text-[#0a1d36] sm:text-4xl">
              Badges &amp; challenge stars
            </h3>
            <p className="mx-auto mt-2 max-w-md text-center text-sm italic text-[#0a1d36]/65">
              A badge for the first thing you save in each place, and a star for every challenge. Nothing is ever locked: these are just for fun.
            </p>

            {/* 6 Circular Star Badges */}
            <div className="mt-7 grid grid-cols-3 gap-4 sm:grid-cols-6">
              {ALL_STICKERS.map((s) => {
                const earned = unlockedStickers.includes(s.id);
                return (
                  <div key={s.id} className="flex flex-col items-center text-center">
                    <svg
                      viewBox="0 0 80 80"
                      className={`h-16 w-16 transition-all ${earned ? "drop-shadow-md" : "opacity-25 grayscale"}`}
                      role="img"
                      aria-label={`${s.title} badge ${earned ? "unlocked" : "not yet earned"}`}
                    >
                      <circle cx="40" cy="40" r="34" fill={s.color} stroke="#fffbf7" strokeWidth="5" />
                      <circle
                        cx="40"
                        cy="40"
                        r="26"
                        fill="none"
                        stroke="#fffbf7"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                      <path
                        d="M40 22 l5 11 12 1 -9 8 3 12 -11 -6 -11 6 3 -12 -9 -8 12 -1Z"
                        fill="#fffbf7"
                      />
                    </svg>
                    <span className="mt-1.5 text-[0.75rem] font-medium leading-tight text-[#1d1411]/75">
                      {s.title}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* 18 Challenge Stars */}
            <div
              className="mt-7 flex flex-wrap items-center justify-center gap-1.5"
              aria-label={`${completedChallenges.length} of ${ALL_CHALLENGES.length} challenge stars`}
            >
              {ALL_CHALLENGES.map((ch, idx) => {
                const filled = idx < completedChallenges.length;
                return (
                  <Star
                    key={ch.id}
                    className={`h-6 w-6 ${
                      filled ? "fill-[#e9b949] text-[#b8862a]" : "text-[#1d1411]/20"
                    }`}
                  />
                );
              })}
            </div>

            <p className="mt-2 text-center text-sm text-[#1d1411]/65">
              {completedChallenges.length} of {ALL_CHALLENGES.length} challenge stars
            </p>

            <div className="mt-4 text-center">
              <button
                type="button"
                onClick={() => setShowAllChallenges((v) => !v)}
                className="caps inline-flex items-center gap-1.5 text-[0.58rem] text-[#0369a1] underline underline-offset-4"
              >
                {showAllChallenges ? (
                  <>
                    Hide challenge list <ChevronUp className="h-3.5 w-3.5" />
                  </>
                ) : (
                  <>
                    View all 18 challenges <ChevronDown className="h-3.5 w-3.5" />
                  </>
                )}
              </button>
            </div>

            {showAllChallenges && (
              <div className="mt-5 grid gap-2 border-t border-[#0c4a6e]/15 pt-5 text-left sm:grid-cols-2">
                {ALL_CHALLENGES.map((ch) => {
                  const done = completedChallenges.includes(ch.id);
                  return (
                    <div
                      key={ch.id}
                      className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 text-xs ${
                        done
                          ? "border-[#0d9488]/40 bg-[#0d9488]/10 text-[#0a1d36]"
                          : "border-[#0c4a6e]/15 bg-white/60 text-[#0a1d36]/80"
                      }`}
                    >
                      <span
                        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
                          done ? "border-[#0d9488] bg-[#0d9488] text-white" : "border-[#0a1d36]/30"
                        }`}
                      >
                        {done && <Check className="h-2.5 w-2.5" strokeWidth={3} />}
                      </span>
                      <div>
                        <span className="caps block text-[0.48rem] text-[#0369a1]">{ch.workshop}</span>
                        <span className={done ? "line-through opacity-75" : ""}>{ch.text}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
