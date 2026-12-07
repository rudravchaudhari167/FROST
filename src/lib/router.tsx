import React, { useEffect, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";

const listeners = new Set<() => void>();
const CURTAIN_EVENT = "frost:curtain";

function emitNavigation() {
  listeners.forEach((cb) => cb());
}

if (typeof window !== "undefined") {
  window.addEventListener("popstate", emitNavigation);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function getCurrentLocation() {
  return window.location.pathname + window.location.search + window.location.hash;
}

export function useLocation() {
  const full = useSyncExternalStore(subscribe, getCurrentLocation, () => "/");
  const [pathAndQuery, hash = ""] = full.split("#");
  const [pathname, search = ""] = pathAndQuery.split("?");
  return {
    pathname: pathname || "/",
    query: new URLSearchParams(search),
    hash: hash ? `#${hash}` : "",
  };
}

function commitNavigation(to: string, replace = false) {
  if (to !== getCurrentLocation()) {
    window.history[replace ? "replaceState" : "pushState"]({}, "", to);
    emitNavigation();
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }
}

export function navigate(
  to: string,
  options: { replace?: boolean; curtain?: boolean; label?: string } = {}
) {
  const { replace = false, curtain = false, label } = options;
  if (!curtain) {
    commitNavigation(to, replace);
    return;
  }
  window.dispatchEvent(new CustomEvent(CURTAIN_EVENT, { detail: { label } }));
  window.setTimeout(() => commitNavigation(to, replace), 520);
}

export function matchRoute(pattern: string, pathname: string): Record<string, string> | null {
  const patternParts = pattern.split("/").filter(Boolean);
  const pathParts = pathname.split("/").filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;
  const params: Record<string, string> = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(":")) {
      params[patternParts[i].slice(1)] = decodeURIComponent(pathParts[i]);
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

interface FrostLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
  curtain?: boolean;
  curtainLabel?: string;
}

export function FrostLink({
  to,
  curtain = false,
  curtainLabel,
  onClick,
  children,
  ...rest
}: FrostLinkProps) {
  return (
    <a
      href={to}
      onClick={(e) => {
        onClick?.(e);
        if (
          e.defaultPrevented ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          e.button !== 0
        ) {
          return;
        }
        e.preventDefault();
        navigate(to, { curtain, label: curtainLabel });
      }}
      {...rest}
    >
      {children}
    </a>
  );
}

export function FrostCurtain() {
  const [curtain, setCurtain] = useState<{ label: string; key: number } | null>(null);

  useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ label?: string }>;
      setCurtain({
        label: custom.detail?.label || "welcome inside",
        key: Date.now(),
      });
      window.setTimeout(() => setCurtain(null), 950);
    };
    window.addEventListener(CURTAIN_EVENT, handler);
    return () => window.removeEventListener(CURTAIN_EVENT, handler);
  }, []);

  return (
    <AnimatePresence>
      {curtain && (
        <motion.div
          key={curtain.key}
          aria-hidden="true"
          className="frost-stripes-midnight pointer-events-none fixed inset-0 z-[250] grid place-items-center border-y border-aurora/25 shadow-2xl"
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "-100%" }}
          transition={{ duration: 0.52, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="flex flex-col items-center gap-3 px-6 text-center">
            <span className="text-3xl text-brass" aria-hidden="true">
              ❄
            </span>
            <span className="font-script text-5xl text-snow sm:text-7xl">
              {curtain.label}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
