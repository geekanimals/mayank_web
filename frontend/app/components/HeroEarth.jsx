"use client";

import { useEffect, useRef } from "react";

/*
  Hero scene, in three layers:
    1. hero-bg     — the wonders of the world, clouds and land (made in Google Flow, Earth removed)
    2. the Earth   — a real photo of the Earth (NASA, public domain) drawn as a sphere on a canvas,
                     slowly turning, never stopping
    3. hero-crowd  — the crowd of people from the same Flow image, in front of the Earth
  The Earth's place and size match where it stood in the original Flow image.
  It pauses when off-screen and stays still for people who prefer reduced motion.
*/

const TEXTURE = "/earth-texture.jpg";
const SPIN_SECONDS = 70; // one full turn
const TILT = (14 * Math.PI) / 180; // seen a little from above the equator
const START = 0.6; // opening view: Africa and Europe
const CW = 512, CH = 256; // cloud layer resolution

/* Soft, swirling cloud cover drawn over the photo (wraps around the globe), made once */
function makeClouds() {
  let seed = 2047;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  const octave = (cells) => {
    const gw = cells, gh = Math.max(2, Math.round(cells * 0.9)); // more rows than a 2:1 map needs → long, thin streaks
    const g = new Float32Array(gw * (gh + 1)).map(() => rnd());
    return (x, y) => {
      const fx = (x / CW) * gw, fy = (y / CH) * gh;
      const x0 = Math.floor(fx), y0 = Math.floor(fy);
      const tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const at = (ix, iy) => g[(((ix % gw) + gw) % gw) + Math.min(gh, iy) * gw];
      const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
      const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
      return a + (b - a) * sy;
    };
  };
  const oct = [10, 20, 40, 80, 160].map(octave);
  const wts = [0.24, 0.3, 0.24, 0.14, 0.08];
  const out = new Uint8Array(CW * CH);
  for (let y = 0; y < CH; y++) {
    const lat = (0.5 - (y + 0.5) / CH) * Math.PI;
    // more cloud near the equator and the stormy mid-latitudes, less over the subtropics
    const band = 0.62 + 0.12 * Math.cos(lat * 6) + 0.04 * Math.cos(lat * 2);
    for (let x = 0; x < CW; x++) {
      // a little sideways swirl
      const wx = x + 14 * Math.sin((y / CH) * Math.PI * 7 + x / 40);
      let n = 0;
      for (let o = 0; o < oct.length; o++) n += oct[o](wx, y) * wts[o];
      n = n * band;
      const a = Math.max(0, Math.min(1, (n - 0.27) / 0.16));
      out[y * CW + x] = Math.round(a * a * (3 - 2 * a) * 175);
    }
  }
  return out;
}

function prepareSphere(n, W, H) {
  const r = n / 2;
  const L = [-0.32, 0.3, 0.9]; // sunlight from the front-left, like the scene
  const ll = Math.hypot(...L);
  const lx = L[0] / ll, ly = L[1] / ll, lz = L[2] / ll;
  const sT = Math.sin(TILT), cT = Math.cos(TILT);
  const idx = [], col = [], row = [], ccol = [], crow = [], shade = [], atm = [], alpha = [];
  for (let py = 0; py < n; py++) {
    for (let px = 0; px < n; px++) {
      const x = (px + 0.5 - r) / r;
      const y = (r - py - 0.5) / r;
      const d2 = x * x + y * y;
      const d = Math.sqrt(d2);
      if (d > 1 + 1 / r) continue;
      const z = Math.sqrt(Math.max(0, 1 - d2));
      const wy = y * cT + z * sT;
      const wz = -y * sT + z * cT;
      const lat = Math.asin(Math.max(-1, Math.min(1, wy)));
      const lon = Math.atan2(x, wz);
      idx.push(py * n + px);
      col.push(((lon + Math.PI) / (2 * Math.PI)) * W);
      row.push(Math.min(H - 1, Math.floor(((Math.PI / 2 - lat) / Math.PI) * H)) * W);
      ccol.push(((lon + Math.PI) / (2 * Math.PI)) * CW);
      crow.push(Math.min(CH - 1, Math.floor(((Math.PI / 2 - lat) / Math.PI) * CH)) * CW);
      const lambert = Math.max(0, x * lx + y * ly + z * lz);
      shade.push((0.55 + 0.75 * Math.pow(lambert, 0.85)) * (0.86 + 0.2 * z));
      atm.push(Math.pow(1 - z, 2.6) * 0.45);
      alpha.push(Math.max(0, Math.min(1, (1 - d) * r + 0.5)));
    }
  }
  return {
    idx: Int32Array.from(idx),
    col: Float32Array.from(col),
    row: Int32Array.from(row),
    ccol: Float32Array.from(ccol),
    crow: Int32Array.from(crow),
    shade: Float32Array.from(shade),
    atm: Float32Array.from(atm),
    alpha: Uint8Array.from(alpha.map((a) => Math.round(a * 255))),
  };
}

