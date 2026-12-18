import * as THREE from "three";
import { SHOWCASE_COMMENTS } from "./types";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number
) {
  const words = text.split(" ");
  let line = "";
  let lineIdx = 0;

  for (let i = 0; i < words.length; i++) {
    const testLine = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, y + lineIdx * lineHeight);
      line = words[i];
      lineIdx++;
      if (lineIdx >= maxLines - 1) {
        let rest = [line, ...words.slice(i + 1)].join(" ");
        while (ctx.measureText(`${rest}...`).width > maxWidth && rest.length > 4) {
          rest = rest.slice(0, -1);
        }
        if (i < words.length - 1) rest = `${rest}...`;
        ctx.fillText(rest, x, y + lineIdx * lineHeight);
        return;
      }
    } else {
      line = testLine;
    }
  }
  if (line) {
    ctx.fillText(line, x, y + lineIdx * lineHeight);
  }
}

export function createCommentTapeTexture(maxAniso: number): THREE.CanvasTexture {
  const width = 1024;
  const height = 2048;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Crisp warm archival white ticket tape pops dramatically against obsidian studio stage
    ctx.fillStyle = "#FAFBFD";
    ctx.fillRect(0, 0, width, height);

    const edgeGradL = ctx.createLinearGradient(0, 0, 38, 0);
    edgeGradL.addColorStop(0, "rgba(9, 10, 15, 0.14)");
    edgeGradL.addColorStop(1, "rgba(9, 10, 15, 0)");
    ctx.fillStyle = edgeGradL;
    ctx.fillRect(0, 0, 38, height);

    const edgeGradR = ctx.createLinearGradient(width - 38, 0, width, 0);
    edgeGradR.addColorStop(0, "rgba(9, 10, 15, 0)");
    edgeGradR.addColorStop(1, "rgba(9, 10, 15, 0.14)");
    ctx.fillStyle = edgeGradR;
    ctx.fillRect(width - 38, 0, 38, height);

    const count = SHOWCASE_COMMENTS.length;
    const cardH = height / count;
    const padX = 58;

    for (let i = 0; i < count; i++) {
      const c = SHOWCASE_COMMENTS[i];
      const top = i * cardH;

      ctx.save();
      ctx.strokeStyle = "#CBD5E1";
      ctx.lineWidth = 2;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.moveTo(padX - 18, top + 1);
      ctx.lineTo(width - padX + 18, top + 1);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(10, top + 20, 12, 4);
      ctx.fillRect(width - 22, top + 20, 12, 4);

      ctx.fillStyle = c.sentimentTone;
      drawRoundedRect(ctx, 26, top + 34, 9, cardH - 68, 4.5);
      ctx.fill();

      const avX = padX + 34;
      const avY = top + 70;
      ctx.fillStyle = c.avatarBg;
      ctx.beginPath();
      ctx.arc(avX, avY, 30, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = c.avatarInk;
      ctx.font = "700 24px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(c.initials, avX, avY + 1);

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#0A0B0F";
      ctx.font = "700 30px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText(c.handle, avX + 48, top + 66);

      ctx.fillStyle = "#64748B";
      ctx.font = "500 22px 'Plus Jakarta Sans', system-ui, sans-serif";
      ctx.fillText(c.timestamp, avX + 48, top + 96);

      ctx.textAlign = "right";
      ctx.fillStyle = c.sentimentTone;
      ctx.font = "700 22px 'JetBrains Mono', monospace";
      const label = `${c.category.toUpperCase()}  ${Math.round(c.confidence * 100)}%`;
      ctx.fillText(label, width - padX, top + 68);

      ctx.fillStyle = "#64748B";
      ctx.font = "500 19px 'JetBrains Mono', monospace";
      ctx.fillText(c.sentiment.toUpperCase(), width - padX, top + 96);

      ctx.textAlign = "left";
      ctx.fillStyle = "#181C26";
      ctx.font = "500 32px 'Plus Jakarta Sans', system-ui, sans-serif";
      wrapText(ctx, c.text, padX, top + 162, width - padX * 2, 42, 2);

      const barY = top + cardH - 58;
      ctx.fillStyle = "#334155";
      ctx.font = "600 22px 'JetBrains Mono', monospace";
      ctx.fillText(`▲ ${c.likes} likes`, padX, barY + 12);

      const trackX = padX + 195;
      const trackW = width - padX - trackX - 180;
      ctx.fillStyle = "#E2E8F0";
      drawRoundedRect(ctx, trackX, barY - 2, trackW, 12, 6);
      ctx.fill();

      ctx.fillStyle = c.sentimentTone;
      drawRoundedRect(ctx, trackX, barY - 2, trackW * c.confidence, 12, 6);
      ctx.fill();

      const waveStart = width - padX - 140;
      for (let b = 0; b < 20; b++) {
        const seed = Math.sin((i + 1) * 12.7 + b * 1.9) * 0.5 + 0.5;
        const bw = b % 3 === 0 ? 4 : 2;
        const bh = 8 + Math.round(seed * 16);
        ctx.fillStyle = b % 5 === 0 ? c.sentimentTone : "#64748B";
        ctx.fillRect(waveStart + b * 7, barY + 12 - bh, bw, bh);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  texture.anisotropy = Math.min(8, Math.max(1, maxAniso));
  texture.needsUpdate = true;
  return texture;
}

export function createBrushedRollerTexture(
  baseHex: string,
  highlightHex: string,
  maxAniso: number
): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, width, 0);
    grad.addColorStop(0, baseHex);
    grad.addColorStop(0.5, highlightHex);
    grad.addColorStop(1, baseHex);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    for (let y = 0; y < height; y += 2) {
      const alpha = 0.04 + ((Math.sin(y * 0.9) + 1) * 0.5) * 0.06;
      ctx.fillStyle =
        y % 4 === 0
          ? `rgba(255,255,255,${alpha.toFixed(3)})`
          : `rgba(9,10,15,${(alpha * 0.9).toFixed(3)})`;
      ctx.fillRect(0, y, width, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = Math.min(8, Math.max(1, maxAniso));
  texture.needsUpdate = true;
  return texture;
}

export function createStudioBackdropGrid(maxAniso: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Deep refined obsidian studio canvas matching landing page seamlessly
    ctx.fillStyle = "#0D0F16";
    ctx.fillRect(0, 0, size, size);

    ctx.strokeStyle = "rgba(255, 255, 255, 0.042)";
    ctx.lineWidth = 1;
    const step = 64;
    for (let p = 0; p <= size; p += step) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Subtle precision crosshair dots at grid intersections
    ctx.fillStyle = "rgba(255, 82, 51, 0.22)";
    for (let x = 0; x <= size; x += step * 2) {
      for (let y = 0; y <= size; y += step * 2) {
        ctx.fillRect(x - 1, y - 1, 2, 2);
      }
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 6);
  texture.anisotropy = Math.min(8, Math.max(1, maxAniso));
  texture.needsUpdate = true;
  return texture;
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 0.62)");
    grad.addColorStop(0.55, "rgba(0, 0, 0, 0.24)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0.0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}
