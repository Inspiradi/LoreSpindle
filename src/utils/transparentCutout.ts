/**
 * Client-side border-connected alpha matting for solid-black-backdrop focal cutouts.
 * Removes ONLY outer pitch-black background pixels (plus a smooth anti-aliased
 * feather around glowing wisps & edges) while keeping interior dark details
 * (iron thorns, antique brass shadows) 100% solid and opaque.
 * Results are cached in-memory as transparent PNG Object URLs.
 */

const cutoutCache = new Map<string, string>();
const inFlightCache = new Map<string, Promise<string | null>>();

export function getCachedTransparentCutout(src: string): string | null {
  return cutoutCache.get(src) ?? null;
}

export function extractTransparentCutout(src: string): Promise<string | null> {
  if (!src) return Promise.resolve(null);
  const cached = cutoutCache.get(src);
  if (cached) return Promise.resolve(cached);

  const pending = inFlightCache.get(src);
  if (pending) return pending;

  const task = new Promise<string | null>((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, size, size);
        const imageData = ctx.getImageData(0, 0, size, size);
        const data = imageData.data;
        const total = size * size;

        // 1. Border-connected flood fill to identify pure outer backdrop
        const bgMask = new Uint8Array(total);
        const queue = new Int32Array(total);
        let head = 0;
        let tail = 0;

        const HARD_BG_MAX = 24; // pure black / near-black outer background

        const trySeed = (idx: number) => {
          if (bgMask[idx]) return;
          const p = idx * 4;
          const maxCh = Math.max(data[p], data[p + 1], data[p + 2]);
          if (maxCh <= HARD_BG_MAX) {
            bgMask[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < size; x++) {
          trySeed(x);
          trySeed((size - 1) * size + x);
        }
        for (let y = 0; y < size; y++) {
          trySeed(y * size);
          trySeed(y * size + (size - 1));
        }

        while (head < tail) {
          const idx = queue[head++];
          const x = idx % size;
          const y = (idx - x) / size;

          if (x > 0) trySeed(idx - 1);
          if (x < size - 1) trySeed(idx + 1);
          if (y > 0) trySeed(idx - size);
          if (y < size - 1) trySeed(idx + size);
        }

        // 2. Soft halo feather pass: gently expand 2 rings into semi-dark glow fringes
        // so wisps, embers, and luminous mist transition smoothly into transparency
        const SOFT_MAX = 72;
        const fringeMask = new Uint8Array(total);
        for (let i = 0; i < total; i++) {
          if (bgMask[i]) {
            data[i * 4 + 3] = 0;
            continue;
          }
          const x = i % size;
          const y = (i - x) / size;
          const touchesBg =
            (x > 0 && bgMask[i - 1]) ||
            (x < size - 1 && bgMask[i + 1]) ||
            (y > 0 && bgMask[i - size]) ||
            (y < size - 1 && bgMask[i + size]);

          if (touchesBg) {
            fringeMask[i] = 1;
          }
        }

        // Smooth alpha ramp for outer glowing pixels (and dark pocket gaps inside rings)
        for (let i = 0; i < total; i++) {
          if (bgMask[i]) continue;
          const p = i * 4;
          const r = data[p];
          const g = data[p + 1];
          const b = data[p + 2];
          const maxCh = Math.max(r, g, b);

          if (fringeMask[i] && maxCh < SOFT_MAX) {
            const t = Math.max(0, Math.min(1, (maxCh - 10) / (SOFT_MAX - 10)));
            data[p + 3] = Math.round(t * t * 255);
          } else if (maxCh <= 14) {
            // Pitch-black interior holes (e.g. gaps between sword & lotus or inside rings)
            data[p + 3] = 0;
          } else if (maxCh < 38) {
            // Soft translucent transition for dark glow pockets
            const t = (maxCh - 14) / 24;
            data[p + 3] = Math.round(t * 255);
          }
        }

        ctx.putImageData(imageData, 0, 0);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(null);
              return;
            }
            const url = URL.createObjectURL(blob);
            cutoutCache.set(src, url);
            resolve(url);
          },
          'image/png'
        );
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });

  inFlightCache.set(src, task);
  task.finally(() => {
    inFlightCache.delete(src);
  });
  return task;
}
