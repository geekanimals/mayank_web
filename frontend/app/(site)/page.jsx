import Link from "next/link";
import CtaBand from "@/app/components/CtaBand";
import HeroEarth from "@/app/components/HeroEarth";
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
  { name: "Sustainify", desc: "Helping brands grow sustainably", label: "Visit site", href: "https://contact756434.wixstudio.com/my-site-5" },
  { name: "Give Back to Gurugram", desc: "Civic action for an ideal city", label: "givebacktogurugram.com", href: "https://www.givebacktogurugram.com/" },
  { name: "India 2047", desc: "ESG & collective climate action", label: "Visit site", href: "https://contact756434.wixstudio.com/my-site-7" },
  { name: "Project 100", desc: "Global Peace Orchard", label: "project100.ngo", href: "https://project100.ngo/" },
];

const MARQUEE = ["One Earth", "Many Civilisations", "One Collective", "One Earth", "Many Civilisations", "One Collective"];

const css = `
/* ---------- HERO ---------- */
.home-hero{position:relative;overflow:hidden;background:var(--paper);padding:90px 0 110px}
.home-hero__grid{display:grid;grid-template-columns:1.3fr .7fr;align-items:center;gap:40px}
.home-hero__copy{display:flex;flex-direction:column;gap:24px}
.home-hero__title{font-family:var(--serif);font-weight:600;font-size:clamp(40px,5.6vw,80px);line-height:1.04;letter-spacing:-.5px}
.home-hero__title em{display:block;font-style:italic;color:var(--gold-ink)}
.home-hero__lead{font-size:19px;line-height:1.6;color:var(--muted);max-width:560px}
.home-hero__sub{font-size:16px;line-height:1.65;color:var(--muted);max-width:560px;opacity:.9}
.home-hero__ctas{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:8px}

.orbit{position:relative;width:100%;max-width:460px;aspect-ratio:1;margin-left:auto}
.orbit__ring{position:absolute;inset:0;border-radius:50%;border:2px dashed rgba(50,16,16,.45);animation:spin 60s linear infinite}
.orbit__ring--2{inset:11%;border:1.5px solid rgba(50,16,16,.3)}
.orbit__dot{position:absolute;border-radius:50%}
.orbit__dot--1{width:20px;height:20px;background:var(--gold);top:calc(50% - 10px);right:7%}
.orbit__dot--2{width:16px;height:16px;background:var(--ink);top:20%;left:18%}
.orbit__dot--3{width:14px;height:14px;background:var(--gold);top:4%;left:40%}
.orbit__badge{position:absolute;z-index:2;left:-8%;bottom:-14%;background:var(--white);border:1px solid var(--line);border-radius:18px;padding:16px 22px;box-shadow:0 14px 40px rgba(31,19,17,.08)}
.orbit__badge strong{display:block;font-family:var(--serif);font-size:26px;font-weight:700}
.orbit__badge span{font-size:13px;color:var(--muted)}
.orbit__tag{position:absolute;z-index:2;right:-2%;top:2%;background:var(--ink);color:var(--cream);font-size:13px;font-weight:600;padding:16px 20px;border-radius:16px}
@keyframes spin{to{transform:rotate(360deg)}}

/* ---------- MARQUEE ---------- */
.home-marquee{background:var(--ink);color:var(--cream);overflow:hidden;padding:26px 0}
.home-marquee__track{display:flex;width:max-content;animation:marquee 30s linear infinite}
.home-marquee__item{display:inline-flex;align-items:center;gap:40px;padding-right:40px;font-family:var(--serif);font-weight:600;font-size:22px;letter-spacing:3px;text-transform:uppercase;white-space:nowrap}
.home-marquee__item i{width:10px;height:10px;background:var(--gold);transform:rotate(45deg);display:inline-block}
@keyframes marquee{to{transform:translateX(-50%)}}

/* ---------- SYSTEMS ---------- */
.home-systems__grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
.sys-card{background:var(--cream);border-radius:24px;padding:28px;display:flex;flex-direction:column;min-height:440px;transition:transform .25s ease,box-shadow .25s ease}
.sys-card:hover{transform:translateY(-6px);box-shadow:0 20px 40px rgba(31,19,17,.08)}
.sys-card__top{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px}
.sys-card__num{font-size:14px;font-weight:700;color:var(--gold-deep)}
.sys-card h3{font-family:var(--serif);font-weight:600;font-size:26px;margin-bottom:20px}
.sys-card__item{border-top:1px solid var(--line);padding:16px 0}
.sys-card__item strong{display:block;font-size:16px;font-weight:600}
.sys-card__item span{font-size:13px;color:var(--muted)}
.sys-card__cta{margin-top:auto;padding-top:16px}

/* ---------- VISION ---------- */
.home-vision__grid{display:grid;grid-template-columns:500px 1fr;gap:80px;align-items:start}
.home-vision__left{display:flex;flex-direction:column;gap:18px;position:sticky;top:120px}
.rings{position:relative;width:400px;height:400px;margin-top:40px}
.rings span{position:absolute;border-radius:50%;border:1.5px solid var(--gold);left:50%;top:50%;transform:translate(-50%,-50%)}
.rings span:nth-child(1){width:400px;height:400px;opacity:.4}
.rings span:nth-child(2){width:300px;height:300px;opacity:.55}
.rings span:nth-child(3){width:200px;height:200px;opacity:.75}
.rings span:nth-child(4){width:100px;height:100px}
.rings b{position:absolute;width:20px;height:20px;border-radius:50%;background:var(--gold);left:50%;top:50%;transform:translate(-50%,-50%)}
.rings em{position:absolute;left:50%;transform:translateX(-50%);font-style:normal;font-size:10px;font-weight:700;letter-spacing:2px;color:var(--gold)}
.home-vision__rows{border-top:1px solid var(--dline)}
.vision-row{display:grid;grid-template-columns:60px 1fr auto;align-items:center;gap:20px;padding:40px 0;border-bottom:1px solid var(--dline)}
.vision-row__num{font-size:14px;font-weight:700;color:var(--gold)}
.vision-row h3{font-family:var(--serif);font-weight:600;font-size:34px;color:var(--cream);margin-bottom:6px}
.vision-row p{font-size:15px;color:var(--sand);opacity:.75}

/* ---------- VENTURES ---------- */
.home-ventures__grid{display:grid;grid-template-columns:480px 1fr;gap:24px}
.venture-feat{background:var(--ink);color:var(--cream);border-radius:28px;padding:32px;display:flex;flex-direction:column;gap:14px;transition:transform .25s ease}
.venture-feat:hover{transform:translateY(-6px)}
.venture-feat__logo{width:64px;height:64px;border-radius:16px;background:var(--gold);color:var(--ink);display:grid;place-items:center;font-family:var(--serif);font-weight:700;font-size:32px;margin-bottom:40px}
.venture-feat h3{font-family:var(--serif);font-weight:600;font-size:40px}
.venture-feat p{color:var(--sand);opacity:.8;font-size:15px}
.venture-feat .btn{align-self:flex-start;margin-top:12px}
.home-ventures__small{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.venture-card{position:relative;background:var(--white);border:1px solid var(--line);border-radius:22px;padding:26px 28px;display:flex;flex-direction:column;gap:6px;transition:border-color .2s ease,transform .25s ease}
.venture-card:hover{border-color:var(--ink);transform:translateY(-4px)}
.venture-card h3{font-family:var(--serif);font-weight:600;font-size:21px;padding-right:48px}
.venture-card p{font-size:14px;color:var(--muted)}
.venture-card small{margin-top:10px;font-size:13px;font-weight:600;color:var(--maroon)}
.venture-card__arrow{position:absolute;right:24px;top:24px;width:40px;height:40px;border-radius:50%;background:var(--cream);display:grid;place-items:center;font-size:16px}

/* ---------- FIELD NOTES ---------- */
.home-notes__grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.note-card{display:flex;flex-direction:column;gap:14px}
.note-card__img{position:relative;overflow:hidden;height:230px;border-radius:24px;padding:20px}
.note-card__img::before{content:"";position:absolute;width:132px;height:132px;border-radius:50%;background:rgba(255,255,255,.3);right:24px;bottom:-20px;transition:transform .4s ease}
.note-card__img::after{content:"";position:absolute;width:80px;height:80px;border-radius:50%;background:rgba(58,26,22,.12);left:50px;bottom:28px}
.note-card:hover .note-card__img::before{transform:scale(1.25)}
.note-card__img.has-img{background-size:cover;background-position:center}
.note-card__img.has-img::before,.note-card__img.has-img::after{display:none}
.note-card time{font-size:13px;font-weight:600;color:var(--muted)}
.note-card h3{font-family:var(--serif);font-weight:600;font-size:22px;line-height:1.35}

@media (max-width: 1100px){
  .home-systems__grid{grid-template-columns:repeat(2,1fr)}
  .home-vision__grid{grid-template-columns:1fr;gap:40px}
  .home-vision__left{position:static}
  .home-ventures__grid{grid-template-columns:1fr}
}
@media (max-width: 900px){
  .home-hero{padding:40px 0 64px}
  .home-hero__grid{grid-template-columns:1fr;gap:20px}
  .home-hero__title{font-size:37px;line-height:1.18}
  .home-hero__lead{font-size:16px}
  .home-hero__sub{display:none}
  .home-hero__ctas{flex-direction:column;align-items:stretch}
  .home-hero__ctas .arrow-link{justify-content:center}
  .orbit{max-width:300px;margin:12px auto 56px}
  .orbit__badge{left:50%;bottom:-16%;transform:translateX(-50%);white-space:nowrap;padding:12px 16px;text-align:center}
  .orbit__badge strong{font-size:20px}
  .orbit__tag{display:none}
  .home-marquee{padding:18px 0}
  .home-marquee__item{font-size:15px;gap:24px;padding-right:24px;letter-spacing:2px}
  .home-systems__grid{grid-template-columns:1fr}
  .sys-card{min-height:0;padding:22px}
  .sys-card h3{font-size:24px}
  .rings{display:none}
  .vision-row{grid-template-columns:1fr;gap:8px;padding:26px 0}
  .vision-row h3{font-size:28px}
  .vision-row .btn{justify-self:start;margin-top:8px}
  .home-ventures__small{grid-template-columns:1fr}
  .venture-feat{padding:24px}
  .venture-feat__logo{margin-bottom:20px}
  .venture-feat h3{font-size:32px}
  .home-notes__grid{grid-template-columns:1fr}
  .note-card__img{height:200px}
}
`;

