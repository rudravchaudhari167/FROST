import { useEffect, useState } from "react";
import { Award, Download, Pencil, Sparkles, Trash2 } from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { FrostButton } from "../../components/FrostButton";
import { navigate } from "../../lib/router";
import {
  ALL_STICKERS,
  deleteCreation,
  listCreations,
  listUnlockedStickers,
  type CreationKind,
  type SavedCreation,
} from "../../lib/storage";
import { triggerDownload } from "../../lib/exportCanvas";

const KIND_LABELS: Record<CreationKind, { label: string; route: string; place: string }> = {
  snowman: { label: "Snowman", route: "/playground/snowman", place: "Snowy Park" },
  tree: { label: "Christmas Tree", route: "/playground/tree", place: "Christmas Square" },
  gingerbread: { label: "Gingerbread", route: "/playground/gingerbread", place: "Gingerbread Bakery" },
  village: { label: "Mini Village", route: "/playground/village", place: "Model Village" },
  colouring: { label: "Colouring", route: "/playground/colouring", place: "Art Studio" },
  photobooth: { label: "Photo Booth", route: "/playground/photobooth", place: "Santa's Photo Booth" },
};

export function CreationsPage() {
  const [creations, setCreations] = useState<SavedCreation[]>(() => listCreations());
  const [filter, setFilter] = useState<"all" | CreationKind>("all");
  const unlocked = listUnlockedStickers();

  useEffect(() => {
    document.title = "My Creations & Sticker Book · FROST";
  }, []);

  const filtered = filter === "all" ? creations : creations.filter((c) => c.kind === filter);

  return (
    <div className="min-h-[100dvh] bg-glacier text-snow">
      <StudioHeader back="/playground" backLabel="Frost Village" title="Cosy Cottage Mantelpiece" />

      <main className="mx-auto max-w-[1300px] px-4 py-8 sm:px-8">
        {/* Sticker Book */}
        <section aria-label="Winter Sticker Book" className="frost-glass rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="caps text-[0.62rem] text-brass">Achievement Album</p>
              <h2 className="font-display mt-1 text-3xl text-snow">
                Winter Sticker Book ({unlocked.length}/{ALL_STICKERS.length})
              </h2>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-brass/40 bg-brass/15 px-4 py-2 text-xs font-semibold text-brass">
              <Award className="h-4 w-4" />
              {unlocked.length === ALL_STICKERS.length
                ? "Master of FROST!"
                : "Save creations to collect them all"}
            </div>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ALL_STICKERS.map((s) => {
              const has = unlocked.includes(s.id);
              return (
                <div
                  key={s.id}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
                    has
                      ? "border-brass/50 bg-brass/10 text-snow"
                      : "border-aurora/15 bg-glacier/50 text-frost/45"
                  }`}
                >
                  <span
                    className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl text-2xl ${
                      has ? "bg-brass/25" : "bg-midnight/60 grayscale opacity-40"
                    }`}
                  >
                    {s.icon}
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{s.title}</p>
                    <p className="text-xs opacity-75">{s.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Mantelpiece Creations */}
        <section aria-label="Saved Creations" className="mt-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="caps text-[0.62rem] text-aurora">Saved Keepsakes</p>
              <h2 className="font-display mt-1 text-3xl text-snow">My Mantelpiece</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`caps rounded-full px-3.5 py-2 text-[0.58rem] ${
                  filter === "all" ? "bg-brass text-glacier" : "border border-aurora/25 text-frost/75"
                }`}
              >
                All ({creations.length})
              </button>
              {(Object.keys(KIND_LABELS) as CreationKind[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setFilter(k)}
                  className={`caps rounded-full px-3.5 py-2 text-[0.58rem] ${
                    filter === k ? "bg-brass text-glacier" : "border border-aurora/25 text-frost/75"
                  }`}
                >
                  {KIND_LABELS[k].label}
                </button>
              ))}
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="frost-glass mt-8 rounded-3xl p-12 text-center">
              <p className="font-display text-2xl italic text-frost/80">
                Your mantelpiece is waiting for its first winter keepsake.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <FrostButton
                  variant="brass"
                  icon={Sparkles}
                  onClick={() => navigate("/playground/snowman", { curtain: true, label: "snowy park" })}
                >
                  Build a snowman
                </FrostButton>
                <FrostButton
                  variant="outline"
                  onClick={() => navigate("/playground/tree", { curtain: true, label: "christmas square" })}
                >
                  Design a tree
                </FrostButton>
              </div>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => {
                const meta = KIND_LABELS[item.kind];
                return (
                  <article key={item.id} className="frost-glass flex flex-col overflow-hidden rounded-2xl">
                    <div className="grid aspect-[4/3] place-items-center bg-midnight/80 p-3">
                      {item.thumbnail ? (
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="h-full w-full rounded-xl object-contain"
                        />
                      ) : (
                        <span className="font-display text-xl italic text-frost/50">{meta.label}</span>
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <p className="caps text-[0.55rem] text-brass">{meta.place}</p>
                      <h3 className="font-display mt-1 text-2xl text-snow">{item.title}</h3>
                      <div className="mt-auto flex flex-wrap gap-2 pt-4">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`${meta.route}/${item.id}`, { curtain: true, label: item.title })
                          }
                          className="caps inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-aurora/30 bg-midnight px-3 text-[0.58rem] text-snow hover:border-brass"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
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
                            className="grid h-9 w-9 place-items-center rounded-lg border border-aurora/30 bg-midnight text-aurora hover:border-aurora"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          aria-label={`Delete ${item.title}`}
                          onClick={() => {
                            deleteCreation(item.id);
                            setCreations(listCreations());
                          }}
                          className="grid h-9 w-9 place-items-center rounded-lg border border-cranberry/40 text-cranberry hover:bg-cranberry/15"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
