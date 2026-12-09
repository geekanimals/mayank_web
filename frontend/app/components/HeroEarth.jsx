"use client";

import { useEffect, useRef } from "react";

/*
  Hero animation: a slowly spinning Earth (canvas, orthographic projection)
  with a crowd of people gathered around it (SVG). Inspired by the
  "One Earth. Many Civilisations. One Collective." artwork on the old site.
  Pauses when off-screen and stays still for users who prefer reduced motion.
*/

/* ---------- Continent outlines (rough lon/lat, good enough for a stylised globe) ---------- */
const LAND = [
  // North America
  [[-168,66],[-162,70],[-156,71],[-140,70],[-128,70],[-115,68],[-100,68],[-95,72],[-85,70],[-80,63],[-90,58],[-94,59],[-82,55],[-78,52],[-79,58],[-72,61],[-65,60],[-60,55],[-56,52],[-60,47],[-66,45],[-70,42],[-74,40],[-76,37],[-76,35],[-81,31],[-80,26],[-81,25],[-83,29],[-89,30],[-94,29],[-97,26],[-97,21],[-95,18],[-91,19],[-88,21],[-87,16],[-84,15],[-83,10],[-79,9],[-77,8],[-80,7],[-84,9],[-87,13],[-92,14],[-96,16],[-105,20],[-106,24],[-110,28],[-112,31],[-114,30],[-110,24],[-112,25],[-115,30],[-118,34],[-121,36],[-124,40],[-124,46],[-123,49],[-128,51],[-131,55],[-136,58],[-141,60],[-148,61],[-152,59],[-158,57],[-163,55],[-158,58],[-162,60],[-165,62]],
  // Greenland
  [[-73,78],[-60,82],[-40,83],[-22,82],[-18,76],[-22,70],[-28,68],[-38,65],[-43,60],[-48,61],[-52,65],[-55,70],[-60,76]],
  // South America
  [[-77,8],[-72,12],[-63,11],[-60,8],[-52,5],[-50,0],[-44,-2],[-35,-5],[-35,-9],[-39,-14],[-40,-21],[-45,-23],[-48,-26],[-53,-33],[-58,-38],[-62,-40],[-65,-45],[-68,-50],[-69,-53],[-74,-52],[-74,-45],[-73,-37],[-71,-30],[-70,-18],[-76,-14],[-80,-6],[-81,-2],[-80,1],[-78,4]],
  // Eurasia
  [[-10,36],[-9,43],[-2,44],[-4,48],[2,51],[5,53],[8,55],[10,57],[5,58],[5,62],[12,66],[18,70],[25,71],[30,70],[40,67],[44,68],[54,69],[60,70],[68,73],[73,72],[80,73],[88,75],[100,77],[110,76],[115,74],[128,72],[140,72],[150,71],[160,70],[170,70],[180,68],[178,64],[172,60],[163,58],[162,55],[156,51],[160,61],[153,59],[142,59],[136,55],[141,52],[140,48],[135,43],[130,42],[129,36],[126,35],[126,38],[122,40],[118,38],[122,36],[121,31],[122,28],[119,25],[114,22],[110,21],[108,18],[106,10],[109,12],[105,8],[103,10],[100,13],[100,8],[103,1],[101,3],[98,8],[98,16],[94,17],[92,22],[88,22],[85,20],[80,15],[80,10],[77,8],[73,17],[73,21],[69,23],[66,25],[62,25],[57,26],[56,24],[59,22],[55,17],[52,16],[45,13],[43,15],[40,20],[37,25],[34,28],[32,31],[35,33],[36,36],[30,36],[27,37],[26,40],[29,41],[28,42],[23,40],[22,37],[19,40],[16,38],[18,40],[13,45],[12,44],[16,41],[10,44],[7,44],[3,43],[0,39],[-2,37],[-6,36]],
  // Africa
  [[-17,21],[-16,28],[-10,30],[-6,36],[0,36],[10,37],[11,33],[20,31],[25,32],[32,31],[34,28],[37,22],[39,16],[43,12],[51,12],[49,6],[42,-1],[40,-10],[40,-16],[35,-22],[33,-26],[32,-29],[27,-34],[20,-35],[18,-32],[15,-27],[12,-17],[13,-12],[9,-1],[9,4],[5,6],[-2,5],[-8,4],[-13,8],[-17,13]],
  // Madagascar
  [[44,-13],[50,-15],[48,-25],[44,-24]],
  // Australia
  [[114,-22],[122,-18],[129,-15],[132,-11],[136,-12],[137,-16],[141,-11],[143,-14],[146,-19],[153,-25],[153,-30],[150,-37],[144,-38],[138,-35],[135,-35],[131,-31],[124,-34],[115,-34],[113,-26]],
  // Great Britain
  [[-5,50],[1,51],[2,53],[-3,56],[-2,58],[-5,58],[-6,56],[-3,54],[-5,52]],
  // Japan
  [[130,31],[136,34],[140,35],[142,40],[141,45],[143,44],[140,42],[139,37],[133,34]],
  // Sumatra, Borneo, New Guinea
  [[95,5],[104,-2],[106,-6],[101,-2]],
  [[109,1],[117,7],[119,1],[116,-4],[110,-3]],
  [[131,-1],[141,-3],[150,-10],[141,-9],[137,-5]],
  // New Zealand
  [[172,-34],[178,-38],[174,-42],[168,-46],[172,-41]],
];

