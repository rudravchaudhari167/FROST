import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Brush,
  Check,
  Download,
  Eraser,
  PaintBucket,
  RotateCcw,
  Save,
  Undo2,
  WandSparkles,
} from "lucide-react";
import { StudioHeader } from "../../components/StudioHeader";
import { ChallengePanel } from "../../components/ChallengePanel";
import { frostAudio } from "../../lib/audio";
import { triggerDownload } from "../../lib/exportCanvas";
import {
  ALL_CHALLENGES,
  completeChallenges,
  getCreation,
  listCompletedChallenges,
  saveCreation,
  uid,
  unlockSticker,
} from "../../lib/storage";

const PALETTE = [
  "#be123c", "#e11d48", "#f97316", "#eab308",
  "#15803d", "#0f3d2e", "#0d9488", "#0284c7",
  "#1d4ed8", "#7c3aed", "#92400e", "#e8b86d",
  "#f8fbff", "#cbd5e1", "#334155", "#0f172a",
];

type TemplateId =
  | "santa"
  | "reindeer"
  | "snowman"
  | "tree"
  | "gingerbread"
  | "cottage"
  | "winter"
  | "wreath";

const TEMPLATES: ReadonlyArray<{ id: Exclude<TemplateId, "wreath">; label: string }> = [
  { id: "santa", label: "Santa" },
  { id: "reindeer", label: "Reindeer" },
  { id: "snowman", label: "Snowman" },
  { id: "tree", label: "Christmas tree" },
  { id: "gingerbread", label: "Gingerbread house" },
  { id: "cottage", label: "Snowy cottage" },
  { id: "winter", label: "Winter scene" },
];

