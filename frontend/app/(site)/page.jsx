import Link from "next/link";
import CtaBand from "@/app/components/CtaBand";
import HeroEarth from "@/app/components/HeroEarth";
import StrategicVision from "@/app/components/StrategicVision";
import { getPosts } from "@/app/lib/api";

/* Re-check the backend for new posts every 30 seconds */
export const revalidate = 30;

const SYSTEMS = [
  {
    title: "Inner Systems",
    tag: "Self",
    items: [
      { name: "Arena", desc: "A self-networking game" },
      { name: "Inner Child", desc: "Play for corporate regeneration" },
    ],
  },
  {
    title: "Micro-Action",
    tag: "Daily",
    items: [{ name: "One Act of Kindness", desc: "OAK — one small act a day" }],
  },
  {
    title: "Collective Systems",
    tag: "Together",
    items: [
      { name: "8B", desc: "A global coordination experiment" },
      { name: "Project 100", desc: "Global Peace Orchard" },
    ],
  },
  {
    title: "Civic Systems",
    tag: "City & Nation",
    items: [
      { name: "Give Back to Gurugram", desc: "Building an ideal city" },
      { name: "India 2047", desc: "ESG & climate action" },
      { name: "Sustainify", desc: "Sustainable brand growth" },
    ],
  },
];

const VISION = [
  { title: "Hyper Local", desc: "My apartment building, close friends & family — where it all started.", href: "/ventures" },
  { title: "Local", desc: "Gurugram — a quest to make an ideal city.", href: "https://www.givebacktogurugram.com/", external: true },
  { title: "National", desc: "India 2047 vision through ESG & collective corporate climate action.", href: "https://contact756434.wixstudio.com/my-site-7", external: true },
  { title: "Global", desc: "Sowing seeds of global reform today with the Global Peace Orchard.", href: "https://contact756434.wixstudio.com/my-site-14", external: true },
];

const VENTURES = [
  { name: "Sustainify", desc: "Helping brands grow sustainably", label: "Visit site", href: "https://contact756434.wixstudio.com/my-site-5", bg: "/ventures/sustainify.webp", logo: "/ventures/logos/sustainify.webp" },
  { name: "Give Back to Gurugram", desc: "Civic action for an ideal city", label: "givebacktogurugram.com", href: "https://www.givebacktogurugram.com/", bg: "/ventures/gurugram.webp", logo: "/ventures/logos/gurugram.webp" },
  { name: "India 2047", desc: "ESG & collective climate action", label: "Visit site", href: "https://contact756434.wixstudio.com/my-site-7", bg: "/ventures/india2047.webp", logo: "/ventures/logos/india2047.webp" },
  { name: "Project 100", desc: "Global Peace Orchard", label: "project100.ngo", href: "https://project100.ngo/", bg: "/ventures/project100.webp", logo: "/ventures/logos/project100.webp" },
];

const MARQUEE = ["One Earth", "Many Civilisations", "One Collective", "One Earth", "Many Civilisations", "One Collective"];

