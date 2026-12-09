import { CONFIG } from './config';
import { placeInCell, placeOnCanvas, sharedScale } from './compose';
import type { Frame, Sliced } from './process';

/**
 * Sheets drawn as edits of another sheet (pack 27: the heroes with their weapons taken out) must line up with it,
 * or a weapon placed in the hand lands beside it. Trimming and centring each edited pose on its own would move the
 * body (the original's box included the sword). So every piece reuses the transform the same pose of the original
 * got: the original's scale, and its offset on the canvas, applied from where the original pose started on the raw
 * sheet. The edits keep the canvas, so a raw pixel means the same place on both.
 */
export async function placeMatched(item: Sliced, all: Sliced[], add: (frame: Frame) => void): Promise<boolean> {
  const { entry, pieces, ids, result } = item;
  const ref = all.find((other) => other.entry.baseId === entry.matchSheet);
  const target = entry.finalSize;
  const scale = ref?.result.scale ?? null;
  if (!ref || scale === null || !target || ref.pieces.length !== pieces.length || pieces.length === 0) {
    result.warnings.push(`could not line up with ${entry.matchSheet ?? '?'} (missing, unscaled or a different pose count) — placed on its own`);
    const w = target?.width ?? 256;
    const h = target?.height ?? w;
    const fit = scale ?? sharedScale(pieces.map((p) => p.raster), w, h);
    for (const piece of pieces) {
      const raster = await placeOnCanvas(piece.raster, fit, w, h, 'bottom', CONFIG.resizeKernel, false);
      add({ id: ids[piece.index] ?? `${entry.baseId}_${piece.index}`, raster, anchor: 'bottom', blend: 'normal', placeholder: false });
    }
    return false;
  }
  const canvasW = target.width;
  const canvasH = target.height ?? target.width;
  result.scale = scale;
  result.method += ` (lined up with ${ref.entry.file})`;
  for (const piece of pieces) {
    const own = ref.pieces[piece.index];
    if (!own) continue;
    // The same left/top the original pose was drawn at (compose.placeOnCanvas, bottom anchor).
    const w = Math.max(1, Math.min(canvasW, Math.round(own.raster.width * scale)));
    const h = Math.max(1, Math.min(canvasH, Math.round(own.raster.height * scale)));
    const left = Math.floor((canvasW - w) / 2);
    const top = canvasH - h;
    const offsetX = piece.box.x0 - own.box.x0 + left / scale;
    const offsetY = piece.box.y0 - own.box.y0 + top / scale;
    const raster = await placeInCell(piece.raster, scale, offsetX, offsetY, canvasW, canvasH, CONFIG.resizeKernel, false);
    add({ id: ids[piece.index] ?? `${entry.baseId}_${piece.index}`, raster, anchor: 'bottom', blend: 'normal', placeholder: false });
  }
  return true;
}
