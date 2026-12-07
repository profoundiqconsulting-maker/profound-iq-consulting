function parseNumber(value: string | null, fallback = 0): number {
  if (!value) return fallback;
  const match = value.match(/^[\d.]+/);
  return match ? parseFloat(match[0]) : fallback;
}

function parseFont(svgElement: SVGElement): string {
  const weight = svgElement.getAttribute("font-weight") || "400";
  const size = svgElement.getAttribute("font-size") || "12";
  const family = svgElement.getAttribute("font-family") || "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";
  return `${weight} ${size}px ${family}`;
}

function drawSvgElement(
  context: CanvasRenderingContext2D,
  element: Element,
  scale: number
): Promise<void> | void {
  const tag = element.tagName.toLowerCase();

  if (tag === "rect") {
    const x = parseNumber(element.getAttribute("x"), 0) * scale;
    const y = parseNumber(element.getAttribute("y"), 0) * scale;
    const w = parseNumber(element.getAttribute("width")) * scale;
    const h = parseNumber(element.getAttribute("height")) * scale;
    let fill = element.getAttribute("fill");
    const stroke = element.getAttribute("stroke");
    const strokeWidth = parseNumber(element.getAttribute("stroke-width"), 1) * scale;
    const opacity = parseNumber(element.getAttribute("opacity"), 1);

    // Gradient references (url(#...)) aren't supported; fall back to brand gold.
    if (fill && fill.startsWith("url(")) fill = "#c9a34e";

    if (fill) {
      context.save();
      context.globalAlpha = opacity;
      context.fillStyle = fill;
      context.fillRect(x, y, w, h);
      context.restore();
    }
    if (stroke) {
      context.save();
      context.globalAlpha = opacity;
      context.strokeStyle = stroke;
      context.lineWidth = strokeWidth;
      context.strokeRect(x, y, w, h);
      context.restore();
    }
    return;
  }

  if (tag === "line") {
    const x1 = parseNumber(element.getAttribute("x1"), 0) * scale;
    const y1 = parseNumber(element.getAttribute("y1"), 0) * scale;
    const x2 = parseNumber(element.getAttribute("x2"), 0) * scale;
    const y2 = parseNumber(element.getAttribute("y2"), 0) * scale;
    const stroke = element.getAttribute("stroke") || "#000000";
    const strokeWidth = parseNumber(element.getAttribute("stroke-width"), 1) * scale;

    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.strokeStyle = stroke;
    context.lineWidth = strokeWidth;
    context.stroke();
    return;
  }

  if (tag === "text") {
    const x = parseNumber(element.getAttribute("x"), 0) * scale;
    const y = parseNumber(element.getAttribute("y"), 0) * scale;
    const fill = element.getAttribute("fill") || "#000000";
    const font = parseFont(element as SVGElement);
    const textAnchor = element.getAttribute("text-anchor") || "start";
    const canvasAlign = textAnchor === "middle" ? "center" : textAnchor;
    const opacity = parseNumber(element.getAttribute("opacity"), 1);

    context.save();
    context.globalAlpha = opacity;
    context.font = font;
    context.fillStyle = fill;
    context.textAlign = canvasAlign as CanvasTextAlign;
    context.textBaseline = "alphabetic";

    const textContent = element.textContent ?? "";
    context.fillText(textContent, x, y);
    context.restore();
    return;
  }

  if (tag === "image") {
    const x = parseNumber(element.getAttribute("x"), 0) * scale;
    const y = parseNumber(element.getAttribute("y"), 0) * scale;
    const w = parseNumber(element.getAttribute("width"), 0) * scale;
    const h = parseNumber(element.getAttribute("height"), 0) * scale;
    const href = element.getAttribute("href") || element.getAttribute("xlink:href") || "";

    if (!href || w <= 0 || h <= 0) return;

    return new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        context.drawImage(img, x, y, w, h);
        resolve();
      };
      img.onerror = () => {
        resolve();
      };
      img.src = href;
    });
  }

  // Recurse into children (e.g., <svg> container, <g> groups)
  const children = Array.from(element.children);
  if (children.length > 0) {
    return Promise.all(children.map(child => drawSvgElement(context, child, scale))).then(() => undefined);
  }
}

export async function certificatePngBlob(
  svg: string,
  scale = 2
): Promise<Blob> {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const svgElement = doc.documentElement;

  const svgWidth = parseNumber(svgElement.getAttribute("width"), 1100);
  const svgHeight = parseNumber(svgElement.getAttribute("height"), 778);

  const canvas = document.createElement("canvas");
  canvas.width = svgWidth * scale;
  canvas.height = svgHeight * scale;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("PNG export is unavailable in this browser.");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);

  context.scale(scale, scale);

  await drawSvgElement(context, svgElement, 1);

  const pngBlob = await new Promise<Blob | null>(resolve =>
    canvas.toBlob(resolve, "image/png", 1)
  );
  if (!pngBlob) throw new Error("The certificate PNG could not be created.");
  return pngBlob;
}

export async function downloadCertificatePng(
  svg: string,
  filename: string,
  scale = 2
) {
  const pngBlob = await certificatePngBlob(svg, scale);
  const downloadUrl = URL.createObjectURL(pngBlob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = filename.endsWith(".png") ? filename : `${filename}.png`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
}