const css = `
/* ---------- HERO ---------- */
.home-hero{position:relative;overflow:hidden;background:#FFFFFF;padding:72px 0 96px}
.home-hero__grid{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:48px}
.home-hero__copy{display:flex;flex-direction:column;gap:26px}
.home-hero__title{font-family:var(--serif);font-weight:700;font-size:clamp(44px,5.6vw,86px);line-height:.95;letter-spacing:-.05em;text-transform:uppercase}
.home-hero__title span{display:block}
.home-hero__lead{font-size:19px;line-height:1.6;color:#2A2A2A;max-width:560px}
.home-hero__sub{font-size:14px;font-weight:700;letter-spacing:1.4px;text-transform:uppercase;color:var(--muted);max-width:560px;line-height:1.7}
.home-hero__ctas{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:4px}

.world{position:relative;width:100%;max-width:620px;margin-left:auto;padding:22px 22px 40px 0}
.world__tag{position:absolute;z-index:3;right:0;top:0;background:#0A0A0A;color:var(--lime);font-size:13px;font-weight:700;padding:12px 18px;border-radius:999px;box-shadow:0 10px 24px rgba(10,10,10,.18)}
.world__badge{position:absolute;z-index:3;left:-36px;bottom:0;display:flex;flex-direction:column;gap:1px;background:#FFFFFF;border:1.5px solid #0A0A0A;border-radius:14px;padding:9px 14px;box-shadow:5px 5px 0 var(--lime)}
.world__badge b{font-family:var(--serif);font-size:26px;line-height:.95;font-weight:700;letter-spacing:-.05em}
.world__badge strong{font-family:var(--serif);font-size:13px;font-weight:700;letter-spacing:-.02em;margin-top:3px}
.world__badge em{font-style:normal;font-family:var(--serif);font-size:12px;font-weight:600;letter-spacing:.01em;color:#2A2A2A}
.world__badge span{margin-top:4px;padding-top:4px;border-top:1px solid var(--line);font-size:10.5px;font-weight:600;color:var(--muted)}
@keyframes spin{to{transform:rotate(360deg)}}

/* ---------- MARQUEE ---------- */
.home-marquee{background:#0A0A0A;color:#FFFFFF;overflow:hidden;padding:24px 0}
.home-marquee__track{display:flex;width:max-content;animation:marquee 30s linear infinite}
.home-marquee__item{display:inline-flex;align-items:center;gap:40px;padding-right:40px;font-family:var(--serif);font-weight:700;font-size:24px;letter-spacing:-.01em;text-transform:uppercase;white-space:nowrap}
.home-marquee__item i{width:12px;height:12px;background:var(--lime);border-radius:50%;display:inline-block}
@keyframes marquee{to{transform:translateX(-50%)}}

/* ---------- SYSTEMS ---------- */
.band--stack{grid-template-columns:minmax(190px,230px) 1fr;gap:28px}
.band--stack .band__label{position:static}
.home-systems__grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
.sys-card{background:#FFFFFF;border:1.5px solid var(--line);border-radius:20px;padding:18px;display:flex;flex-direction:column;min-width:0;transition:transform .25s ease,border-color .25s ease,box-shadow .25s ease}
.sys-card:hover{transform:translateY(-4px);border-color:#0A0A0A;box-shadow:5px 5px 0 var(--lime)}
.sys-card__top{display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:14px}
.sys-card__num{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:50%;background:var(--lime);font-size:12px;font-weight:700;color:#0A0A0A}
.sys-card__top .pill{font-size:11px;padding:5px 10px;white-space:nowrap}
.sys-card h3{font-family:var(--serif);font-weight:700;font-size:19px;line-height:1.15;letter-spacing:-.02em;margin-bottom:10px}
.sys-card__item{border-top:1px solid var(--line);padding:9px 0}
.sys-card__item strong{display:block;font-size:14px;font-weight:700;line-height:1.3}
.sys-card__item span{display:block;font-size:12.5px;line-height:1.4;color:var(--muted)}
.sys-card__cta{margin-top:auto;padding-top:10px;font-size:13px}

/* ---------- VISION ---------- */
.home-vision__grid{display:grid;grid-template-columns:480px 1fr;gap:80px;align-items:start}
.home-vision__left{display:flex;flex-direction:column;gap:18px;position:sticky;top:120px}
.home-vision__left h2{font-family:var(--serif);font-weight:700;font-size:clamp(38px,4.6vw,64px);line-height:.98;letter-spacing:-.045em;text-transform:uppercase}
.home-vision__left h2 span{color:var(--lime)}
.vz{margin-top:28px;display:flex;flex-direction:column;align-items:flex-start;gap:16px;width:min(400px,100%)}
.vz__frame{position:relative;width:100%;aspect-ratio:1;border-radius:50%;overflow:hidden;background:radial-gradient(circle at 50% 50%,#10141a 0%,#0A0A0A 70%);border:1.5px solid var(--lime);box-shadow:0 0 0 14px rgba(223,246,156,.06),0 0 0 28px rgba(223,246,156,.035)}
.vz__earth{position:absolute;inset:0;width:100%;height:100%}
.vz__img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform-origin:50% 50%;will-change:transform,opacity}
.vz__ping{position:absolute;z-index:3;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:var(--lime);border:2px solid #0A0A0A;transition:opacity .3s ease}
.vz__ping::before,.vz__ping::after{content:"";position:absolute;inset:-2px;border-radius:50%;border:2px solid var(--lime);animation:vzPing 1.8s ease-out infinite}
.vz__ping::after{animation-delay:.9s}
@keyframes vzPing{from{transform:scale(1);opacity:.9}to{transform:scale(4.2);opacity:0}}
.vz__label{position:absolute;z-index:3;left:50%;bottom:9%;transform:translateX(-50%);background:rgba(10,10,10,.78);color:var(--lime);font-size:11px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;padding:7px 12px;border-radius:999px;white-space:nowrap;backdrop-filter:blur(4px)}
.vz__levels{display:flex;flex-wrap:wrap;gap:8px}
.vz__chip{font:inherit;font-size:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:#BDBDBD;background:transparent;border:1px solid rgba(255,255,255,.22);border-radius:999px;padding:7px 12px;cursor:pointer;transition:all .2s ease}
.vz__chip:hover{color:#FFFFFF;border-color:#FFFFFF}
.vz__chip.is-on{background:var(--lime);border-color:var(--lime);color:#0A0A0A}
.vision-row{cursor:pointer;transition:background .25s ease}
.vision-row h3{transition:color .25s ease}
.vision-row.is-on h3{color:var(--lime)}
.vision-row.is-on .vision-row__num{color:#0A0A0A;background:var(--lime);border-radius:999px;width:fit-content;padding:4px 9px}
@media (prefers-reduced-motion: reduce){.vz__ping::before,.vz__ping::after{animation:none}}
.home-vision__rows{border-top:1px solid var(--dline)}
.vision-row{display:grid;grid-template-columns:60px 1fr auto;align-items:center;gap:20px;padding:38px 0;border-bottom:1px solid var(--dline)}
.vision-row__num{font-size:14px;font-weight:700;color:var(--lime)}
.vision-row h3{font-family:var(--serif);font-weight:700;font-size:36px;letter-spacing:-.03em;color:#FFFFFF;margin-bottom:6px}
.vision-row p{font-size:15px;color:#BDBDBD}

/* ---------- VENTURES ---------- */
.home-ventures__grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.venture-feat{position:relative;overflow:hidden;isolation:isolate;grid-row:span 2;background:#0A0A0A center/cover no-repeat;color:#FFFFFF;border-radius:28px;padding:32px;display:flex;flex-direction:column;gap:14px;transition:transform .25s ease}
.venture-feat::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(10,10,10,.25) 0%,rgba(10,10,10,.45) 40%,rgba(10,10,10,.92) 100%)}
.venture-feat:hover{transform:translateY(-4px)}
.venture-feat__logo{width:132px;height:60px;border-radius:16px;background:#FFFFFF;border:1.5px solid #0A0A0A;box-shadow:4px 4px 0 var(--lime);display:grid;place-items:center;margin-bottom:auto}
.venture-feat__logo img{width:78%;height:70%;object-fit:contain}
.venture-card__logo{position:absolute;left:20px;top:20px;width:48px;height:48px;border-radius:14px;background:#FFFFFF;border:1.5px solid #0A0A0A;display:grid;place-items:center}
.venture-card__logo img{width:80%;height:80%;object-fit:contain}
.venture-feat h3{font-family:var(--serif);font-weight:700;font-size:44px;letter-spacing:-.04em;margin-top:60px}
.venture-feat p{color:#E6E6E6;font-size:15px}
.venture-feat .btn{align-self:flex-start;margin-top:10px}
.home-ventures__small{display:grid;grid-template-columns:1fr 1fr;gap:20px}
.venture-card{position:relative;overflow:hidden;isolation:isolate;min-height:250px;padding-top:84px !important;justify-content:flex-end;background:#0A0A0A center/cover no-repeat;color:#FFFFFF;border:1.5px solid #0A0A0A;border-radius:22px;padding:24px 26px;display:flex;flex-direction:column;gap:6px;transition:transform .25s ease,box-shadow .25s ease}
.venture-card::before{content:"";position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,rgba(10,10,10,.05) 0%,rgba(10,10,10,.35) 40%,rgba(10,10,10,.9) 100%)}
.venture-card:hover{border-color:#0A0A0A;transform:translateY(-4px);box-shadow:6px 6px 0 var(--lime)}
.venture-card h3{font-family:var(--serif);font-weight:700;font-size:21px;letter-spacing:-.02em;padding-right:48px}
.venture-card h3{color:#FFFFFF}
.venture-card p{font-size:14px;color:#E6E6E6}
.venture-card small{margin-top:6px;font-size:13px;font-weight:700;color:var(--lime)}
.venture-card__arrow{position:absolute;right:20px;top:20px;width:38px;height:38px;border-radius:50%;background:var(--lime);color:#0A0A0A;border:1.5px solid #0A0A0A;display:grid;place-items:center;font-size:16px}

/* ---------- FIELD NOTES ---------- */
.home-notes__grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.note-card{display:flex;flex-direction:column;gap:12px}
.note-card__img{position:relative;overflow:hidden;height:220px;border-radius:22px;padding:18px;border:1.5px solid var(--line);transition:border-color .2s ease,box-shadow .25s ease}
.note-card:hover .note-card__img{border-color:#0A0A0A;box-shadow:6px 6px 0 var(--lime)}
.note-card__img::before{content:"";position:absolute;width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.3);right:24px;bottom:-20px;transition:transform .4s ease}
.note-card__img::after{content:"";position:absolute;width:80px;height:80px;border-radius:50%;background:rgba(10,10,10,.12);left:50px;bottom:28px}
.note-card:hover .note-card__img::before{transform:scale(1.25)}
.note-card__img.has-img{background-size:cover;background-position:center}
.note-card__img.has-img::before,.note-card__img.has-img::after{display:none}
.note-card time{font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:var(--muted)}
.note-card h3{font-family:var(--serif);font-weight:700;font-size:21px;line-height:1.25;letter-spacing:-.02em}
.notes-empty{display:flex;flex-direction:column;gap:6px;padding:32px;border:1.5px dashed var(--line);border-radius:22px}
.notes-empty b{font-family:var(--serif);font-size:22px;letter-spacing:-.02em}
.notes-empty span{color:var(--muted);font-size:15px}

@media (max-width: 1100px){
  .home-vision__grid{grid-template-columns:1fr;gap:40px}
  .home-vision__left{position:static}
  .home-ventures__grid{grid-template-columns:1fr}
  .venture-feat{grid-row:auto}
  .home-notes__grid{grid-template-columns:1fr 1fr}
}
@media (max-width: 900px){
  .home-hero{padding:36px 0 64px}
  .home-hero__grid{grid-template-columns:1fr;gap:20px}
  .home-hero__title{font-size:44px}
  .home-hero__lead{font-size:16px}
  .home-hero__sub{display:none}
  .home-hero__ctas{flex-direction:column;align-items:stretch}
  .home-hero__ctas .arrow-link{justify-content:center}
  .world{max-width:420px;margin:8px auto 0;padding:14px 8px 0 0}
  .world__tag{right:0;top:0;font-size:11px;padding:9px 13px}
  .world__badge{position:relative;left:auto;bottom:auto;margin:-22px auto 0;min-width:0;width:max-content;align-items:center;text-align:center;padding:9px 16px}
  .world__badge b{font-size:26px}
  .world__badge strong{font-size:14px}
  .world__badge em{font-size:12.5px}
  .home-marquee{padding:16px 0}
  .home-marquee__item{font-size:16px;gap:24px;padding-right:24px}
  .band--stack{grid-template-columns:1fr;gap:24px}
  .home-systems__grid{grid-template-columns:repeat(2,1fr);gap:10px}
  .sys-card{padding:14px;border-radius:16px}
  .sys-card__top{margin-bottom:10px}
  .sys-card__num{width:28px;height:28px;font-size:11px}
  .sys-card__top .pill{font-size:10px;padding:4px 8px}
  .sys-card h3{font-size:16px;margin-bottom:6px}
  .sys-card__item{padding:7px 0}
  .sys-card__item strong{font-size:13px}
  .sys-card__item span{font-size:11.5px}
  .vz{width:min(340px,100%);align-self:center;align-items:center}
  .vz__levels{justify-content:center}
  .vision-row{grid-template-columns:1fr;gap:8px;padding:26px 0}
  .vision-row h3{font-size:28px}
  .vision-row .btn{justify-self:start;margin-top:8px}
  .home-ventures__small{grid-template-columns:1fr}
  .venture-feat{padding:24px}
  .venture-feat h3{font-size:34px;margin-top:28px}
  .home-notes__grid{grid-template-columns:1fr}
  .note-card__img{height:190px}
}
`;