function drawStar6(ctx: CanvasRenderingContext2D, cx: number, cy: number, r = 9) {
  ctx.save();
  ctx.lineWidth = 3.2;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.35, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTemplate(ctx: CanvasRenderingContext2D, template: TemplateId) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, 800, 600);
  ctx.strokeStyle = "#0f172a";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Framed border card inside canvas like hand-drawn colouring page
  ctx.beginPath();
  ctx.roundRect(45, 32, 710, 536, 26);
  ctx.stroke();

  if (template === "santa") {
    // Stars
    [
      [115, 130], [108, 285], [685, 225], [690, 355],
    ].forEach(([sx, sy]) => drawStar6(ctx, sx, sy, 9));

    // Coat & shoulders
    ctx.beginPath();
    ctx.moveTo(165, 568);
    ctx.quadraticCurveTo(185, 390, 400, 385);
    ctx.quadraticCurveTo(615, 390, 635, 568);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    // Arms
    ctx.beginPath();
    ctx.moveTo(240, 435);
    ctx.lineTo(222, 568);
    ctx.moveTo(560, 435);
    ctx.lineTo(578, 568);
    ctx.stroke();

    // Belt
    ctx.beginPath();
    ctx.rect(225, 488, 350, 42);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(352, 472, 96, 74, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(374, 490, 52, 38, 4);
    ctx.stroke();

    // Beard
    ctx.beginPath();
    ctx.arc(400, 295, 135, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.quadraticCurveTo(260, 300, 275, 235);
    ctx.lineTo(525, 235);
    ctx.quadraticCurveTo(540, 300, 522, 345);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    // Face
    ctx.beginPath();
    ctx.ellipse(400, 230, 128, 86, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes, cheeks, nose
    [
      [350, 212, 16],
      [450, 212, 16],
      [314, 245, 18],
      [486, 245, 18],
      [400, 238, 22],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    });

    // Moustache
    ctx.beginPath();
    ctx.ellipse(355, 265, 52, 22, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(445, 265, 52, 22, 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Smile
    ctx.beginPath();
    ctx.arc(400, 310, 36, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Santa Hat
    ctx.beginPath();
    ctx.moveTo(265, 160);
    ctx.quadraticCurveTo(395, 38, 540, 130);
    ctx.quadraticCurveTo(575, 152, 588, 178);
    ctx.lineTo(265, 168);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    // Hat Brim
    ctx.beginPath();
    ctx.roundRect(245, 148, 295, 48, 24);
    ctx.fill();
    ctx.stroke();

    // Pom-pom
    ctx.beginPath();
    ctx.arc(595, 168, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (template === "reindeer") {
    [
      [400, 92], [115, 345], [685, 345], [140, 480], [660, 480],
    ].forEach(([sx, sy]) => drawStar6(ctx, sx, sy, 9));

    // Neck & Scarf
    ctx.beginPath();
    ctx.rect(325, 415, 150, 153);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    // Antlers
    [1, -1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(400 + dir * 55, 175);
      ctx.lineTo(400 + dir * 92, 68);
      ctx.lineTo(400 + dir * 118, 80);
      ctx.lineTo(400 + dir * 102, 132);
      ctx.lineTo(400 + dir * 145, 92);
      ctx.lineTo(400 + dir * 165, 110);
      ctx.lineTo(400 + dir * 116, 175);
      ctx.lineTo(400 + dir * 155, 150);
      ctx.lineTo(400 + dir * 166, 172);
      ctx.lineTo(400 + dir * 95, 222);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    });

    // Ears
    [
      [255, 250, -0.35],
      [545, 250, 0.35],
    ].forEach(([ex, ey, rot]) => {
      ctx.beginPath();
      ctx.ellipse(ex, ey, 58, 22, rot, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    });

    // Head
    ctx.beginPath();
    ctx.ellipse(400, 310, 112, 132, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snout
    ctx.beginPath();
    ctx.ellipse(400, 368, 92, 68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes
    [
      [350, 272],
      [450, 272],
    ].forEach(([ex, ey]) => {
      ctx.beginPath();
      ctx.arc(ex, ey, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, ey, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#0f172a";
      ctx.fill();
      ctx.fillStyle = "#ffffff";
    });

    // Shiny Nose
    ctx.beginPath();
    ctx.arc(400, 344, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Smile
    ctx.beginPath();
    ctx.arc(400, 385, 36, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Cozy Scarf
    ctx.beginPath();
    ctx.roundRect(290, 442, 220, 48, 20);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(420, 485, 58, 83);
    ctx.fill();
    ctx.stroke();
  } else if (template === "snowman") {
    // Moon & Stars
    [
      [115, 112], [235, 295], [565, 295], [680, 410],
    ].forEach(([sx, sy]) => drawStar6(ctx, sx, sy, 8));

    ctx.beginPath();
    ctx.arc(640, 128, 42, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    // Ground & background pine
    ctx.beginPath();
    ctx.moveTo(45, 455);
    ctx.quadraticCurveTo(400, 415, 755, 455);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(155, 315);
    ctx.lineTo(105, 445);
    ctx.lineTo(205, 445);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snowballs
    [
      [400, 435, 96],
      [400, 295, 72],
      [400, 185, 48],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    });

    // Branches for arms
    ctx.beginPath();
    ctx.moveTo(330, 285);
    ctx.lineTo(190, 225);
    ctx.lineTo(182, 238);
    ctx.lineTo(324, 300);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(470, 285);
    ctx.lineTo(610, 225);
    ctx.lineTo(618, 238);
    ctx.lineTo(476, 300);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    [
      [182, 224], [618, 224],
    ].forEach(([mx, my]) => {
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Top hat
    ctx.beginPath();
    ctx.rect(334, 134, 132, 18);
    ctx.rect(356, 70, 88, 64);
    ctx.fill();
    ctx.stroke();

    // Scarf
    ctx.beginPath();
    ctx.roundRect(348, 222, 104, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(424, 246, 32, 74);
    ctx.fill();
    ctx.stroke();

    // Eyes, Carrot & Buttons
    [
      [382, 175, 6],
      [418, 175, 6],
      [400, 285, 11],
      [400, 325, 11],
      [400, 412, 12],
      [400, 452, 12],
    ].forEach(([cx, cy, r], i) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = i < 2 ? "#0f172a" : "#ffffff";
      ctx.fill();
      if (i >= 2) ctx.stroke();
    });

    ctx.beginPath();
    ctx.moveTo(400, 185);
    ctx.lineTo(465, 194);
    ctx.lineTo(400, 204);
    ctx.closePath();
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();
  } else if (template === "tree") {
    [
      [115, 125], [105, 295], [685, 130], [692, 295],
    ].forEach(([sx, sy]) => drawStar6(ctx, sx, sy, 9));

    // Ground line
    ctx.beginPath();
    ctx.moveTo(45, 505);
    ctx.lineTo(755, 505);
    ctx.stroke();

    // Trunk
    ctx.beginPath();
    ctx.rect(368, 442, 64, 63);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    // Tree Tiers
    [
      [400, 125, 295, 240, 505, 240],
      [400, 205, 240, 345, 560, 345],
      [400, 305, 185, 445, 615, 445],
    ].forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    });

    // Garlands
    [
      [318, 226, 482, 208],
      [268, 326, 532, 308],
      [216, 426, 584, 405],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 24, x2, y2);
      ctx.stroke();
    });

    // 5-Point Star on top
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 44 : 18;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = 400 + Math.cos(a) * r;
      const py = 96 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Baubles
    [
      [365, 202], [412, 275], [335, 315], [468, 392], [395, 385], [300, 415],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    });

    // Presents
    [
      [115, 456, 130, 88],
      [485, 486, 82, 58],
      [582, 466, 128, 78],
    ].forEach(([px, py, pw, ph]) => {
      ctx.beginPath();
      ctx.rect(px, py, pw, ph);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px + pw / 2, py);
      ctx.lineTo(px + pw / 2, py + ph);
      ctx.moveTo(px, py + ph / 2);
      ctx.lineTo(px + pw, py + ph / 2);
      ctx.stroke();
    });
  } else if (template === "gingerbread") {
    [
      [105, 115], [148, 82], [692, 92], [692, 225],
    ].forEach(([sx, sy]) => drawStar6(ctx, sx, sy, 8));

    // Snow ground
    ctx.beginPath();
    ctx.moveTo(45, 495);
    ctx.lineTo(755, 495);
    ctx.stroke();

    // Chimney
    ctx.beginPath();
    ctx.rect(520, 108, 62, 118);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(510, 96, 82, 22, 10);
    ctx.fill();
    ctx.stroke();

    // Walls
    ctx.beginPath();
    ctx.rect(180, 265, 440, 230);
    ctx.fill();
    ctx.stroke();

    // Roof
    ctx.beginPath();
    ctx.moveTo(135, 275);
    ctx.lineTo(400, 92);
    ctx.lineTo(665, 275);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Scalloped Icing Edge
    ctx.beginPath();
    for (let x = 148; x < 650; x += 48) {
      ctx.arc(x + 24, 278, 24, 0, Math.PI);
    }
    ctx.stroke();

    // Roof Smarties
    [
      [400, 160], [345, 200], [455, 200], [295, 242], [400, 236], [505, 242],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Windows
    [225, 490].forEach((wx) => {
      ctx.beginPath();
      ctx.rect(wx, 325, 85, 76);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 42.5, 325);
      ctx.lineTo(wx + 42.5, 401);
      ctx.moveTo(wx, 363);
      ctx.lineTo(wx + 85, 363);
      ctx.stroke();
    });

    // Door
    ctx.beginPath();
    ctx.moveTo(352, 495);
    ctx.lineTo(352, 415);
    ctx.arc(400, 415, 48, Math.PI, 0);
    ctx.lineTo(448, 495);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(428, 435, 9, 0, Math.PI * 2);
    ctx.stroke();

    // Candy canes
    [212, 588].forEach((cx) => {
      ctx.beginPath();
      ctx.arc(cx, 378, 20, Math.PI, 0);
      ctx.lineTo(cx + 20, 495);
      ctx.stroke();
    });

    // Gumdrops
    [225, 315, 485, 575].forEach((gx) => {
      ctx.beginPath();
      ctx.arc(gx, 542, 24, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (template === "cottage") {
    [
      [255, 88], [390, 72], [512, 108], [675, 195],
    ].forEach(([sx, sy]) => drawStar6(ctx, sx, sy, 8));

    // Moon & Chimney smoke
    ctx.beginPath();
    ctx.arc(140, 118, 46, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(608, 170, 58, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rolling snow hill
    ctx.beginPath();
    ctx.moveTo(45, 345);
    ctx.quadraticCurveTo(400, 305, 755, 345);
    ctx.stroke();

    // Side Pine Trees
    [135, 665].forEach((tx) => {
      ctx.beginPath();
      ctx.moveTo(tx, 330);
      ctx.lineTo(tx - 54, 490);
      ctx.lineTo(tx + 54, 490);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Chimney
    ctx.beginPath();
    ctx.rect(505, 195, 42, 85);
    ctx.fill();
    ctx.stroke();

    // Cottage Body
    ctx.beginPath();
    ctx.rect(235, 295, 330, 195);
    ctx.fill();
    ctx.stroke();

    // Path
    ctx.beginPath();
    ctx.moveTo(352, 490);
    ctx.quadraticCurveTo(335, 535, 300, 568);
    ctx.lineTo(500, 568);
    ctx.quadraticCurveTo(465, 535, 448, 490);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roof
    ctx.beginPath();
    ctx.moveTo(190, 302);
    ctx.lineTo(400, 152);
    ctx.lineTo(610, 302);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Attic round window
    ctx.beginPath();
    ctx.arc(400, 232, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Windows
    [272, 462].forEach((wx) => {
      ctx.beginPath();
      ctx.rect(wx, 348, 66, 62);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 33, 348);
      ctx.lineTo(wx + 33, 410);
      ctx.moveTo(wx, 379);
      ctx.lineTo(wx + 66, 379);
      ctx.stroke();
    });

    // Door
    ctx.beginPath();
    ctx.moveTo(355, 490);
    ctx.lineTo(355, 405);
    ctx.arc(400, 405, 45, Math.PI, 0);
    ctx.lineTo(445, 490);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (template === "winter") {
    [
      [130, 82], [250, 72], [440, 108], [678, 86], [135, 520], [635, 525],
    ].forEach(([sx, sy]) => drawStar6(ctx, sx, sy, 8));

    // Sun/Moon
    ctx.beginPath();
    ctx.arc(572, 112, 40, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.stroke();

    // Mountains
    ctx.beginPath();
    ctx.moveTo(45, 315);
    ctx.lineTo(175, 110);
    ctx.lineTo(310, 255);
    ctx.lineTo(435, 95);
    ctx.lineTo(545, 225);
    ctx.lineTo(665, 112);
    ctx.lineTo(755, 265);
    ctx.stroke();

    // Snow caps
    [
      [175, 110, 140, 165, 212, 158],
      [435, 95, 395, 155, 480, 150],
      [665, 112, 622, 165, 705, 168],
    ].forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Horizon snow line
    ctx.beginPath();
    ctx.moveTo(45, 355);
    ctx.quadraticCurveTo(400, 310, 755, 355);
    ctx.stroke();

    // Frozen pond
    ctx.beginPath();
    ctx.ellipse(400, 472, 232, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Trees flanking pond
    [
      [105, 415, 0.9], [182, 410, 0.78], [595, 412, 0.78], [665, 418, 0.92],
    ].forEach(([tx, ty, sc]) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.moveTo(0, -105);
      ctx.lineTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Little skater on pond
    ctx.beginPath();
    ctx.arc(400, 395, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(385, 415);
    ctx.lineTo(415, 415);
    ctx.lineTo(425, 468);
    ctx.lineTo(375, 468);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(385, 425);
    ctx.lineTo(352, 448);
    ctx.moveTo(415, 425);
    ctx.lineTo(448, 448);
    ctx.moveTo(390, 468);
    ctx.lineTo(385, 495);
    ctx.moveTo(410, 468);
    ctx.lineTo(415, 495);
    ctx.stroke();
  } else {
    // Legacy Winter Wreath fallback
    ctx.beginPath();
    ctx.arc(400, 300, 175, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(400, 300, 92, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const ang = (i * Math.PI * 2) / 12;
      const bx = 400 + Math.cos(ang) * 134;
      const by = 300 + Math.sin(ang) * 134;
      ctx.beginPath();
      ctx.arc(bx, by, 18, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.stroke();
    }
  }
}

function TemplateThumb({ template }: { template: TemplateId }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    ctx.save();
    ctx.clearRect(0, 0, 400, 300);
    ctx.scale(0.5, 0.5);
    drawTemplate(ctx, template);
    ctx.restore();
  }, [template]);

  return (
    <canvas
      ref={ref}
      width={400}
      height={300}
      className="block h-auto w-full rounded-xl bg-white"
      aria-hidden="true"
    />
  );
}

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function floodFill(ctx: CanvasRenderingContext2D, startX: number, startY: number, fillHex: string) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return;

  const idx0 = (sy * w + sx) * 4;
  const sr = d[idx0];
  const sg = d[idx0 + 1];
  const sb = d[idx0 + 2];

  // Don't fill dark outlines
  if (sr < 55 && sg < 55 && sb < 55) return;

  const [fr, fg, fb] = hexToRgb(fillHex);
  if (Math.abs(sr - fr) < 8 && Math.abs(sg - fg) < 8 && Math.abs(sb - fb) < 8) return;

  const matchesStart = (i: number) =>
    Math.abs(d[i] - sr) < 38 && Math.abs(d[i + 1] - sg) < 38 && Math.abs(d[i + 2] - sb) < 38;

  const stack = [sx, sy];
  const visited = new Uint8Array(w * h);

  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    const p = y * w + x;
    if (visited[p]) continue;
    const i = p * 4;
    if (!matchesStart(i)) continue;

    visited[p] = 1;
    d[i] = fr;
    d[i + 1] = fg;
    d[i + 2] = fb;
    d[i + 3] = 255;

    if (x > 0) stack.push(x - 1, y);
    if (x < w - 1) stack.push(x + 1, y);
    if (y > 0) stack.push(x, y - 1);
    if (y < h - 1) stack.push(x, y + 1);
  }
  ctx.putImageData(img, 0, 0);
}

export function ColouringStudio({ id }: { id?: string }) {
  const existing = id ? getCreation(id) : undefined;
  const [stage, setStage] = useState<"pick" | "paint">(() => (existing ? "paint" : "pick"));
  const [recordId, setRecordId] = useState(() => existing?.id || uid("colouring"));
  const [title, setTitle] = useState(() => existing?.title || "Winter Painting");
  const [template, setTemplate] = useState<TemplateId>(
    () => (existing?.data?.template as TemplateId) || "santa"
  );
  const [tool, setTool] = useState<"bucket" | "brush" | "sparkle" | "eraser">("bucket");
  const [color, setColor] = useState("#be123c");
  const [brushSize, setBrushSize] = useState(14);
  const [status, setStatus] = useState<string | null>(null);
  const [usedColors, setUsedColors] = useState<string[]>([]);
  const [bucketCount, setBucketCount] = useState(0);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>(() =>
    listCompletedChallenges()
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const undoStack = useRef<ImageData[]>([]);
  const drawing = useRef(false);

  const artChallenges = ALL_CHALLENGES.filter((c) => c.workshop === "Art Studio");

  useEffect(() => {
    document.title = "Art Studio · Colouring · FROST";
  }, []);

  const checkArtChallenges = (nextColors: string[], nextBucket: number, savedKeep = false) => {
    const earned: string[] = [];
    if (nextColors.length >= 6) earned.push("rainbow");
    if (nextBucket >= 15) earned.push("bucket");
    if (savedKeep) earned.push("keep");
    if (earned.length > 0) {
      const newly = completeChallenges(earned);
      setCompletedChallenges(listCompletedChallenges());
      if (newly.length > 0) {
        frostAudio.playTone("sparkle");
      }
    }
  };

  const pushUndo = useCallback(() => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    undoStack.current = [...undoStack.current.slice(-14), ctx.getImageData(0, 0, 800, 600)];
  }, []);

  useEffect(() => {
    if (stage !== "paint") return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    if (existing?.thumbnail && existing.data?.template === template) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, 800, 600);
      img.src = existing.thumbnail;
    } else {
      drawTemplate(ctx, template);
    }
    undoStack.current = [];
  }, [stage, template, existing]);

  const handleSelectPicture = (chosen: Exclude<TemplateId, "wreath">, label: string) => {
    frostAudio.playTone("pop");
    setTemplate(chosen);
    if (!existing) {
      setTitle(label);
    }
    setStage("paint");
  };

  const getCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);
    pushUndo();

    const nextColors = usedColors.includes(color) ? usedColors : [...usedColors, color];
    if (nextColors.length !== usedColors.length) setUsedColors(nextColors);

    if (tool === "bucket") {
      floodFill(ctx, x, y, color);
      const nextBucket = bucketCount + 1;
      setBucketCount(nextBucket);
      checkArtChallenges(nextColors, nextBucket);
      frostAudio.playTone("pop");
      return;
    }
    checkArtChallenges(nextColors, bucketCount);

    drawing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoords(e);

    if (tool === "sparkle") {
      for (let i = 0; i < 4; i++) {
        const ox = x + (Math.random() - 0.5) * brushSize * 2.2;
        const oy = y + (Math.random() - 0.5) * brushSize * 2.2;
        ctx.fillStyle = PALETTE[Math.floor(Math.random() * 12)];
        ctx.beginPath();
        ctx.arc(ox, oy, 2 + Math.random() * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      return;
    }

    ctx.lineTo(x, y);
    ctx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawing.current = false;
  };

  const handleUndo = () => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx || undoStack.current.length === 0) return;
    const prev = undoStack.current.pop()!;
    ctx.putImageData(prev, 0, 0);
  };

  const handleSave = () => {
    if (!canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL("image/png");
    const saved = saveCreation({
      id: recordId,
      kind: "colouring",
      title: title.trim() || "Winter Painting",
      data: { template },
      thumbnail: dataUrl,
    });
    setRecordId(saved.id);
    const unlocked = unlockSticker("made:colouring");
    checkArtChallenges(usedColors, bucketCount, true);
    frostAudio.playTone("sparkle");
    setStatus(unlocked ? "Saved & unlocked Art Studio badge!" : "Saved to My Creations!");
    window.setTimeout(() => setStatus(null), 3200);
  };

  const handleDownload = () => {
    if (!canvasRef.current) return;
    triggerDownload(canvasRef.current.toDataURL("image/png"), `${title || "frost-art"}.png`);
    frostAudio.playTone("chime");
  };

  return (
    <div className="frost-stripes-fjord frost-grain min-h-[100dvh] text-snow">
      <StudioHeader
        back="/playground"
        backLabel="The village"
        title="Colouring Studio"
        right={
          stage === "paint" ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setStage("pick")}
                className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-aurora/35 bg-midnight px-3.5 text-[0.56rem] text-frost/90 hover:border-brass hover:text-brass"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Pictures
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-brass/50 bg-brass/15 px-3.5 text-[0.58rem] text-brass hover:bg-brass hover:text-glacier"
              >
                <Save className="h-3.5 w-3.5" />
                Save
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-aurora/40 bg-midnight px-3.5 text-[0.58rem] text-aurora"
              >
                <Download className="h-3.5 w-3.5" />
                PNG
              </button>
            </div>
          ) : undefined
        }
      />

      {stage === "pick" ? (
        <main className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-8">
          <div className="text-center">
            <p className="caps text-[0.62rem] text-aurora">The Art Studio</p>
            <h1 className="font-display mt-2 text-4xl font-normal text-snow sm:text-5xl">
              Pick a picture to colour
            </h1>
            <p className="font-display mt-2 text-lg italic text-frost/80">
              All drawn by hand in the atelier. Tap one to start.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectPicture(t.id, t.label)}
                className="group flex flex-col items-center rounded-xl border-2 border-[#e6f0f9]/90 bg-[#f8fbff] p-3.5 text-center shadow-[0_18px_40px_-15px_rgba(3,10,20,0.75)] transition-all hover:-translate-y-1.5 hover:border-brass focus-visible:outline-2 focus-visible:outline-brass"
              >
                <div className="w-full overflow-hidden rounded-lg bg-white">
                  <TemplateThumb template={t.id} />
                </div>
                <span className="font-display mt-3 text-xl text-[#0369a1] group-hover:text-[#0c4a6e]">
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </main>
      ) : (
        <main className="mx-auto grid max-w-[1380px] gap-6 px-4 py-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-start lg:px-8">
          <section className="frost-glass rounded-3xl p-4 sm:p-6 lg:sticky lg:top-20">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <input
                type="text"
                aria-label="Painting title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="rounded-xl border border-aurora/25 bg-glacier/80 px-3.5 py-2 font-display text-xl text-snow"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleUndo}
                  className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-aurora/25 bg-midnight px-3 text-[0.58rem] text-frost/85 hover:border-brass"
                >
                  <Undo2 className="h-3.5 w-3.5" />
                  Undo
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ctx = canvasRef.current?.getContext("2d");
                    if (ctx) {
                      pushUndo();
                      drawTemplate(ctx, template);
                    }
                  }}
                  className="caps inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-cranberry/40 bg-midnight px-3 text-[0.58rem] text-frost/85 hover:border-cranberry"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>

            {status && (
              <div
                role="status"
                className="mb-3 flex items-center gap-2 rounded-xl border border-brass/50 bg-brass/20 px-4 py-2 text-xs text-brass"
              >
                <Check className="h-4 w-4" />
                {status}
              </div>
            )}

            <div className="overflow-hidden rounded-2xl border border-aurora/25 bg-white">
              <canvas
                ref={canvasRef}
                width={800}
                height={600}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="block h-auto w-full touch-none cursor-crosshair"
              />
            </div>
          </section>

          <section className="frost-glass flex flex-col gap-6 rounded-3xl p-5 sm:p-6">
            <div>
              <div className="flex items-center justify-between">
                <p className="caps text-[0.6rem] text-aurora">Picture Page</p>
                <button
                  type="button"
                  onClick={() => setStage("pick")}
                  className="text-xs text-brass underline-offset-2 hover:underline"
                >
                  All pictures
                </button>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={template === t.id}
                    onClick={() => setTemplate(t.id)}
                    className={`rounded-xl border px-3 py-2.5 text-xs font-medium ${
                      template === t.id
                        ? "border-brass bg-brass/20 text-brass"
                        : "border-aurora/20 bg-glacier/70 text-frost/85"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="caps text-[0.6rem] text-aurora">Tools</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "bucket", label: "Paint Bucket", Icon: PaintBucket },
                    { id: "brush", label: "Brush", Icon: Brush },
                    { id: "sparkle", label: "Magic Sparkle", Icon: WandSparkles },
                    { id: "eraser", label: "Eraser", Icon: Eraser },
                  ] as const
                ).map(({ id: tId, label, Icon }) => (
                  <button
                    key={tId}
                    type="button"
                    aria-pressed={tool === tId}
                    onClick={() => setTool(tId)}
                    className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium ${
                      tool === tId
                        ? "border-brass bg-brass/20 text-brass"
                        : "border-aurora/20 bg-glacier/70 text-frost/85"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {tool !== "bucket" && (
              <label className="flex flex-col gap-2 text-xs text-frost/85">
                <span className="caps text-[0.6rem] text-aurora">Brush Size ({brushSize}px)</span>
                <input
                  type="range"
                  min="4"
                  max="40"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="accent-brass"
                />
              </label>
            )}

            <div>
              <p className="caps text-[0.6rem] text-aurora">Holiday Swatches</p>
              <div className="mt-2 grid grid-cols-8 gap-2">
                {PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Select colour ${hex}`}
                    aria-pressed={color === hex}
                    onClick={() => setColor(hex)}
                    className={`h-9 w-full rounded-lg border-2 transition-transform ${
                      color === hex ? "scale-110 border-brass shadow-md" : "border-white/20"
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <ChallengePanel challenges={artChallenges} completedIds={completedChallenges} />
          </section>
        </main>
      )}
    </div>
  );
}
