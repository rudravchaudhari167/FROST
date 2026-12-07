# FROST — Digital Christmas Atelier & Winter Village

**FROST** is an interactive, Nordic-midnight Christmas experience built with React, TypeScript, Tailwind CSS, Framer Motion, and Three.js.

## Features

- **Crystal-Sealed Invitation Gate**: Animated double-door frost & pine entrance with Web Audio winter chimes.
- **Interactive 3D Hero Snow Globe**: Real-time Three.js WebGL crystal dome with drag-to-orbit, click/tap-to-shake snowstorms, glowing Nordic cabins, pines, and a snowman (with an accessible SVG fallback).
- **The Frost Village (`/playground`)**:
  - **Interactive Village Panorama** with ambient winter audio mixer (Hearth Crackle, Arctic Wind, Sleigh Bells, Music Box) and Pip the Frost Elf guide.
  - **Snowy Park (`/playground/snowman`)**: Customizer studio to sculpt snowmen, hats, scarves, expressions, and accessories.
  - **Christmas Square (`/playground/tree`)**: Interactive tree trimmer with foliage styles, garlands, baubles, toppers, and twinkling lights.
  - **Gingerbread Bakery (`/playground/gingerbread`)**: Decorate gingerbread chalets with icing drips, shingles, and sweets.
  - **The Model Village (`/playground/village`)**: Build a miniature snowy town piece by piece.
  - **Art Studio (`/playground/colouring`)**: HTML5 Canvas colouring studio with scanline flood-fill paint bucket, sparkle brush, eraser, undo stack, and PNG export.
  - **Santa's Photo Booth (`/playground/photobooth`)**: Webcam, photo upload, or portrait silhouette mode with draggable Christmas props, filters, and Polaroid export.
  - **Cosy Cottage Mantelpiece (`/playground/creations`)**: Saved gallery + 8-badge Winter Sticker Book.
- **Crystal Snow Globe Atelier (`/globe`)**: Design custom 3D snow globes (dome shapes, pedestals, aurora/midnight skies, weather, miniatures, engraved brass plaques, playable carols) and share them via self-contained URLs.
- **The Winter Post Office (`/gifts` & `/g/:id`)**: Pack virtual gift boxes with letters, bouquets, playable music box carols, plush companions, vouchers, and mystery fortunes, seal them, and send shareable unwrap links.

## Tech Stack

- **React 18** & **TypeScript**
- **Vite 6** & **Tailwind CSS v4**
- **Three.js** (3D Snow Globe rendering)
- **Framer Motion** (door/curtain transitions & spring physics)
- **Web Audio API** (zero-asset procedural carols, chimes, and winter ambience)
- **Lucide React** (icons)

## Getting Started

```bash
npm install
npm run dev
```

To create a production build:

```bash
npm run build
npm run preview
```
