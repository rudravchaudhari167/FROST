import { AnimatePresence, motion } from "framer-motion";

interface FrostElfProps {
  message?: string;
  cheer?: boolean;
  onClick?: () => void;
  size?: number;
  bubbleSide?: "left" | "right";
  className?: string;
}

export function FrostElf({
  message,
  cheer = false,
  onClick,
  size = 104,
  bubbleSide = "right",
  className = "",
}: FrostElfProps) {
  return (
    <div
      className={`relative inline-flex items-center ${bubbleSide === "left" ? "flex-row-reverse" : ""} ${className}`}
    >
      <motion.button
        type="button"
        onClick={onClick}
        aria-label="Pip the Frost Elf. Click for a winter tip."
        className="relative shrink-0 cursor-pointer"
        style={{ width: size, height: size * 1.25 }}
        animate={
          cheer
            ? { y: [0, -14, 0, -8, 0], rotate: [0, -4, 4, 0] }
            : { y: [0, -4, 0] }
        }
        transition={
          cheer
            ? { duration: 0.85 }
            : { duration: 3.2, repeat: Infinity, ease: "easeInOut" }
        }
      >
        <svg
          viewBox="0 0 100 125"
          className="h-full w-full drop-shadow-[0_12px_16px_rgba(0,0,0,0.45)]"
          aria-hidden="true"
        >
          {/* Legs */}
          <rect x="38" y="98" width="8" height="16" fill="#be123c" />
          <rect x="54" y="98" width="8" height="16" fill="#e8f4fc" />
          {/* Boots */}
          <path d="M30 116 q8 -6 16 0 v4 h-18z M54 116 q8 -6 18 -2 l4 -4 v10 h-22z" fill="#1e293b" />
          {/* Winter Coat */}
          <path d="M30 100 Q30 66 50 64 Q70 66 70 100Z" fill="#0f3d2e" />
          <path d="M30 100 h40 l-3 -8 h-34z" fill="#f8fbff" />
          {/* Belt */}
          <rect x="31" y="84" width="38" height="6" fill="#0f172a" />
          <rect x="47" y="83" width="7" height="8" rx="1" fill="#e8b86d" />
          {/* Scarf collar */}
          <path d="M36 68 l7 8 7 -8 7 8 7 -8 l-2 -4 h-24z" fill="#be123c" />
          {/* Waving arm */}
          <motion.g
            style={{ originX: "68px", originY: "72px" }}
            animate={message || cheer ? { rotate: [0, -32, -10, -32, 0] } : { rotate: 0 }}
            transition={{ duration: 1.1, repeat: message ? 1 : 0 }}
          >
            <path d="M66 72 L82 58" stroke="#0f3d2e" strokeWidth="8" strokeLinecap="round" />
            <circle cx="84" cy="56" r="5" fill="#f3cfb2" />
          </motion.g>
          <path d="M34 72 L26 88" stroke="#0f3d2e" strokeWidth="8" strokeLinecap="round" />
          <circle cx="25" cy="90" r="5" fill="#f3cfb2" />
          {/* Ears & Face */}
          <path d="M28 44 L18 36 L30 50z M72 44 L82 36 L70 50z" fill="#f3cfb2" />
          <circle cx="50" cy="48" r="20" fill="#f3cfb2" />
          <circle cx="40" cy="54" r="4" fill="#fb7185" opacity="0.45" />
          <circle cx="60" cy="54" r="4" fill="#fb7185" opacity="0.45" />
          <motion.g
            animate={{ scaleY: [1, 1, 0.1, 1] }}
            transition={{ duration: 4.2, repeat: Infinity, times: [0, 0.92, 0.95, 1] }}
            style={{ originY: "47px" }}
          >
            <circle cx="43" cy="47" r="2.4" fill="#0f172a" />
            <circle cx="57" cy="47" r="2.4" fill="#0f172a" />
          </motion.g>
          <path d="M44 56 q6 5 12 0" stroke="#9f1239" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* Hat */}
          <path d="M28 36 Q30 16 52 10 Q72 6 90 20 Q78 18 70 24 Q74 30 72 36Z" fill="#be123c" />
          <rect x="26" y="32" width="48" height="8" rx="4" fill="#f8fbff" />
          <circle cx="91" cy="21" r="5" fill="#f8fbff" />
        </svg>
      </motion.button>

      <AnimatePresence mode="wait">
        {message && (
          <motion.div
            key={message}
            initial={{ opacity: 0, scale: 0.92, y: 6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92 }}
            className={`relative mb-3 max-w-[min(14.5rem,56vw)] rounded-2xl border border-[#d8c3a8] bg-[#fffbf7] px-3 py-2 text-[#1d1411] shadow-[0_12px_24px_-12px_rgba(8,28,6,0.6)] sm:px-4 sm:py-2.5 ${
              bubbleSide === "left" ? "mr-2 rounded-br-sm" : "ml-2 rounded-bl-sm"
            }`}
          >
            <p className="font-display text-sm italic leading-snug text-[#1d1411] sm:text-base">{message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
