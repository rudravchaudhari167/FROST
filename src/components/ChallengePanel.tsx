import { Check, Star } from "lucide-react";
import type { ChallengeDef } from "../lib/storage";

export function ChallengePanel({
  challenges,
  completedIds,
}: {
  challenges: ChallengeDef[];
  completedIds: string[];
}) {
  if (challenges.length === 0) return null;
  return (
    <div className="rounded-xl border border-[#d8c3a8]/30 bg-[#103818]/90 p-4 text-snow shadow-lg">
      <p className="caps flex items-center gap-1.5 text-[0.58rem] text-[#f6d27a]">
        <Star className="h-3.5 w-3.5 fill-[#f6d27a]" />
        Pip&apos;s little challenges · just for fun
      </p>
      <ul className="mt-3 space-y-2">
        {challenges.map((ch) => {
          const done = completedIds.includes(ch.id);
          return (
            <li key={ch.id} className="flex items-start gap-2.5 text-sm">
              <span
                className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${
                  done
                    ? "border-[#f6d27a] bg-[#f6d27a] text-[#1d1411]"
                    : "border-snow/40"
                }`}
              >
                {done && <Check className="h-3 w-3" strokeWidth={3} />}
              </span>
              <span className={done ? "text-snow/60 line-through decoration-[#f6d27a]/70" : "text-snow/90"}>
                {ch.text}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
