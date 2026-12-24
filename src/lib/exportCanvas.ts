const EXPORT_FONT_STYLE = `@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=Great+Vibes&display=swap');`;

export async function svgElementToPngDataUrl(
  svg: SVGSVGElement,
  width = 1200,
  height = 900,
  supersample = 2
): Promise<string> {
  try {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
  } catch {
    // ignore font API errors
  }

  const outW = Math.min(Math.round(width * supersample), 3200);
  const outH = Math.min(Math.round(height * supersample), 3200);

  const cloned = svg.cloneNode(true) as SVGSVGElement;
  cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  cloned.setAttribute("width", String(outW));
  cloned.setAttribute("height", String(outH));
  cloned.setAttribute("shape-rendering", "geometricPrecision");
  cloned.setAttribute("text-rendering", "geometricPrecision");

  const defs =
    cloned.querySelector("defs") ||
    cloned.insertBefore(document.createElementNS("http://www.w3.org/2000/svg", "defs"), cloned.firstChild);
  const styleEl = document.createElementNS("http://www.w3.org/2000/svg", "style");
  styleEl.textContent = EXPORT_FONT_STYLE;
  defs.appendChild(styleEl);

  const serialized = new XMLSerializer().serializeToString(cloned);
  const blob = new Blob([serialized], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error("Canvas context unavailable"));
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, outW, outH);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Failed to render SVG"));
    };
    img.src = url;
  });
}

export function triggerDownload(dataUrl: string, filename: string) {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
