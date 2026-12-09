import Link from "next/link";
import CtaBand from "@/app/components/CtaBand";
import { getSiteImages } from "@/app/lib/api";

/* Venture images can be changed in Admin → Site images */
export const revalidate = 30;

export const metadata = {
  title: "Ventures",
  description: "Mayank Agarwal’s public ventures — each one a working prototype of a better human system.",
};

/* Every venture opens its own website */
const VENTURES = [
  { name: "Geek", desc: "Creative agency — brands, content & tech", label: "geekcreativeagency.com", href: "https://geekcreativeagency.com", featured: true, img: "venture_geek" },
  { name: "Sustainify", desc: "Corporate climate action — ESG intentions into governed evidence", label: "Visit site", href: "https://contact756434.wixstudio.com/my-site-5", img: "venture_sustainify" },
  { name: "Give Back to Gurugram", desc: "Citizen-led initiatives for an ideal city", label: "givebacktogurugram.com", href: "https://www.givebacktogurugram.com/", img: "venture_gurugram" },
  { name: "India 2047", desc: "A public ledger of corporate climate action", label: "Visit site", href: "https://contact756434.wixstudio.com/my-site-7", img: "venture_india2047" },
  { name: "Project 100", desc: "Global network for social & environmental peace", label: "project100.ngo", href: "https://project100.ngo/", img: "venture_project100" },
  { name: "Global Peace Orchard", desc: "100 trees, 100 countries — विश्व शांति उपवन", label: "Visit site", href: "https://contact756434.wixstudio.com/my-site-14", img: "venture_orchard" },
];

const EXPERIMENTS = [
  { name: "Arena", tag: "Inner systems", desc: "A self-networking game" },
  { name: "Inner Child", tag: "Inner systems", desc: "Play for corporate regeneration" },
  { name: "One Act of Kindness", tag: "Micro-action", desc: "OAK — one small act a day" },
  { name: "8B", tag: "Collective systems", desc: "A global coordination experiment" },
];

const TONES = ["#EADFCC", "#E3D3BA", "#D9C6A8"];

const css = `
.v-hero{position:relative;overflow:hidden;background:var(--paper);padding:110px 0 120px}
.v-hero__inner{position:relative;display:flex;flex-direction:column;gap:24px;max-width:900px}
.v-hero__title{font-family:var(--serif);font-weight:600;font-size:clamp(40px,5.6vw,76px);line-height:1.06}
.v-hero__title em{display:block;font-style:italic;color:var(--gold-ink)}
.v-hero__rings{position:absolute;right:-40px;top:-30px;width:520px;height:520px}
.v-hero__rings span{position:absolute;border-radius:50%;border:2px solid var(--gold);left:50%;top:50%;transform:translate(-50%,-50%)}
.v-hero__rings span:nth-child(1){width:520px;height:520px;opacity:.38}
.v-hero__rings span:nth-child(2){width:390px;height:390px;opacity:.55}
.v-hero__rings span:nth-child(3){width:260px;height:260px;opacity:.75}
.v-hero__rings span:nth-child(4){width:130px;height:130px;opacity:1}
@media (max-width: 1100px){.v-hero__rings{right:-200px}}
.v-hero__rings b{position:absolute;width:20px;height:20px;border-radius:50%;background:var(--gold);left:50%;top:50%;transform:translate(-50%,-50%)}

.v-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.v-card{background:var(--cream);border-radius:24px;padding:32px;display:flex;flex-direction:column;gap:16px;transition:transform .25s ease,box-shadow .25s ease}
.v-card:hover{transform:translateY(-6px);box-shadow:0 20px 40px rgba(31,19,17,.08)}
.v-card__top{display:flex;justify-content:space-between;align-items:center}
.v-card__logo{width:52px;height:44px;border-radius:14px;background:var(--white);display:grid;place-items:center;font-family:var(--serif);font-weight:700;font-size:22px;color:var(--ink)}
.v-card__img{height:160px;border-radius:18px;background-size:cover !important;background-position:center !important}
.v-card h3{font-family:var(--serif);font-weight:600;font-size:28px}
.v-card p{font-size:14px;line-height:1.6;color:var(--muted)}
.v-card small{font-size:14px;font-weight:600;color:var(--maroon);margin-top:auto}
.v-card--feat{background:var(--ink);color:var(--cream)}
.v-card--feat .v-card__logo{background:var(--gold)}
.v-card--feat .v-card__img{background:var(--maroon)}
.v-card--feat p{color:var(--sand);opacity:.8}
.v-card--feat small{color:var(--gold)}
.v-card--feat .pill{background:var(--maroon);color:var(--gold)}

.x-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:24px}
.x-card{background:var(--maroon);border-radius:24px;padding:32px;display:flex;flex-direction:column;gap:12px}
.x-card .pill{align-self:flex-start;background:var(--ink);color:var(--gold)}
.x-card h3{font-family:var(--serif);font-weight:600;font-size:24px;color:var(--cream)}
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
                  <span className="v-card__logo">{v.name[0]}</span>
                  <span className="pill">{v.featured ? "Featured" : "Opens website"}</span>
                </div>
                <div
                  className="v-card__img"
                  style={{
                    ...(v.featured ? {} : { backgroundColor: TONES[i % 3] }),
                    ...(images[v.img] ? { backgroundImage: `url("${images[v.img]}")` } : {}),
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
          { label: "Read blogs", href: "/blog", variant: "outline" },
        ]}
      />
    </>
  );
}
