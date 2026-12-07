export function FrostWordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-display font-semibold tracking-[0.18em] uppercase ${className}`}>
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-[1.05em] w-[1.05em] text-brass"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      >
        <path d="M12 2v20M3.34 7l17.32 10M20.66 7L3.34 17" />
        <path d="M9.5 4.5L12 7l2.5-2.5M9.5 19.5L12 17l2.5 2.5" />
      </svg>
      <span>
        FR<span className="text-brass">O</span>ST
      </span>
    </span>
  );
}

interface DisplayHeadingProps {
  words: string[];
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
}

export function DisplayHeading({
  words,
  as: Tag = "h2",
  className = "",
}: DisplayHeadingProps) {
  return (
    <Tag className={`font-display font-medium leading-[0.95] tracking-[-0.015em] ${className}`}>
      {words.map((word, idx) => {
        const isSmallConnector = word.length <= 3 && word === word.toLowerCase();
        return (
          <span
            key={`${word}-${idx}`}
            className={`inline-block whitespace-nowrap ${idx < words.length - 1 ? "mr-[0.28em]" : ""}`}
          >
            {isSmallConnector ? (
              <span className="mx-[0.1em] align-middle text-[0.48em] font-normal italic text-brass">
                {word}
              </span>
            ) : (
              <>
                <span className="font-script relative z-10 mr-[0.02em] inline-block text-[1.42em] font-normal leading-[0] text-brass [vertical-align:-0.05em]">
                  {word[0]}
                </span>
                <span className="uppercase">{word.slice(1)}</span>
              </>
            )}
          </span>
        );
      })}
    </Tag>
  );
}
