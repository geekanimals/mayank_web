"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/*
  Strategic vision: "From my building to the planet."
  A round viewport that zooms like a satellite shot:
    0 Global      — the real Earth (NASA photo, public domain) turning on a canvas
    1 National    — the Earth turns to India and zooms in
    2 Local       — zooms into Gurugram (satellite-style photo made in Google Flow)
    3 Hyper Local — zooms into an apartment society (Google Flow)
  A lime ping marks the place at every level.
  When the section first comes into view it plays from the planet down to the building.
  Clicking (or hovering, on desktop) a row or a level chip zooms to that level.
  It pauses off-screen, and people who prefer reduced motion get the jump without the animation.
*/

const TEXTURE = "/earth-texture.jpg";
const CITY_IMG = "/vision/gurugram.webp";
const HOME_IMG = "/vision/society.webp";

const RAD = Math.PI / 180;
const GGN = { lon: 77.03 * RAD, lat: 28.46 * RAD }; // Gurugram
const INDIA = { lon: 79 * RAD, lat: 22 * RAD }; // centre of the national view
const RES = 360; // canvas pixels

const LEVELS = ["Planet", "Nation", "City", "Building"];

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, t) => a + (b - a) * t;
const angDiff = (a, b) => {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

export default function StrategicVision({ rows }) {
  const [level, setLevel] = useState(0);
  const levelRef = useRef(0);
  const autoRef = useRef(null);
  const canvasRef = useRef(null);
  const cityRef = useRef(null);
  const homeRef = useRef(null);
  const pingRef = useRef(null);
  const boxRef = useRef(null);

  const go = (lv, fromUser = true) => {
    if (fromUser && autoRef.current) {
      autoRef.current.forEach(clearTimeout);
      autoRef.current = null;
    }
    levelRef.current = lv;
    setLevel(lv);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const box = boxRef.current;
    if (!canvas || !box) return undefined;
    const ctx = canvas.getContext("2d");
    canvas.width = RES;
    canvas.height = RES;
    const out = ctx.createImageData(RES, RES);
    const out32 = new Uint32Array(out.data.buffer);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let tex = null;
    let TW = 0;
    let TH = 0;
    let z = 0;
    let spin = 20 * RAD;
    let raf = 0;
    let visible = false;
    let played = false;
    let last = performance.now();
    let lastDrawnZ = -1;

    const img = new Image();
    img.src = TEXTURE;
    img.onload = () => {
      TW = img.naturalWidth;
      TH = img.naturalHeight;
      const o = document.createElement("canvas");
      o.width = TW;
      o.height = TH;
      const octx = o.getContext("2d");
      octx.drawImage(img, 0, 0);
      tex = new Uint32Array(octx.getImageData(0, 0, TW, TH).data.buffer);
      lastDrawnZ = -1;
    };

    const view = (zz) => {
      const toIndia = smooth(0, 1, zz);
      const toCity = smooth(1, 2, zz);
      const cLon = mix(INDIA.lon, GGN.lon, toCity);
      const cLat = mix(INDIA.lat, GGN.lat, toCity);
      const lon0 = spin + angDiff(spin, cLon) * toIndia;
      const lat0 = mix(15 * RAD, cLat, toIndia);
      const S = zz <= 1 ? Math.pow(3.4, zz) : 3.4 * Math.pow(16 / 3.4, Math.min(zz, 2) - 1);
      return { lon0, lat0, S };
    };

    const drawSphere = ({ lon0, lat0, S }, alpha) => {
      out32.fill(0);
      if (tex && alpha > 0) {
        const c = RES / 2;
        const r = (RES / 2) * 0.86 * S;
        const sl = Math.sin(lat0);
        const cl = Math.cos(lat0);
        const k = 1 / r;
        // only the rows/cols the sphere can touch
        const y0 = Math.max(0, Math.floor(c - r));
        const y1 = Math.min(RES, Math.ceil(c + r));
        for (let py = y0; py < y1; py++) {
          const ny = (c - py - 0.5) * k;
          const ny2 = ny * ny;
          if (ny2 >= 1) continue;
          const half = Math.sqrt(1 - ny2) * r;
          const x0 = Math.max(0, Math.floor(c - half));
          const x1 = Math.min(RES, Math.ceil(c + half));
          for (let px = x0; px < x1; px++) {
            const nx = (px + 0.5 - c) * k;
            const d = nx * nx + ny2;
            if (d >= 1) continue;
            const nz = Math.sqrt(1 - d);
            const lat = Math.asin(ny * cl + nz * sl);
            const lon = lon0 + Math.atan2(nx, nz * cl - ny * sl);
            let u = ((lon / (2 * Math.PI) + 0.5) % 1 + 1) % 1;
            const v = 0.5 - lat / Math.PI;
            const ti = Math.min(TH - 1, (v * TH) | 0) * TW + ((u * TW) | 0);
            const p = tex[ti];
            const shade = Math.min(1.15, 0.5 + 0.62 * nz + (S > 1.5 ? 0.12 : 0));
            const rC = Math.min(255, (p & 255) * shade * 1.06);
            const gC = Math.min(255, ((p >> 8) & 255) * shade * 1.03);
            const bC = Math.min(255, ((p >> 16) & 255) * shade);
            out32[py * RES + px] = ((255 * alpha) << 24) | (bC << 16) | (gC << 8) | rC;
          }
        }
      }
      ctx.putImageData(out, 0, 0);
      // thin atmosphere around the whole globe
      if (S < 1.6 && alpha > 0) {
        const c = RES / 2;
        const r = (RES / 2) * 0.86 * S;
        const g = ctx.createRadialGradient(c, c, r * 0.94, c, c, r * 1.12);
        g.addColorStop(0, "rgba(120,180,255,0)");
        g.addColorStop(0.35, `rgba(120,180,255,${0.35 * (1.6 - S) * alpha})`);
        g.addColorStop(1, "rgba(120,180,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, RES, RES);
      }
    };

    const place = (zz, v) => {
      // where the ping sits, in % of the viewport
      let px = 50;
      let py = 50;
      let show = 1;
      if (zz < 1.9) {
        const { lon0, lat0, S } = v;
        const dl = GGN.lon - lon0;
        const x = Math.cos(GGN.lat) * Math.sin(dl);
        const y = Math.sin(GGN.lat) * Math.cos(lat0) - Math.cos(GGN.lat) * Math.sin(lat0) * Math.cos(dl);
        const zf = Math.sin(GGN.lat) * Math.sin(lat0) + Math.cos(GGN.lat) * Math.cos(lat0) * Math.cos(dl);
        const r = 0.43 * S;
        px = 50 + x * r * 100;
        py = 50 - y * r * 100;
        show = zf > 0.05 ? 1 : 0;
        if (px < 4 || px > 96 || py < 4 || py > 96) show = 0;
      }
      return { px, py, show };
    };

    const frame = (now) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const target = levelRef.current;
      const prevZ = z;
      if (still) z = target;
      else {
        const step = (target - z) * (1 - Math.exp(-dt * 2.4));
        const minStep = Math.sign(target - z) * Math.min(Math.abs(target - z), dt * 0.25);
        z += Math.abs(step) > Math.abs(minStep) ? step : minStep;
        if (Math.abs(target - z) < 0.002) z = target;
      }
      const spinning = !still && z < 0.98;
      if (spinning) spin += dt * ((2 * Math.PI) / 60);

      const v = view(z);
      if (spinning || Math.abs(z - lastDrawnZ) > 0.0005 || lastDrawnZ < 0) {
        drawSphere(v, 1 - smooth(1.55, 2.0, z));
        lastDrawnZ = tex ? z : -1;
        if (spinning) lastDrawnZ = -1;

        const cityO = smooth(1.4, 1.9, z) * (1 - smooth(2.55, 2.95, z));
        const cityS = z < 2 ? 0.22 * Math.pow(1 / 0.22, Math.max(0, (z - 1.4) / 0.6)) : Math.pow(6, z - 2);
        const homeO = smooth(2.5, 2.9, z);
        const homeS = 0.18 * Math.pow(1 / 0.18, Math.min(1, Math.max(0, (z - 2.4) / 0.6)));
        if (cityRef.current) {
          cityRef.current.style.opacity = cityO.toFixed(3);
          cityRef.current.style.transform = `scale(${cityS.toFixed(4)})`;
        }
        if (homeRef.current) {
          homeRef.current.style.opacity = homeO.toFixed(3);
          homeRef.current.style.transform = `scale(${homeS.toFixed(4)})`;
        }
        const p = place(z, v);
        if (pingRef.current) {
          pingRef.current.style.left = `${p.px}%`;
          pingRef.current.style.top = `${p.py}%`;
          pingRef.current.style.opacity = p.show;
        }
      }
      if (visible && (spinning || z !== target || prevZ !== z)) raf = requestAnimationFrame(frame);
    };

    const kick = () => {
      if (!raf && visible) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    box.__kick = kick;

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          kick();
          if (!played) {
            played = true;
            if (!still) {
              // planet → nation → city → building, once
              autoRef.current = [1, 2, 3].map((lv, i) =>
                setTimeout(() => {
                  go(lv, false);
                  kick();
                }, 1800 + i * 2600)
              );
            }
          }
        } else if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0.35 }
    );
    io.observe(box);

    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
      if (autoRef.current) autoRef.current.forEach(clearTimeout);
    };
  }, []);

  // restart the loop whenever the level changes
  useEffect(() => {
    boxRef.current?.__kick?.();
  }, [level]);

  const pick = (lv) => () => go(lv);
  const hover = (lv) => (e) => {
    if (window.matchMedia("(hover: hover)").matches && e.pointerType === "mouse") go(lv);
  };

  return (
    <>
      <div className="home-vision__left">
        <span className="eyebrow">Strategic vision</span>
        <h2>
          From my building
          <br />
          <span>to the planet.</span>
        </h2>
        <p className="lead">Change compounds outward — one ring at a time.</p>

        <div className="vz">
          <div className="vz__frame" ref={boxRef}>
            <canvas ref={canvasRef} className="vz__earth" aria-hidden="true" />
            <img ref={cityRef} className="vz__img" src={CITY_IMG} alt="" aria-hidden="true" style={{ opacity: 0 }} />
            <img ref={homeRef} className="vz__img" src={HOME_IMG} alt="" aria-hidden="true" style={{ opacity: 0 }} />
            <span className="vz__ping" ref={pingRef} aria-hidden="true" />
            <span className="vz__label" aria-live="polite">
              {["Earth", "India", "Gurugram", "My building"][level]}
            </span>
          </div>
          <div className="vz__levels" role="group" aria-label="Zoom level">
            {LEVELS.map((name, lv) => (
              <button
                key={name}
                type="button"
                className={`vz__chip${level === lv ? " is-on" : ""}`}
                aria-pressed={level === lv}
                onClick={pick(lv)}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="home-vision__rows">
        {rows.map((v, i) => {
          const lv = rows.length - 1 - i; // Hyper Local = building … Global = planet
          return (
            <div
              className={`vision-row${level === lv ? " is-on" : ""}`}
              key={v.title}
              onClick={pick(lv)}
              onPointerEnter={hover(lv)}
            >
              <span className="vision-row__num">0{i + 1}</span>
              <div>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </div>
              {v.external ? (
                <a href={v.href} target="_blank" rel="noopener noreferrer" className="btn btn--outline-light btn--sm" onClick={(e) => e.stopPropagation()}>
                  Know more <span style={{ color: "var(--lime)" }}>→</span>
                </a>
              ) : (
                <Link href={v.href} className="btn btn--outline-light btn--sm" onClick={(e) => e.stopPropagation()}>
                  Know more <span style={{ color: "var(--lime)" }}>→</span>
                </Link>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
