import React from "react";
import type { LucideIcon } from "lucide-react";

type Variant = "ice" | "brass" | "cranberry" | "outline" | "pine";

const VARIANTS: Record<Variant, string> = {
  ice: "border-frost/70 bg-snow text-glacier before:bg-brass hover:border-brass hover:text-glacier",
  brass: "border-brass bg-brass text-glacier before:bg-snow hover:border-snow",
  cranberry: "border-cranberry bg-cranberry text-snow before:bg-crimson",
  pine: "border-spruce bg-pine text-snow before:bg-spruce",
  outline: "border-frost/45 bg-transparent text-snow before:bg-snow hover:text-glacier",
};

interface FrostButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  icon?: LucideIcon;
}

export function FrostButton({
  children,
  variant = "ice",
  icon: Icon,
  className = "",
  type = "button",
  ...rest
}: FrostButtonProps) {
  return (
    <button
      type={type}
      className={`group relative isolate inline-flex min-h-[44px] items-center justify-center gap-3 overflow-hidden rounded-[4px] border px-7 py-3 font-sans text-[0.72rem] font-semibold uppercase tracking-[0.22em] transition-colors duration-300 before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:transition-transform before:duration-300 before:ease-[cubic-bezier(.22,1,.36,1)] hover:before:scale-y-100 active:translate-y-px disabled:opacity-50 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      <span>{children}</span>
      {Icon && (
        <Icon
          aria-hidden="true"
          className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
          strokeWidth={1.8}
        />
      )}
    </button>
  );
}