function Ext({ href, className, style, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className} style={style}>
      {children}
    </a>
  );
}

export default async function HomePage() {
  const posts = (await getPosts()).slice(0, 3);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      {/* HERO */}
      <section className="home-hero">
        <div className="container home-hero__grid">
          <div className="home-hero__copy">
            <span className="eyebrow-pill">Human Systems Designer &amp; Operator</span>
            <h1 className="home-hero__title">
              <span>Earth is not broken.</span>
              <span>
                Human systems <span className="hl" style={{ display: "inline" }}>are.</span>
              </span>
            </h1>
            <p className="home-hero__lead">
              Building an operating system that helps 8 billion humans solve the biggest challenges of our planet — together.
            </p>
            <p className="home-hero__sub">
              Real-world systems. City-scale projects. Sustainable brands. Global impact.
            </p>
            <div className="home-hero__ctas">
              <Link href="/contact" className="btn btn--dark">Get in touch</Link>
              <Link href="/blog" className="btn btn--outline">Read field notes</Link>
              <Ext href="https://www.linkedin.com/in/mayankagarwalgeek/" className="arrow-link">
                Follow on LinkedIn <span>→</span>
              </Ext>
            </div>
          </div>

          <div className="world">
            <HeroEarth />
            <div className="world__tag">One Earth. One Collective.</div>
            <div className="world__badge">
              <b>8B</b>
              <strong>8 billion</strong>
              <em>8,000,000,000</em>
              <span>humans. one operating system.</span>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="home-marquee" aria-label="One Earth. Many Civilisations. One Collective.">
        <div className="home-marquee__track">
          {[...MARQUEE, ...MARQUEE].map((w, i) => (
            <span className="home-marquee__item" key={i}>
              {w} <i />
            </span>
          ))}
        </div>
      </div>

      {/* SYSTEMS IN MOTION */}
      <section className="section">
        <div className="container band band--stack">
          <div className="band__label">
            <h2>
              <b>Systems.</b>
            </h2>
            <p>Small, real systems
              <br />
              already running.</p>
            <p style={{ textTransform: "none", letterSpacing: 0, fontWeight: 500, fontSize: 15 }}>
              Every project is a working prototype of a better human system — from the self, to the street, to the planet.
            </p>
            <Link href="/ventures" className="band__more">
              See all ventures <span>→</span>
            </Link>
          </div>

          <div className="home-systems__grid">
            {SYSTEMS.map((s, i) => (
              <article className="sys-card" key={s.title}>
                <div className="sys-card__top">
                  <span className="sys-card__num">0{i + 1}</span>
                  <span className="pill">{s.tag}</span>
                </div>
                <h3>{s.title}</h3>
                {s.items.map((it) => (
                  <div className="sys-card__item" key={it.name}>
                    <strong>{it.name}</strong>
                    <span>{it.desc}</span>
                  </div>
                ))}
                <div className="sys-card__cta">
                  <Link href="/contact" className="arrow-link">
                    Contact <span>→</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* STRATEGIC VISION */}
      <section className="section section--dark">
        <div className="container home-vision__grid">
          <StrategicVision rows={VISION} />
        </div>
      </section>

      {/* PUBLIC VENTURES */}
      <section className="section divider">
        <div className="container band">
          <div className="band__label">
            <h2>
              <b>Ventures.</b>
            </h2>
            <p>Public ventures,
              <br />
              each with its own website.</p>
            <Link href="/ventures" className="band__more">
              Go deeper <span>→</span>
            </Link>
          </div>

          <div className="home-ventures__grid">
            <Ext href="https://geekcreativeagency.com" className="venture-feat" style={{ backgroundImage: 'url("/ventures/geek.webp")' }}>
              <span className="venture-feat__logo"><img src="/ventures/logos/geek.webp" alt="Geek logo" /></span>
              <h3>Geek</h3>
              <p>Creative agency — brands, content &amp; tech</p>
              <span className="btn btn--gold btn--sm">geekcreativeagency.com →</span>
            </Ext>

            <div className="home-ventures__small" style={{ gridColumn: "auto" }}>
              {VENTURES.map((v) => (
                <Ext href={v.href} className="venture-card" key={v.name} style={{ backgroundImage: `url("${v.bg}")` }}>
                  <span className="venture-card__logo"><img src={v.logo} alt={`${v.name} logo`} /></span>
                  <h3>{v.name}</h3>
                  <p>{v.desc}</p>
                  <small>{v.label}</small>
                  <span className="venture-card__arrow">→</span>
                </Ext>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FIELD NOTES */}
      <section className="section divider">
        <div className="container band">
          <div className="band__label">
            <h2>
              <b>Field Notes.</b>
            </h2>
            <p>Thinking out loud.</p>
            <Link href="/blog" className="band__more">
              All field notes <span>→</span>
            </Link>
          </div>

          <div>
          {posts.length === 0 ? (
            <div className="notes-empty">
              <b>New field notes are on the way.</b>
              <span>Follow on LinkedIn to read them first.</span>
            </div>
          ) : null}
          <div className="home-notes__grid">
            {posts.map((p) => (
              <Link href={`/blog/${p.slug}`} className="note-card" key={p.slug}>
                <div
                  className={`note-card__img${p.coverImage ? " has-img" : ""}`}
                  style={p.coverImage ? { backgroundColor: p.tone, backgroundImage: `url("${p.coverImage}")` } : { background: p.tone }}
                >
                  <span className="pill">{p.tag}</span>
                </div>
                <time>{p.date}</time>
                <h3>{p.title}</h3>
              </Link>
            ))}
          </div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