function useEarth(canvasRef) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let tex = null, W = 0, H = 0, sphere = null, img = null, out = null, clouds = null;
    let raf = 0, visible = true, last = 0, alive = true;
    const t0 = performance.now();

    const resize = () => {
      if (!tex) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const n = Math.max(64, Math.round(canvas.clientWidth * dpr));
      canvas.width = n;
      canvas.height = n;
      sphere = prepareSphere(n, W, H);
      img = ctx.createImageData(n, n);
      out = new Uint32Array(img.data.buffer);
    };

    const draw = (now) => {
      if (!sphere) return;
      const turn = START + (still ? 0 : (now - t0) / 1000 / SPIN_SECONDS);
      const shift = (((turn % 1) + 1) % 1) * W;
      const cturn = turn * 1.08 + 0.21; // clouds drift a little faster than the ground
      const cshift = (((cturn % 1) + 1) % 1) * CW;
      const { idx, col, row, ccol, crow, shade, atm, alpha } = sphere;
      for (let k = 0; k < idx.length; k++) {
        let c = (col[k] + shift) | 0;
        if (c >= W) c -= W;
        const p = tex[row[k] + c];
        let cc = (ccol[k] + cshift) | 0;
        if (cc >= CW) cc -= CW;
        const cl = clouds[crow[k] + cc] / 255;
        const s = shade[k];
        const a = atm[k];
        // ground + clouds, then a warm golden-hour tint so the Earth sits in the scene's light
        const gr = (p & 255) * (1 - cl) + 246 * cl;
        const gg = ((p >> 8) & 255) * (1 - cl) + 246 * cl;
        const gb = ((p >> 16) & 255) * (1 - cl) + 242 * cl;
        const r = Math.min(255, gr * s * 1.1 * (1 - a) + 160 * a);
        const g = Math.min(255, gg * s * 1.05 * (1 - a) + 195 * a);
        const b = Math.min(255, gb * s * 1.0 * (1 - a) + 240 * a);
        out[idx[k]] = (alpha[k] << 24) | (b << 16) | (g << 8) | r;
      }
      ctx.putImageData(img, 0, 0);
    };

    const loop = (now) => {
      if (!alive) return;
      if (now - last > 33) {
        draw(now);
        last = now;
      }
      if (!still && visible) raf = requestAnimationFrame(loop);
    };

    const image = new Image();
    image.decoding = "async";
    image.onload = () => {
      if (!alive) return;
      W = Math.min(1280, image.naturalWidth);
      H = Math.round(W / 2);
      const off = document.createElement("canvas");
      off.width = W;
      off.height = H;
      const octx = off.getContext("2d", { willReadFrequently: true });
      octx.drawImage(image, 0, 0, W, H);
      tex = new Uint32Array(octx.getImageData(0, 0, W, H).data.buffer);
      clouds = makeClouds();
      resize();
      draw(performance.now());
      canvas.classList.add("is-ready");
      if (!still) raf = requestAnimationFrame(loop);
    };
    image.src = TEXTURE;

    const ro = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !still && tex) raf = requestAnimationFrame(loop);
      if (!visible) cancelAnimationFrame(raf);
    });
    io.observe(canvas);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [canvasRef]);
}

const css = `
.hw{position:relative;width:100%;aspect-ratio:16/9;border-radius:28px;overflow:hidden;border:1.5px solid #0A0A0A;background:#D9C29A;box-shadow:10px 10px 0 var(--lime,#DFF69C)}
.hw picture,.hw img{position:absolute;inset:0;width:100%;height:100%;display:block}
.hw img{object-fit:cover}
.hw-shadow{position:absolute;left:36%;top:76%;width:28%;height:7%;border-radius:50%;background:radial-gradient(ellipse at center,rgba(70,45,20,.5) 0%,rgba(70,45,20,0) 70%)}
.hw-earth{position:absolute;left:38.8%;top:41.5%;width:22%;aspect-ratio:1;border-radius:50%;box-shadow:0 0 0 1px rgba(170,205,255,.25),0 0 22px 4px rgba(170,205,255,.35)}
.hw-earth canvas{display:block;width:100%;height:100%;border-radius:50%;opacity:0;transition:opacity .6s ease}
.hw-earth canvas.is-ready{opacity:1}
.hw-earth::after{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 30% 26%,rgba(255,244,220,.32),rgba(255,244,220,0) 42%);pointer-events:none}
.hw-crowd{z-index:2}
`;

export default function HeroEarth() {
  const canvasRef = useRef(null);
  useEarth(canvasRef);

  return (
    <div className="hw" role="img" aria-label="The Earth turning among the wonders of the world, with clouds above and people gathered around it">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <picture>
        <source srcSet="/hero-bg.webp" type="image/webp" />
        <img src="/hero-bg.jpg" alt="" aria-hidden="true" fetchPriority="high" />
      </picture>
      <div className="hw-shadow" />
      <div className="hw-earth">
        <canvas ref={canvasRef} />
      </div>
      <img className="hw-crowd" src="/hero-crowd.webp" alt="" aria-hidden="true" />
    </div>
  );
}