/* Add points every ~2° so edges curve nicely on the sphere */
function densify(poly) {
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const [a1, b1] = poly[i];
    const [a2, b2] = poly[(i + 1) % poly.length];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(a2 - a1), Math.abs(b2 - b1)) / 2));
    for (let s = 0; s < steps; s++) out.push([a1 + ((a2 - a1) * s) / steps, b1 + ((b2 - b1) * s) / steps]);
  }
  return out;
}
const RAD = Math.PI / 180;
const LAND_PTS = LAND.map((p) => densify(p).map(([l, f]) => [l * RAD, f * RAD]));

/* ---------- Globe drawing ---------- */
const TILT = 18 * RAD; // we look at the Earth a little from above the equator
const SPIN_SECONDS = 48; // one full turn

function drawGlobe(ctx, size, rot) {
  const r = size / 2 - 2;
  const cx = size / 2;
  const cy = size / 2;
  const sT = Math.sin(TILT);
  const cT = Math.cos(TILT);
  const project = (lon, lat) => {
    const l = lon + rot;
    const cl = Math.cos(lat);
    const x = cl * Math.sin(l);
    const y = cT * Math.sin(lat) - sT * cl * Math.cos(l);
    const z = sT * Math.sin(lat) + cT * cl * Math.cos(l);
    if (z >= 0) return [cx + r * x, cy - r * y, true];
    const n = Math.hypot(x, y) || 1; // behind the globe: pin to the horizon
    return [cx + (r * x) / n, cy - (r * y) / n, false];
  };

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  // ocean
  const sea = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.4, r * 0.1, cx, cy, r);
  sea.addColorStop(0, "#5E93A8");
  sea.addColorStop(0.55, "#2F6378");
  sea.addColorStop(1, "#173847");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 0, size, size);

  // grid lines
  ctx.strokeStyle = "rgba(247,238,228,.12)";
  ctx.lineWidth = 1;
  for (let lat = -60; lat <= 60; lat += 30) {
    ctx.beginPath();
    let pen = false;
    for (let lon = -180; lon <= 180; lon += 4) {
      const [x, y, v] = project(lon * RAD, lat * RAD);
      if (v && pen) ctx.lineTo(x, y);
      else if (v) ctx.moveTo(x, y);
      pen = v;
    }
    ctx.stroke();
  }
  for (let lon = -180; lon < 180; lon += 30) {
    ctx.beginPath();
    let pen = false;
    for (let lat = -88; lat <= 88; lat += 4) {
      const [x, y, v] = project(lon * RAD, lat * RAD);
      if (v && pen) ctx.lineTo(x, y);
      else if (v) ctx.moveTo(x, y);
      pen = v;
    }
    ctx.stroke();
  }

  // land
  const land = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  land.addColorStop(0, "#E9C46A");
  land.addColorStop(0.5, "#B9B26A");
  land.addColorStop(1, "#7E9A5C");
  ctx.fillStyle = land;
  ctx.strokeStyle = "rgba(255,248,235,.55)";
  ctx.lineWidth = 1.1;
  for (const poly of LAND_PTS) {
    let any = false;
    ctx.beginPath();
    poly.forEach(([lon, lat], i) => {
      const [x, y, v] = project(lon, lat);
      if (v) any = true;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    if (any) {
      ctx.fill();
      ctx.stroke();
    }
  }

  // light + shadow so it reads as a ball
  const shade = ctx.createRadialGradient(cx - r * 0.45, cy - r * 0.5, r * 0.05, cx, cy, r * 1.05);
  shade.addColorStop(0, "rgba(255,250,240,.35)");
  shade.addColorStop(0.45, "rgba(255,250,240,0)");
  shade.addColorStop(0.8, "rgba(20,10,8,.22)");
  shade.addColorStop(1, "rgba(20,10,8,.55)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, size, size);
  ctx.restore();

  // gold rim
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = "#E3B55B";
  ctx.lineWidth = 2.5;
  ctx.stroke();
}

/* ---------- Crowd (deterministic so server and browser render the same) ---------- */
function seeded(seed) {
  let t = seed;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}
const SKIN = ["#F1C9A5", "#E0AC84", "#C68B62", "#9C6644", "#74462F"];
const TOPS = ["#3A1A16", "#E3B55B", "#1F1311", "#6E3A2E", "#C9962B", "#F7EEE4", "#2F6378", "#8FA66B", "#B5523B"];
const PANTS = ["#1F1311", "#3A1A16", "#4A3B36", "#2B2F3A", "#6B5D57"];
const HAIR = ["#1F1311", "#3B2219", "#5A3A2A", "#1F1311", "#8A6A4A"];

/* Blend a colour towards the cream background (for people further away) */
function toward(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255];
  const bg = [247, 238, 228];
  return "#" + c.map((v, i) => Math.round(v + (bg[i] - v) * amt).toString(16).padStart(2, "0")).join("");
}

function buildCrowd() {
  const rnd = seeded(2047);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const rows = [
    { y: 92, from: 70, to: 330, count: 15, scale: 0.55, fade: 0.42 },
    { y: 116, from: 36, to: 364, count: 17, scale: 0.72, fade: 0.18 },
    { y: 146, from: 8, to: 392, count: 15, scale: 0.92, fade: 0 },
  ];
  const people = [];
  rows.forEach((row, ri) => {
    for (let i = 0; i < row.count; i++) {
      const x = row.from + ((row.to - row.from) * (i + 0.5 + (rnd() - 0.5) * 0.6)) / row.count;
      const centre = 1 - Math.min(1, Math.abs(x - 200) / 190); // 1 in the middle, 0 at the edges
      const y = row.y - centre * (ri === 2 ? 4 : 10);
      people.push({
        key: `${ri}-${i}`,
        x,
        y,
        s: row.scale * (0.9 + rnd() * 0.2),
        skin: toward(pick(SKIN), row.fade),
        top: toward(pick(TOPS), row.fade),
        pants: toward(pick(PANTS), row.fade),
        hair: toward(pick(HAIR), row.fade),
        shades: ri > 0 && rnd() < 0.3 ? toward("#1F1311", row.fade) : null, // sunglasses
        style: Math.floor(rnd() * 4), // hair style
        reach: rnd() < 0.25 + centre * 0.5, // arms up towards the Earth
        oneHand: rnd() < 0.35,
        delay: (rnd() * 3).toFixed(2),
        speed: (2.4 + rnd() * 1.6).toFixed(2),
      });
    }
  });
  return people;
}
const CROWD = buildCrowd();
const SPARKS = Array.from({ length: 12 }, (_, i) => {
  const rnd = seeded(100 + i);
  return { x: 120 + rnd() * 160, y: 70 + rnd() * 40, r: 1.2 + rnd() * 1.8, delay: (rnd() * 6).toFixed(2), dur: (4 + rnd() * 3).toFixed(2) };
});

function Person({ p }) {
  const arm = (side, raised) => {
    const base = raised ? (side < 0 ? 155 : -155) : side < 0 ? 12 : -12;
    return (
      <g transform={`translate(${side * 7.5} -41)`}>
        <g className={raised ? "he-arm he-arm--up" : "he-arm"} style={{ "--r": `${base}deg`, animationDelay: `${p.delay}s` }}>
          <rect x="-2" y="0" width="4" height="19" rx="2" fill={p.top} />
          <circle cx="0" cy="19.5" r="2.4" fill={p.skin} />
        </g>
      </g>
    );
  };
  return (
    <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.s.toFixed(3)})`}>
      <g className="he-bob" style={{ animationDelay: `${p.delay}s`, animationDuration: `${p.speed}s` }}>
        <ellipse cx="0" cy="0" rx="10" ry="2.5" fill="rgba(31,19,17,.18)" />
        {p.style === 3 && <rect x="-7" y="-57" width="14" height="16" rx="6" fill={p.hair} />}
        <rect x="-5.5" y="-23" width="4.5" height="23" rx="2.2" fill={p.pants} />
        <rect x="1" y="-23" width="4.5" height="23" rx="2.2" fill={p.pants} />
        {arm(-1, p.reach)}
        {arm(1, p.reach && !p.oneHand)}
        <rect x="-8.5" y="-45" width="17" height="25" rx="7" fill={p.top} />
        <rect x="-2" y="-47" width="4" height="4" fill={p.skin} />
        <circle cx="0" cy="-52" r="6.5" fill={p.skin} />
        {p.style === 0 && <path d="M-6.6 -52 a6.6 6.6 0 0 1 13.2 0 q-6.6 -3 -13.2 0z" fill={p.hair} />}
        {p.style === 1 && <circle cx="0" cy="-60" r="3.2" fill={p.hair} />}
        {p.style === 1 && <path d="M-6.6 -52 a6.6 6.6 0 0 1 13.2 0 q-6.6 -2 -13.2 0z" fill={p.hair} />}
        {p.style === 2 && <path d="M-7.5 -53 a7.5 6 0 0 1 15 0 l1 1.5 h-17z" fill={p.hair} />}
        {p.style === 3 && <path d="M-6.8 -52 a6.8 6.8 0 0 1 13.6 0 q-6.8 -4 -13.6 0z" fill={p.hair} />}
        {p.shades && (
          <g fill={p.shades}>
            <rect x="-5.6" y="-53.2" width="4.8" height="3" rx="1.3" />
            <rect x="0.8" y="-53.2" width="4.8" height="3" rx="1.3" />
            <rect x="-1" y="-52.6" width="2" height=".8" />
          </g>
        )}
      </g>
    </g>
  );
}

const css = `
.he{position:absolute;inset:0;pointer-events:none}
.he-glow{position:absolute;left:14%;top:14%;width:72%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,rgba(227,181,91,.35) 0%,rgba(227,181,91,.12) 45%,rgba(227,181,91,0) 70%);animation:he-pulse 6s ease-in-out infinite}
.he-globe{position:absolute;left:20%;top:20%;width:60%;aspect-ratio:1;border-radius:50%;box-shadow:0 30px 60px rgba(58,26,22,.28),0 0 0 10px rgba(227,181,91,.08)}
.he-globe canvas{display:block;width:100%;height:100%}
.he-crowd{position:absolute;left:-4%;right:-4%;bottom:-3%;width:108%;height:auto;overflow:visible}
.he-bob{animation:he-bob 3s ease-in-out infinite}
.he-arm{transform:rotate(var(--r))}
.he-arm--up{animation:he-wave 1.8s ease-in-out infinite alternate}
.he-spark{animation:he-rise 5s ease-in infinite;opacity:0}
@keyframes he-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.6px)}}
@keyframes he-wave{from{transform:rotate(calc(var(--r) - 10deg))}to{transform:rotate(calc(var(--r) + 10deg))}}
@keyframes he-rise{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-90px);opacity:0}}
@keyframes he-pulse{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(1.05);opacity:1}}
@media (prefers-reduced-motion: reduce){.he-bob,.he-arm--up,.he-spark,.he-glow{animation:none}.he-spark{opacity:.6}}
`;

export default function HeroEarth() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let size = 0;
    let raf = 0;
    let visible = true;
    const start = performance.now();
    const startRot = -20 * RAD; // open on Africa, Europe and India

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = canvas.clientWidth;
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const frame = (now) => {
      const rot = startRot + (still ? 0 : ((now - start) / 1000 / SPIN_SECONDS) * Math.PI * 2);
      drawGlobe(ctx, size, rot);
      if (!still && visible) raf = requestAnimationFrame(frame);
    };

    resize();
    frame(performance.now());
    const ro = new ResizeObserver(() => {
      resize();
      frame(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      const was = visible;
      visible = e.isIntersecting;
      if (visible && !was && !still) raf = requestAnimationFrame(frame);
      if (!visible) cancelAnimationFrame(raf);
    });
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <div className="he" aria-hidden="true">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="he-glow" />
      <div className="he-globe">
        <canvas ref={canvasRef} />
      </div>
      <svg className="he-crowd" viewBox="0 0 400 150">
        <defs>
          <radialGradient id="he-ground" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(201,150,43,.28)" />
            <stop offset="100%" stopColor="rgba(201,150,43,0)" />
          </radialGradient>
        </defs>
        <ellipse cx="200" cy="128" rx="200" ry="34" fill="url(#he-ground)" />
        {SPARKS.map((s, i) => (
          <circle key={i} className="he-spark" cx={s.x} cy={s.y} r={s.r} fill="#E3B55B" style={{ animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }} />
        ))}
        {CROWD.map((p) => (
          <Person key={p.key} p={p} />
        ))}
      </svg>
    </div>
  );
}
