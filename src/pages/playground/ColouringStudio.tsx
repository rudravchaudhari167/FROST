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

const W = 800;
const H = 600;
const FRAME = { x: 48, y: 32, w: 704, h: 536, r: 28 };
const INK = "#141824";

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

function lerpPt(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  t: number
): [number, number] {
  return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
}

function drawSparkStar(ctx: CanvasRenderingContext2D, cx: number, cy: number, r = 8) {
  ctx.save();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3 + Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(cx - Math.cos(a) * r, cy - Math.sin(a) * r);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();
}

function drawTemplate(ctx: CanvasRenderingContext2D, template: TemplateId) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(FRAME.x, FRAME.y, FRAME.w, FRAME.h, FRAME.r);
  ctx.clip();

  ctx.strokeStyle = INK;
  ctx.fillStyle = "#ffffff";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  const frameBottom = FRAME.y + FRAME.h;
  const frameRight = FRAME.x + FRAME.w;

  if (template === "santa") {
    [
      [112, 130], [108, 290], [688, 225], [688, 360],
    ].forEach(([sx, sy]) => drawSparkStar(ctx, sx, sy, 8));

    // Coat & shoulders anchored to bottom frame edge
    ctx.beginPath();
    ctx.moveTo(160, frameBottom);
    ctx.quadraticCurveTo(175, 395, 400, 390);
    ctx.quadraticCurveTo(625, 395, 640, frameBottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleeve seams anchored cleanly from exact Bezier coat edge to bottom
    ctx.beginPath();
    ctx.moveTo(227, 437);
    ctx.lineTo(222, frameBottom);
    ctx.moveTo(573, 437);
    ctx.lineTo(578, frameBottom);
    ctx.stroke();

    // Belt + Buckle
    ctx.beginPath();
    ctx.rect(225, 488, 350, 40);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(354, 472, 92, 72, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(376, 490, 48, 36, 4);
    ctx.fill();
    ctx.stroke();

    // Rounded Beard
    ctx.beginPath();
    ctx.moveTo(268, 240);
    ctx.bezierCurveTo(255, 375, 315, 445, 400, 445);
    ctx.bezierCurveTo(485, 445, 545, 375, 532, 240);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Face oval
    ctx.beginPath();
    ctx.ellipse(400, 232, 124, 84, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes, Rosy Cheeks, Round Nose
    [
      [352, 212, 14],
      [448, 212, 14],
      [314, 244, 17],
      [486, 244, 17],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Nose
    ctx.beginPath();
    ctx.arc(400, 236, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Symmetrical Moustache
    ctx.beginPath();
    ctx.ellipse(354, 266, 48, 20, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(446, 266, 48, 20, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Smile
    ctx.beginPath();
    ctx.arc(400, 306, 34, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Santa Hat Body
    ctx.beginPath();
    ctx.moveTo(270, 158);
    ctx.quadraticCurveTo(400, 38, 544, 128);
    ctx.quadraticCurveTo(582, 152, 596, 178);
    ctx.lineTo(270, 168);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fluffy Brim
    ctx.beginPath();
    ctx.roundRect(248, 146, 304, 48, 24);
    ctx.fill();
    ctx.stroke();

    // Pom-pom
    ctx.beginPath();
    ctx.arc(598, 172, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (template === "reindeer") {
    [
      [400, 92], [115, 345], [685, 345], [140, 485], [660, 485],
    ].forEach(([sx, sy]) => drawSparkStar(ctx, sx, sy, 8));

    // Neck anchored cleanly to bottom frame
    ctx.beginPath();
    ctx.rect(325, 420, 150, frameBottom - 420);
    ctx.fill();
    ctx.stroke();

    // Smooth Symmetrical Antlers
    [1, -1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(400 + dir * 56, 184);
      ctx.quadraticCurveTo(400 + dir * 75, 118, 400 + dir * 94, 72);
      ctx.quadraticCurveTo(400 + dir * 108, 66, 400 + dir * 116, 80);
      ctx.lineTo(400 + dir * 104, 128);
      ctx.lineTo(400 + dir * 144, 92);
      ctx.quadraticCurveTo(400 + dir * 160, 92, 400 + dir * 162, 110);
      ctx.lineTo(400 + dir * 118, 172);
      ctx.lineTo(400 + dir * 154, 152);
      ctx.quadraticCurveTo(400 + dir * 168, 158, 400 + dir * 162, 174);
      ctx.lineTo(400 + dir * 92, 224);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Ears
    [
      [252, 252, -0.32],
      [548, 252, 0.32],
    ].forEach(([ex, ey, rot]) => {
      ctx.beginPath();
      ctx.ellipse(ex, ey, 58, 22, rot, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Head
    ctx.beginPath();
    ctx.ellipse(400, 310, 112, 132, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Muzzle
    ctx.beginPath();
    ctx.ellipse(400, 370, 92, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes
    [350, 450].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, 272, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(ex, 272, 7, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
    });

    // Rudolph Nose
    ctx.beginPath();
    ctx.arc(400, 344, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Smile
    ctx.beginPath();
    ctx.arc(400, 386, 36, 0.16 * Math.PI, 0.84 * Math.PI);
    ctx.stroke();

    // Scarf Collar + Hanging Tail
    ctx.beginPath();
    ctx.roundRect(288, 444, 224, 46, 20);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(420, 490, 56, frameBottom - 490);
    ctx.fill();
    ctx.stroke();
  } else if (template === "snowman") {
    [
      [115, 112], [235, 295], [565, 295], [680, 405],
    ].forEach(([sx, sy]) => drawSparkStar(ctx, sx, sy, 8));

    // Proper Crescent Moon (closed)
    ctx.beginPath();
    ctx.arc(640, 128, 42, -0.45 * Math.PI, 0.72 * Math.PI);
    ctx.arc(660, 116, 34, 0.65 * Math.PI, -0.45 * Math.PI, true);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snow Horizon spanning full frame width
    ctx.beginPath();
    ctx.moveTo(FRAME.x, 456);
    ctx.quadraticCurveTo(400, 418, frameRight, 456);
    ctx.stroke();

    // Left Mini Pine Tree anchored cleanly onto the snow hill
    ctx.beginPath();
    ctx.rect(147, 414, 16, 32);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(155, 312);
    ctx.lineTo(106, 418);
    ctx.lineTo(204, 418);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Arms + Mittens (drawn behind torso)
    ctx.beginPath();
    ctx.moveTo(332, 286);
    ctx.lineTo(192, 226);
    ctx.lineTo(184, 240);
    ctx.lineTo(324, 302);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(468, 286);
    ctx.lineTo(608, 226);
    ctx.lineTo(616, 240);
    ctx.lineTo(476, 302);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    [182, 618].forEach((mx) => {
      ctx.beginPath();
      ctx.arc(mx, 224, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Snowballs
    [
      [400, 434, 96],
      [400, 294, 72],
      [400, 184, 48],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Top Hat + Ribbon
    ctx.beginPath();
    ctx.rect(356, 70, 88, 64);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.rect(356, 114, 88, 20);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(334, 132, 132, 18, 6);
    ctx.fill();
    ctx.stroke();

    // Scarf
    ctx.beginPath();
    ctx.rect(424, 242, 32, 72);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(348, 220, 104, 24, 10);
    ctx.fill();
    ctx.stroke();

    // Eyes & Buttons
    [382, 418].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, 174, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = INK;
      ctx.fill();
      ctx.fillStyle = "#ffffff";
    });
    [282, 320, 412, 452].forEach((by) => {
      ctx.beginPath();
      ctx.arc(400, by, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Carrot Nose
    ctx.beginPath();
    ctx.moveTo(400, 184);
    ctx.lineTo(466, 194);
    ctx.lineTo(400, 204);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (template === "tree") {
    [
      [115, 125], [105, 295], [685, 130], [692, 295],
    ].forEach(([sx, sy]) => drawSparkStar(ctx, sx, sy, 8));

    // Snow Ground spanning full frame width
    ctx.beginPath();
    ctx.moveTo(FRAME.x, 512);
    ctx.lineTo(frameRight, 512);
    ctx.stroke();

    // Trunk
    ctx.beginPath();
    ctx.rect(368, 444, 64, 68);
    ctx.fill();
    ctx.stroke();

    // Three Overlapping Tree Tiers (bottom -> middle -> top)
    const tiers: Array<[number, number, number, number, number, number]> = [
      [400, 300, 185, 446, 615, 446],
      [400, 200, 240, 344, 560, 344],
      [400, 122, 295, 242, 505, 242],
    ];
    tiers.forEach(([x1, y1, x2, y2, x3, y3]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Exact slope-snapped garland bands dividing the tiers cleanly
    const drawGarland = (
      x1: number,
      y1: number,
      x2: number,
      y2: number,
      x3: number,
      y3: number,
      tL: number,
      tR: number
    ) => {
      const [lx, ly] = lerpPt(x1, y1, x2, y2, tL);
      const [rx, ry] = lerpPt(x1, y1, x3, y3, tR);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.quadraticCurveTo((lx + rx) / 2, (ly + ry) / 2 + 24, rx, ry);
      ctx.stroke();
    };
    drawGarland(...tiers[2], 0.85, 0.72);
    drawGarland(...tiers[1], 0.86, 0.74);
    drawGarland(...tiers[0], 0.86, 0.74);

    // 5-Point Star Topper sitting flush on peak
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 42 : 17;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const px = 400 + Math.cos(a) * r;
      const py = 96 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Baubles centered cleanly inside tier areas
    [
      [392, 186], [352, 276], [442, 272], [320, 384], [406, 376], [486, 388],
    ].forEach(([bx, by]) => {
      ctx.beginPath();
      ctx.arc(bx, by, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Wrapped Presents sitting squarely on ground line y = 512
    [
      [118, 444, 128, 68],
      [482, 466, 84, 46],
      [584, 448, 118, 64],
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
    ].forEach(([sx, sy]) => drawSparkStar(ctx, sx, sy, 8));

    // Snow ground spanning full frame
    ctx.beginPath();
    ctx.moveTo(FRAME.x, 496);
    ctx.lineTo(frameRight, 496);
    ctx.stroke();

    // Chimney + Cap
    ctx.beginPath();
    ctx.rect(520, 108, 62, 118);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(510, 96, 82, 22, 10);
    ctx.fill();
    ctx.stroke();

    // Main Walls resting on y = 496
    ctx.beginPath();
    ctx.rect(180, 266, 440, 230);
    ctx.fill();
    ctx.stroke();

    // Roof Triangle
    ctx.beginPath();
    ctx.moveTo(136, 272);
    ctx.lineTo(400, 94);
    ctx.lineTo(664, 272);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Closed Scalloped Roof Icing Eaves Band
    ctx.beginPath();
    ctx.moveTo(136, 272);
    ctx.lineTo(664, 272);
    for (let x = 664; x > 136; x -= 48) {
      const nextX = Math.max(136, x - 48);
      const midX = (x + nextX) / 2;
      ctx.quadraticCurveTo(midX, 304, nextX, 272);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roof Smarties
    [
      [400, 158], [345, 198], [455, 198], [295, 240], [400, 234], [505, 240],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Windows
    [225, 490].forEach((wx) => {
      ctx.beginPath();
      ctx.rect(wx, 330, 84, 76);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 42, 330);
      ctx.lineTo(wx + 42, 406);
      ctx.moveTo(wx, 368);
      ctx.lineTo(wx + 84, 368);
      ctx.stroke();
    });

    // Arched Door resting on y = 496
    ctx.beginPath();
    ctx.moveTo(352, 496);
    ctx.lineTo(352, 415);
    ctx.arc(400, 415, 48, Math.PI, 0);
    ctx.lineTo(448, 496);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(428, 435, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Closed J-shaped Candy Canes on left & right walls
    [194, 574].forEach((cx) => {
      ctx.beginPath();
      ctx.moveTo(cx, 378);
      ctx.arc(cx + 18, 378, 18, Math.PI, 0);
      ctx.lineTo(cx + 36, 496);
      ctx.lineTo(cx + 22, 496);
      ctx.lineTo(cx + 22, 378);
      ctx.arc(cx + 18, 378, 4, 0, Math.PI, true);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Gumdrop domes on ground strip
    [225, 315, 485, 575].forEach((gx) => {
      ctx.beginPath();
      ctx.arc(gx, 542, 22, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  } else if (template === "cottage") {
    [
      [255, 88], [390, 72], [512, 108], [675, 195],
    ].forEach(([sx, sy]) => drawSparkStar(ctx, sx, sy, 8));

    // Full Moon + Chimney Smoke
    ctx.beginPath();
    ctx.arc(140, 118, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(608, 170, 56, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rolling Snow Horizon spanning full frame width
    ctx.beginPath();
    ctx.moveTo(FRAME.x, 345);
    ctx.quadraticCurveTo(400, 308, frameRight, 345);
    ctx.stroke();

    // Side Pine Trees with trunks
    [135, 665].forEach((tx) => {
      ctx.beginPath();
      ctx.rect(tx - 10, 466, 20, 24);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx, 330);
      ctx.lineTo(tx - 54, 466);
      ctx.lineTo(tx + 54, 466);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Chimney
    ctx.beginPath();
    ctx.rect(505, 195, 42, 85);
    ctx.fill();
    ctx.stroke();

    // Walls
    ctx.beginPath();
    ctx.rect(235, 296, 330, 194);
    ctx.fill();
    ctx.stroke();

    // Curved Front Path spanning cleanly to bottom frame
    ctx.beginPath();
    ctx.moveTo(352, 490);
    ctx.quadraticCurveTo(335, 535, 300, frameBottom);
    ctx.lineTo(500, frameBottom);
    ctx.quadraticCurveTo(465, 535, 448, 490);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roof + Closed Snow Eaves
    ctx.beginPath();
    ctx.moveTo(190, 302);
    ctx.lineTo(400, 152);
    ctx.lineTo(610, 302);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(190, 302);
    ctx.lineTo(610, 302);
    for (let x = 610; x > 190; x -= 42) {
      const nextX = Math.max(190, x - 42);
      ctx.quadraticCurveTo((x + nextX) / 2, 326, nextX, 302);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Attic Circle Window
    ctx.beginPath();
    ctx.arc(400, 232, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Windows
    [272, 462].forEach((wx) => {
      ctx.beginPath();
      ctx.rect(wx, 352, 66, 62);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wx + 33, 352);
      ctx.lineTo(wx + 33, 414);
      ctx.moveTo(wx, 383);
      ctx.lineTo(wx + 66, 383);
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
    ].forEach(([sx, sy]) => drawSparkStar(ctx, sx, sy, 8));

    // Sun / Full Moon
    ctx.beginPath();
    ctx.arc(572, 112, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mountains with exact edge connections to frame left (48) & frame right (752)
    const mPts: Array<[number, number]> = [
      [FRAME.x, 315],
      [175, 112],
      [310, 255],
      [435, 96],
      [545, 226],
      [665, 112],
      [frameRight, 260],
    ];
    ctx.beginPath();
    ctx.moveTo(FRAME.x, 356);
    mPts.forEach(([px, py]) => ctx.lineTo(px, py));
    ctx.lineTo(frameRight, 356);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Exact flush Snow Caps computed with lerp along each peak's two slopes!
    const drawSnowCap = (
      lx: number,
      ly: number,
      px: number,
      py: number,
      rx: number,
      ry: number,
      ratio: number
    ) => {
      const [clx, cly] = lerpPt(px, py, lx, ly, ratio);
      const [crx, cry] = lerpPt(px, py, rx, ry, ratio);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(clx, cly);
      ctx.lineTo(crx, cry);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    };
    drawSnowCap(...mPts[0], ...mPts[1], ...mPts[2], 0.34);
    drawSnowCap(...mPts[2], ...mPts[3], ...mPts[4], 0.36);
    drawSnowCap(...mPts[4], ...mPts[5], ...mPts[6], 0.36);

    // Snow Horizon spanning cleanly left -> right
    ctx.beginPath();
    ctx.moveTo(FRAME.x, 356);
    ctx.quadraticCurveTo(400, 314, frameRight, 356);
    ctx.lineTo(frameRight, frameBottom);
    ctx.lineTo(FRAME.x, frameBottom);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Frozen Skating Pond
    ctx.beginPath();
    ctx.ellipse(400, 472, 232, 66, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pine Trees flanking pond with trunks
    [
      [105, 412, 0.9],
      [182, 404, 0.78],
      [595, 406, 0.78],
      [665, 414, 0.92],
    ].forEach(([tx, ty, sc]) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.rect(-8, -2, 16, 18);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -104);
      ctx.lineTo(-42, 0);
      ctx.lineTo(42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });

    // Little Skater on Pond (all body parts closed cleanly!)
    // Arms & Legs behind torso
    ctx.beginPath();
    ctx.moveTo(384, 424);
    ctx.lineTo(352, 444);
    ctx.moveTo(416, 424);
    ctx.lineTo(448, 444);
    ctx.moveTo(389, 468);
    ctx.lineTo(383, 494);
    ctx.moveTo(411, 468);
    ctx.lineTo(417, 494);
    ctx.stroke();
    // Skates
    ctx.beginPath();
    ctx.moveTo(372, 496);
    ctx.lineTo(391, 496);
    ctx.moveTo(409, 496);
    ctx.lineTo(428, 496);
    ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.arc(400, 394, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Coat
    ctx.beginPath();
    ctx.moveTo(384, 414);
    ctx.lineTo(416, 414);
    ctx.lineTo(426, 468);
    ctx.lineTo(374, 468);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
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
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();

  // Crisp Outer Rounded Card Frame on top
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(FRAME.x, FRAME.y, FRAME.w, FRAME.h, FRAME.r);
  ctx.stroke();
}

function buildTemplateLayers(template: TemplateId): {
  inkCanvas: HTMLCanvasElement;
  inkMask: Uint8Array;
} {
  const refCanvas = document.createElement("canvas");
  refCanvas.width = W;
  refCanvas.height = H;
  const refCtx = refCanvas.getContext("2d")!;
  drawTemplate(refCtx, template);

  const src = refCtx.getImageData(0, 0, W, H);
  const sd = src.data;

  const inkCanvas = document.createElement("canvas");
  inkCanvas.width = W;
  inkCanvas.height = H;
  const inkCtx = inkCanvas.getContext("2d")!;
  const inkImg = inkCtx.createImageData(W, H);
  const id = inkImg.data;
  const inkMask = new Uint8Array(W * H);

  for (let p = 0; p < W * H; p++) {
    const i = p * 4;
    const luma = (sd[i] + sd[i + 1] + sd[i + 2]) / 3;
    const darkness = Math.max(0, 255 - luma);
    if (darkness >= 115) {
      inkMask[p] = 1;
    }
    if (darkness > 14) {
      id[i] = 20;
      id[i + 1] = 24;
      id[i + 2] = 36;
      id[i + 3] = Math.min(255, Math.round(darkness * 1.15));
    } else {
      id[i + 3] = 0;
    }
  }
  inkCtx.putImageData(inkImg, 0, 0);
  return { inkCanvas, inkMask };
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

function floodFill(
  ctx: CanvasRenderingContext2D,
  inkMask: Uint8Array,
  startX: number,
  startY: number,
  fillHex: string
) {
  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  if (sx < 0 || sy < 0 || sx >= W || sy >= H) return;

  // Don't fill right on top of a line border
  if (inkMask[sy * W + sx] === 1) return;

  const img = ctx.getImageData(0, 0, W, H);
  const d = img.data;
  const idx0 = (sy * W + sx) * 4;
  const sr = d[idx0];
  const sg = d[idx0 + 1];
  const sb = d[idx0 + 2];

  const [fr, fg, fb] = hexToRgb(fillHex);
  if (Math.abs(sr - fr) < 6 && Math.abs(sg - fg) < 6 && Math.abs(sb - fb) < 6) return;

  const matchesStart = (i: number) =>
    Math.abs(d[i] - sr) < 32 && Math.abs(d[i + 1] - sg) < 32 && Math.abs(d[i + 2] - sb) < 32;

  const stack = [sx, sy];
  const visited = new Uint8Array(W * H);
  const filledPixels: number[] = [];

  while (stack.length > 0) {
    const y = stack.pop()!;
    const x = stack.pop()!;
    const p = y * W + x;
    if (visited[p] || inkMask[p] === 1) continue;
    const i = p * 4;
    if (!matchesStart(i)) continue;

    visited[p] = 1;
    filledPixels.push(p);
    d[i] = fr;
    d[i + 1] = fg;
    d[i + 2] = fb;
    d[i + 3] = 255;

    if (x > 0) stack.push(x - 1, y);
    if (x < W - 1) stack.push(x + 1, y);
    if (y > 0) stack.push(x, y - 1);
    if (y < H - 1) stack.push(x, y + 1);
  }

  // Seal anti-aliased fringe immediately under the top ink layer (zero white halo!)
  for (let k = 0; k < filledPixels.length; k++) {
    const p = filledPixels[k];
    const x = p % W;
    const y = (p - x) / W;
    const neighbors = [
      x > 0 ? p - 1 : -1,
      x < W - 1 ? p + 1 : -1,
      y > 0 ? p - W : -1,
      y < H - 1 ? p + W : -1,
    ];
    for (const np of neighbors) {
      if (np >= 0 && inkMask[np] === 1) {
        const ni = np * 4;
        d[ni] = fr;
        d[ni + 1] = fg;
        d[ni + 2] = fb;
        d[ni + 3] = 255;
      }
    }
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
  const paintCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inkCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const inkMaskRef = useRef<Uint8Array>(new Uint8Array(W * H));
  const undoStack = useRef<ImageData[]>([]);
  const drawing = useRef(false);

  const artChallenges = ALL_CHALLENGES.filter((c) => c.workshop === "Art Studio");

  useEffect(() => {
    document.title = "Art Studio · Colouring · FROST";
  }, []);

  const syncDisplay = useCallback(() => {
    const display = canvasRef.current?.getContext("2d");
    const paintCanvas = paintCanvasRef.current;
    const inkCanvas = inkCanvasRef.current;
    if (!display || !paintCanvas) return;

    display.fillStyle = "#ffffff";
    display.fillRect(0, 0, W, H);
    display.drawImage(paintCanvas, 0, 0);
    if (inkCanvas) {
      display.drawImage(inkCanvas, 0, 0);
    }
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
    const pCtx = paintCanvasRef.current?.getContext("2d");
    if (!pCtx) return;
    undoStack.current = [...undoStack.current.slice(-14), pCtx.getImageData(0, 0, W, H)];
  }, []);

  useEffect(() => {
    if (stage !== "paint") return;

    if (!paintCanvasRef.current) {
      const pc = document.createElement("canvas");
      pc.width = W;
      pc.height = H;
      paintCanvasRef.current = pc;
    }

    const paintCtx = paintCanvasRef.current.getContext("2d")!;
    const { inkCanvas, inkMask } = buildTemplateLayers(template);
    inkCanvasRef.current = inkCanvas;
    inkMaskRef.current = inkMask;

    paintCtx.fillStyle = "#ffffff";
    paintCtx.fillRect(0, 0, W, H);

    if (existing?.thumbnail && existing.data?.template === template) {
      const img = new Image();
      img.onload = () => {
        paintCtx.drawImage(img, 0, 0, W, H);
        syncDisplay();
      };
      img.src = existing.thumbnail;
    } else {
      syncDisplay();
    }
    undoStack.current = [];
  }, [stage, template, existing, syncDisplay]);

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
    const pCtx = paintCanvasRef.current?.getContext("2d");
    if (!pCtx) return;
    const { x, y } = getCoords(e);
    pushUndo();

    const nextColors = usedColors.includes(color) ? usedColors : [...usedColors, color];
    if (nextColors.length !== usedColors.length) setUsedColors(nextColors);

    if (tool === "bucket") {
      floodFill(pCtx, inkMaskRef.current, x, y, color);
      syncDisplay();
      const nextBucket = bucketCount + 1;
      setBucketCount(nextBucket);
      checkArtChallenges(nextColors, nextBucket);
      frostAudio.playTone("pop");
      return;
    }
    checkArtChallenges(nextColors, bucketCount);

    drawing.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    pCtx.beginPath();
    pCtx.moveTo(x, y);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const pCtx = paintCanvasRef.current?.getContext("2d");
    if (!pCtx) return;
    const { x, y } = getCoords(e);

    if (tool === "sparkle") {
      for (let i = 0; i < 4; i++) {
        const ox = x + (Math.random() - 0.5) * brushSize * 2.2;
        const oy = y + (Math.random() - 0.5) * brushSize * 2.2;
        pCtx.fillStyle = PALETTE[Math.floor(Math.random() * 12)];
        pCtx.beginPath();
        pCtx.arc(ox, oy, 2 + Math.random() * 3.5, 0, Math.PI * 2);
        pCtx.fill();
      }
      syncDisplay();
      return;
    }

    pCtx.lineTo(x, y);
    pCtx.strokeStyle = tool === "eraser" ? "#ffffff" : color;
    pCtx.lineWidth = brushSize;
    pCtx.lineCap = "round";
    pCtx.lineJoin = "round";
    pCtx.stroke();
    syncDisplay();
  };

  const handlePointerUp = () => {
    drawing.current = false;
  };

  const handleUndo = () => {
    const pCtx = paintCanvasRef.current?.getContext("2d");
    if (!pCtx || undoStack.current.length === 0) return;
    const prev = undoStack.current.pop()!;
    pCtx.putImageData(prev, 0, 0);
    syncDisplay();
  };

  const handleReset = () => {
    const pCtx = paintCanvasRef.current?.getContext("2d");
    if (!pCtx) return;
    pushUndo();
    pCtx.fillStyle = "#ffffff";
    pCtx.fillRect(0, 0, W, H);
    syncDisplay();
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
    const out = document.createElement("canvas");
    out.width = W * 2;
    out.height = H * 2;
    const oCtx = out.getContext("2d");
    if (!oCtx) return;
    oCtx.imageSmoothingEnabled = true;
    oCtx.imageSmoothingQuality = "high";
    oCtx.drawImage(canvasRef.current, 0, 0, out.width, out.height);
    triggerDownload(out.toDataURL("image/png"), `${title || "frost-art"}.png`);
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
                  onClick={handleReset}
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
                width={W}
                height={H}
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
