import Link from "next/link";
import CtaBand from "@/app/components/CtaBand";
import { getSiteImages } from "@/app/lib/api";
import { VENTURES } from "@/app/data/ventures";

/* Venture images can be changed in Admin → Site images */
export const revalidate = 30;

export const metadata = {
  title: "Ventures",
  description: "Mayank Agarwal’s public ventures — each one a working prototype of a better human system.",
};

const EXPERIMENTS = [
  { name: "Arena", tag: "Inner systems", desc: "A self-networking game" },
  { name: "Inner Child", tag: "Inner systems", desc: "Play for corporate regeneration" },
  { name: "One Act of Kindness", tag: "Micro-action", desc: "OAK — one small act a day" },
  { name: "8B", tag: "Collective systems", desc: "A global coordination experiment" },
];

const TONES = ["#EDF0E5", "#F4F5F0", "#E4E8D9"];

const css = `
.v-hero{position:relative;overflow:hidden;background:var(--paper);padding:110px 0 120px}
.v-hero__inner{position:relative;display:flex;flex-direction:column;gap:24px;max-width:900px}
.v-hero__title{font-family:var(--serif);font-weight:700;letter-spacing:-.05em;text-transform:uppercase;font-size:clamp(40px,5.6vw,80px);line-height:.98}
.v-hero__title em{display:inline;font-style:normal;color:#0A0A0A;width:fit-content;background:linear-gradient(transparent 58%,var(--lime) 58%,var(--lime) 92%,transparent 92%);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.v-hero__title em::before{content:"";display:block}
.v-hero__rings{position:absolute;right:-40px;top:-30px;width:520px;height:520px}
.v-hero__rings span{position:absolute;border-radius:50%;border:1.5px solid rgba(10,10,10,.55);left:50%;top:50%;transform:translate(-50%,-50%)}
.v-hero__rings span:nth-child(1){width:520px;height:520px;opacity:.38}
.v-hero__rings span:nth-child(2){width:390px;height:390px;opacity:.55}
.v-hero__rings span:nth-child(3){width:260px;height:260px;opacity:.75}
.v-hero__rings span:nth-child(4){width:130px;height:130px;opacity:1}
@media (max-width: 1100px){.v-hero__rings{right:-200px}}
.v-hero__rings b{position:absolute;width:20px;height:20px;border-radius:50%;background:var(--lime);border:2px solid #0A0A0A;left:50%;top:50%;transform:translate(-50%,-50%)}

.v-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.v-card{background:var(--cream);border-radius:24px;padding:32px;display:flex;flex-direction:column;gap:16px;transition:transform .25s ease,box-shadow .25s ease}
.v-card:hover{transform:translateY(-6px);box-shadow:0 20px 40px rgba(10,10,10,.08)}
.v-card__top{display:flex;justify-content:space-between;align-items:center}
.v-card__logo{width:56px;height:56px;border-radius:14px;background:#FFFFFF;border:1.5px solid #0A0A0A;display:grid;place-items:center}
.v-card__logo img{width:80%;height:80%;object-fit:contain}
.v-card__img{height:160px;border-radius:18px;background-size:cover !important;background-position:center !important}
.v-card h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:28px}
.v-card p{font-size:14px;line-height:1.6;color:var(--muted)}
.v-card small{font-size:14px;font-weight:600;color:var(--maroon);margin-top:auto}
.v-card--feat{background:var(--ink);color:var(--cream)}
.v-card--feat .v-card__logo{width:112px;box-shadow:4px 4px 0 var(--lime)}
.v-card--feat .v-card__img{background:var(--maroon)}
.v-card--feat p{color:var(--sand);opacity:.8}
.v-card--feat small{color:var(--gold)}
.v-card--feat .pill{background:var(--maroon);color:var(--gold)}

.x-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
.x-card{background:var(--maroon);border-radius:24px;padding:32px;display:flex;flex-direction:column;gap:12px}
.x-card .pill{align-self:flex-start;background:var(--ink);color:var(--gold)}
.x-card h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:24px;color:var(--cream)}
.x-card p{font-size:14px;color:var(--sand);opacity:.75}
.x-card a{margin-top:auto;color:var(--gold)}

@media (max-width: 1100px){
  .v-grid{grid-template-columns:repeat(2,1fr)}
  .x-grid{grid-template-columns:repeat(2,1fr)}
}
@media (max-width: 900px){
  .v-hero{padding:40px 0 64px}
  .v-hero__rings{display:none}
  .v-grid,.x-grid{grid-template-columns:1fr;gap:16px}
  .v-card,.x-card{padding:22px}
  .v-card__img{height:150px}
  .v-card h3{font-size:24px}
}
`;

export default async function VenturesPage() {
  const images = await getSiteImages();

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="v-hero">
        <div className="v-hero__rings" aria-hidden="true">
          <span /><span /><span /><span /><b />
        </div>
        <div className="container">
          <div className="v-hero__inner">
            <span className="eyebrow-pill" style={{ alignSelf: "flex-start" }}>Ventures</span>
            <h1 className="v-hero__title">
              Small, real systems,
              <em>running in public.</em>
            </h1>
            <p className="lead" style={{ maxWidth: 660 }}>
              Every venture is a working prototype of a better human system — from the self, to the city, to the planet. Each one opens its own website.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Public ventures</span>
            <h2 className="h2">Go deeper into my ventures.</h2>
          </div>
          <div className="v-grid">
            {VENTURES.map((v, i) => (
              <a key={v.name} href={v.href} target="_blank" rel="noopener noreferrer" className={`v-card${v.featured ? " v-card--feat" : ""}`}>
                <div className="v-card__top">
                  <span className="v-card__logo"><img src={v.logo} alt={`${v.name} logo`} /></span>
                  <span className="pill">{v.featured ? "Featured" : "Opens website"}</span>
                </div>
                <div
                  className="v-card__img"
                  style={{
                    ...(v.featured ? {} : { backgroundColor: TONES[i % 3] }),
                    ...((images[v.img] || v.bg) ? { backgroundImage: `url("${images[v.img] || v.bg}")` } : {}),
                  }}
                />
                <h3>{v.name}</h3>
                <p>{v.desc}</p>
                <small>{v.label} ↗</small>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--dark">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Systems in motion</span>
            <h2 className="h2">More experiments in progress.</h2>
          </div>
          <div className="x-grid">
            {EXPERIMENTS.map((x) => (
              <div className="x-card" key={x.name}>
                <span className="pill">{x.tag}</span>
                <h3>{x.name}</h3>
                <p>{x.desc}</p>
                <Link href="/contact" className="arrow-link">
                  Contact <span>→</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand
        buttons={[
          { label: "Get in touch", href: "/contact" },
          { label: "Read field notes", href: "/blog", variant: "outline" },
        ]}
      />
    </>
  );
}
