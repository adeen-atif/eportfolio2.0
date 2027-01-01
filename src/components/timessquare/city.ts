/**
 * Draws the street and its buildings on one canvas. CSS gratings on large 3D
 * planes shimmer as they shrink, so windows here fade out before they get
 * small enough to alias.
 */

/** Must match the perspective set on .ts-stage. */
export const PERSPECTIVE = 900;

const NEAR = -780;
const COLUMN = 92;
const ROW = 84;
const LIT = ['#f7c65a', '#ffe7ad', '#7fa6ff'];
const UNLIT = '#1b2036';

/** Stable pseudo random in [0, 1), so a window keeps its light. */
const hash = (a: number, b: number, c: number) => {
  const n = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return n - Math.floor(n);
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

export interface CityView {
  width: number;
  height: number;
  camera: number;
  block: number;
  /** Light spilling on the road, as "r, g, b". */
  glow: string;
}

export function drawCity(ctx: CanvasRenderingContext2D, view: CityView) {
  const { width, height, camera, block, glow } = view;
  const cx = width / 2;
  const cy = height / 2;
  const wall = Math.max(width * 0.62, 420);
  const ground = height / 2;
  const far = block * 5;
  const scaleAt = (ahead: number) => PERSPECTIVE / (PERSPECTIVE + ahead);

  ctx.clearRect(0, 0, width, height);

  // Road
  ctx.fillStyle = '#0a0a10';
  ctx.fillRect(0, cy, width, cy);
  const spill = ctx.createRadialGradient(cx, cy, 0, cx, cy, height * 0.5);
  spill.addColorStop(0, `rgba(${glow}, 0.55)`);
  spill.addColorStop(1, `rgba(${glow}, 0)`);
  ctx.fillStyle = spill;
  ctx.fillRect(0, cy, width, cy);

  // Lane dashes
  const dash = block / 3;
  ctx.fillStyle = '#fff';
  for (let z = Math.floor((camera + NEAR) / dash) * dash; z < camera + 3000; z += dash) {
    const a = Math.max(z - camera, NEAR);
    const b = z + 130 - camera;
    if (b <= a) continue;
    const sa = scaleAt(a);
    const sb = scaleAt(b);
    ctx.globalAlpha = 0.35 * clamp01(1 - a / 3000);
    ctx.beginPath();
    ctx.moveTo(cx - 7 * sa, cy + ground * sa);
    ctx.lineTo(cx + 7 * sa, cy + ground * sa);
    ctx.lineTo(cx + 7 * sb, cy + ground * sb);
    ctx.lineTo(cx - 7 * sb, cy + ground * sb);
    ctx.fill();
  }

  // Buildings, far to near
  const first = Math.floor((camera + NEAR) / block);
  const last = Math.floor((camera + far) / block);
  for (let b = last; b >= first; b--) {
    for (const side of [-1, 1]) {
      const near = Math.max(b * block - camera, NEAR);
      const end = (b + 1) * block - camera;
      const sn = scaleAt(near);
      const se = scaleAt(end);
      const edge = cx + side * wall * se;
      // Entirely past the sides of the view
      if (side < 0 ? edge < 0 : edge > width) continue;

      const rows = 11 + Math.floor(hash(b, side, 1) * 8);
      const top = ground - rows * ROW - 40;

      // Fades in at the far end rather than appearing
      ctx.globalAlpha = clamp01((far - near) / block);
      ctx.fillStyle = hash(b, side, 2) > 0.5 ? '#0b0d16' : '#0e111d';
      ctx.beginPath();
      ctx.moveTo(cx + side * wall * sn, cy + ground * sn);
      ctx.lineTo(edge, cy + ground * se);
      ctx.lineTo(edge, cy + top * se);
      ctx.lineTo(cx + side * wall * sn, cy + top * sn);
      ctx.fill();

      const columns = Math.floor(block / COLUMN);
      for (let c = 0; c < columns; c++) {
        const z0 = b * block + c * COLUMN + 24 - camera;
        if (z0 < NEAR) continue;
        const s0 = scaleAt(z0);
        const s1 = scaleAt(z0 + COLUMN - 38);
        const x0 = cx + side * wall * s0;
        const x1 = cx + side * wall * s1;
        if (Math.max(x0, x1) < 0 || Math.min(x0, x1) > width) continue;

        const alpha =
          clamp01((Math.abs(x1 - x0) - 0.8) / 4) * clamp01(1 - z0 / far);
        if (alpha <= 0.02) continue;
        ctx.globalAlpha = alpha;

        for (let r = 0; r < rows; r++) {
          const y0 = top + 30 + r * ROW;
          if (cy + (y0 + 46) * s0 < 0) continue;
          const pick = hash(b * 50 + c, r, side);
          ctx.fillStyle = pick < 0.36 ? LIT[Math.floor(pick / 0.12)] : UNLIT;
          ctx.beginPath();
          ctx.moveTo(x0, cy + y0 * s0);
          ctx.lineTo(x1, cy + y0 * s1);
          ctx.lineTo(x1, cy + (y0 + 46) * s1);
          ctx.lineTo(x0, cy + (y0 + 46) * s0);
          ctx.fill();
        }
      }
    }
  }
  ctx.globalAlpha = 1;
}