function Ext({ href, className, children }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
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
              Earth is not broken.
              <em>Human systems are.</em>
            </h1>
            <p className="home-hero__lead">
              Building an operating system that helps 8 billion humans solve the biggest challenges of our planet — together.
            </p>
            <p className="home-hero__sub">
              I build real-world systems &amp; projects that solve city-specific problems, help brands grow sustainably, and create global impact.
            </p>
            <div className="home-hero__ctas">
              <Link href="/contact" className="btn btn--dark">Get in touch</Link>
              <Link href="/blog" className="btn btn--outline">Read blogs</Link>
              <Ext href="https://www.linkedin.com/in/mayankagarwalgeek/" className="arrow-link">
                Follow on LinkedIn <span>→</span>
              </Ext>
            </div>
          </div>

          <div className="orbit" aria-hidden="true">
            <div className="orbit__ring" />
            <div className="orbit__ring orbit__ring--2" />
            <HeroEarth />
            <i className="orbit__dot orbit__dot--1" />
            <i className="orbit__dot orbit__dot--2" />
            <i className="orbit__dot orbit__dot--3" />
            <div className="orbit__badge">
              <strong>8,000,000,000</strong>
              <span>humans. one operating system.</span>
            </div>
            <div className="orbit__tag">One Earth. One Collective.</div>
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
      <section className="section section--white">
        <div className="container">
          <div className="section-head section-head--split">
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <span className="eyebrow">01 — Systems in motion</span>
              <h2 className="h2">
                Small, real systems
                <br />
                already running.
              </h2>
            </div>
            <p className="lead">Every project is a working prototype of a better human system — from the self, to the street, to the planet.</p>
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
          <div className="home-vision__left">
            <span className="eyebrow">02 — Strategic vision</span>
            <h2 className="h2">
              From my building
              <br />
              to the planet.
            </h2>
            <p className="lead">Change compounds outward — one ring at a time.</p>
            <div className="rings" aria-hidden="true">
              <span /><span /><span /><span />
              <b />
              <em style={{ top: 132 }}>CITY</em>
              <em style={{ top: 82, opacity: 0.7 }}>NATION</em>
              <em style={{ top: 32, opacity: 0.5 }}>PLANET</em>
            </div>
          </div>

          <div className="home-vision__rows">
            {VISION.map((v, i) => (
              <div className="vision-row" key={v.title}>
                <span className="vision-row__num">0{i + 1}</span>
                <div>
                  <h3>{v.title}</h3>
                  <p>{v.desc}</p>
                </div>
                {v.external ? (
                  <Ext href={v.href} className="btn btn--outline-light btn--sm">
                    Know more <span style={{ color: "var(--gold)" }}>→</span>
                  </Ext>
                ) : (
                  <Link href={v.href} className="btn btn--outline-light btn--sm">
                    Know more <span style={{ color: "var(--gold)" }}>→</span>
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PUBLIC VENTURES */}
      <section className="section section--cream">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">03 — Public ventures</span>
            <h2 className="h2">
              <Link href="/ventures">Go deeper into my ventures.</Link>
            </h2>
          </div>

          <div className="home-ventures__grid">
            <Ext href="https://geekcreativeagency.com" className="venture-feat">
              <span className="venture-feat__logo">G</span>
              <h3>Geek</h3>
              <p>Creative agency — brands, content &amp; tech</p>
              <span className="btn btn--gold btn--sm">geekcreativeagency.com →</span>
            </Ext>

            <div className="home-ventures__small">
              {VENTURES.map((v) => (
                <Ext href={v.href} className="venture-card" key={v.name}>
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
      <section className="section section--white">
        <div className="container">
          <div className="section-head section-head--split">
            <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
              <span className="eyebrow">04 — Field notes</span>
              <h2 className="h2">Thinking out loud.</h2>
            </div>
            <Link href="/blog" className="btn btn--outline">All blogs</Link>
          </div>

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
      </section>

      <CtaBand />
    </>
  );
}
