import { MotionConfig } from "framer-motion";
import { FrostCurtain, matchRoute, useLocation } from "./lib/router";
import { HomePage } from "./pages/HomePage";
import { GlobePage } from "./pages/GlobePage";
import { PlaygroundPage } from "./pages/playground/PlaygroundPage";
import { GiftsPage } from "./pages/GiftsPage";

export function App() {
  const { pathname, query } = useLocation();

  const isSharedGift = matchRoute("/g/:id", pathname);

  let page: React.ReactNode;
  if (isSharedGift || pathname === "/gifts" || pathname.startsWith("/gifts/")) {
    page = <GiftsPage pathname={pathname} query={query} />;
  } else if (pathname === "/globe" || pathname.startsWith("/globe/")) {
    page = <GlobePage pathname={pathname} query={query} />;
  } else if (pathname === "/playground" || pathname.startsWith("/playground/")) {
    page = <PlaygroundPage pathname={pathname} />;
  } else {
    page = <HomePage />;
  }

  return (
    <MotionConfig reducedMotion="user">
      {page}
      <FrostCurtain />
    </MotionConfig>
  );
}
