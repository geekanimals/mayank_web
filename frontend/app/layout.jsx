import { Inter } from "next/font/google";

/* Website headings: Space Grotesk. Playfair Display stays loaded for the admin panel. Both from Google Fonts in <head>. */

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata = {
  title: {
    default: "Mayank Agarwal — Human Systems Designer & Operator",
    template: "%s | mayankagarwal.org",
  },
  description:
    "Earth is not broken. Human systems are. Mayank Agarwal builds real-world systems that help 8 billion humans solve the biggest challenges of our planet together.",
};

/* ---------- Global design system (shared by every page) ---------- */
const globalCss = `
:root{
  --ink:#1F1311; --maroon:#3A1A16; --maroon-2:#5A2A22; --cream:#F6EFE4; --paper:#FFFFFF; --sand:#EADFCC; --sand-2:#E3D3BA; --sand-3:#D9C6A8;
  --gold:#E8B44A; --gold-ink:#94690F; --gold-deep:#8A5A00; --muted:#7A6A60; --line:#D9CBB5; --white:#FFFFFF; --dline:#4A302A; --dmuted:#6A4A40;
  --serif: var(--font-serif, "Playfair Display"), Georgia, serif;
  --sans: var(--font-sans, "Inter"), system-ui, -apple-system, sans-serif;
  --container: 1400px;
  --gutter: 32px;
}
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
html{scroll-behavior:smooth}
body{font-family:var(--sans);color:var(--ink);background:var(--paper);-webkit-font-smoothing:antialiased;line-height:1.5}
a{color:inherit;text-decoration:none}
img{max-width:100%;display:block}
button,input,select,textarea{font:inherit;color:inherit}

.container{width:100%;max-width:var(--container);margin:0 auto;padding:0 var(--gutter)}
.section{padding:120px 0}
.section--white{background:var(--paper)}
.section--cream{background:var(--paper)}
.section--dark{background:var(--ink);color:var(--cream)}

/* ---------- Website theme (Geek style): white, black and lime #DFF69C ----------
   Only inside .site-root, so the admin panel keeps its own colours.
   Lime is a fill colour (buttons, pills, highlights) and a text colour only on black. */
.site-root{
  --ink:#0A0A0A; --maroon:#0A0A0A; --maroon-2:#262626; --text:#0A0A0A;
  --cream:#F4F5F0; --paper:#FFFFFF; --sand:#EDF0E5; --sand-2:#E4E8D9; --sand-3:#D9DEC9;
  --lime:#DFF69C; --lime-2:#CFEA7E; --gold:#DFF69C; --gold-ink:#0A0A0A; --gold-deep:#3B5600;
  --muted:#5A5A5A; --line:#E4E4E0; --white:#FFFFFF; --dline:#2A2A2A; --dmuted:#9A9A9A;
  --serif:"Space Grotesk", system-ui, -apple-system, sans-serif;
  background:#FFFFFF;color:var(--text);min-height:100vh
}
.site-root .section--dark{background:#0A0A0A;color:#FFFFFF}
.site-root .section--dark .lead{color:#C9C9C9;opacity:1}
.site-root .h1{font-weight:700;text-transform:uppercase;letter-spacing:-.045em;line-height:.98}
.site-root .h2{font-weight:700;letter-spacing:-.035em;line-height:1.05}
.site-root .h3{font-weight:700;letter-spacing:-.02em}
/* Highlighted words: a lime marker behind black text (white text on dark sections) */
.site-root .hl,.site-root .italic-gold{font-style:normal;color:inherit;background:linear-gradient(transparent 58%,var(--lime) 58%,var(--lime) 92%,transparent 92%);padding:0 .06em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.site-root .section--dark .hl,.site-root .section--dark .italic-gold{background:none;color:var(--lime)}
.site-root .eyebrow{font-weight:700;letter-spacing:2px;color:var(--gold-deep)}
.site-root .section--dark .eyebrow{color:var(--lime)}
.site-root .eyebrow-pill{background:var(--lime);color:#0A0A0A;letter-spacing:1.4px}
.site-root .eyebrow-pill::before{background:#0A0A0A}
.site-root .btn{font-weight:700;letter-spacing:.2px}
.site-root .btn--dark{background:#0A0A0A;color:#FFFFFF}
.site-root .btn--dark:hover{background:#262626}
.site-root .btn--outline{border-color:#0A0A0A;color:#0A0A0A}
.site-root .btn--outline:hover{background:#0A0A0A;color:#FFFFFF}
.site-root .btn--gold{background:var(--lime);color:#0A0A0A}
.site-root .btn--gold:hover{background:var(--lime-2)}
.site-root .btn--outline-light{border-color:#3A3A3A;color:#FFFFFF}
.site-root .btn--outline-light:hover{border-color:var(--lime);color:var(--lime)}
.site-root .pill{background:#FFFFFF;color:#0A0A0A;border:1px solid var(--line)}
/* Geek-style section band: big label on the left, content on the right */
.band{display:grid;grid-template-columns:minmax(220px,300px) 1fr;gap:48px;align-items:start}
.band__label{position:sticky;top:110px;display:flex;flex-direction:column;gap:12px}
.band__label h2{font-family:var(--serif);font-weight:700;font-size:clamp(38px,4.2vw,60px);line-height:1;letter-spacing:-.04em}
.band__label h2 b{font-weight:700;background:linear-gradient(transparent 60%,var(--lime) 60%,var(--lime) 92%,transparent 92%)}
.band__label p{font-size:12px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase;color:var(--muted);line-height:1.6}
.band__more{display:inline-flex;align-items:center;gap:10px;margin-top:8px;font-size:13px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;border-bottom:2px solid #0A0A0A;padding-bottom:6px;width:fit-content}
.band__more span{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--lime);transition:transform .2s ease}
.band__more:hover span{transform:translateX(4px)}
.divider{border-top:1px solid var(--line)}
@media (max-width: 900px){
  .band{grid-template-columns:1fr;gap:24px}
  .band__label{position:static}
}

.eyebrow{display:inline-block;font-size:12px;font-weight:600;letter-spacing:2.5px;text-transform:uppercase;color:var(--muted)}
.section--dark .eyebrow{color:var(--gold)}
.eyebrow-pill{display:inline-flex;align-self:flex-start;width:fit-content;align-items:center;gap:10px;padding:10px 16px;border-radius:999px;background:var(--sand);color:var(--maroon);font-size:12px;font-weight:700;letter-spacing:1.6px;text-transform:uppercase}
.eyebrow-pill::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--gold)}

.h1{font-family:var(--serif);font-weight:600;font-size:clamp(40px,6vw,84px);line-height:1.06;letter-spacing:-.5px}
.h2{font-family:var(--serif);font-weight:600;font-size:clamp(34px,4vw,54px);line-height:1.15}
.h3{font-family:var(--serif);font-weight:600;font-size:clamp(22px,2vw,28px);line-height:1.25}
.italic-gold{font-style:italic;color:var(--gold-ink)}
.lead{font-size:clamp(16px,1.4vw,19px);line-height:1.65;color:var(--muted)}
.section--dark .lead{color:var(--sand);opacity:.8}

.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:15px 26px;border-radius:999px;font-size:15px;font-weight:600;border:1.5px solid transparent;cursor:pointer;transition:transform .2s ease,background .2s ease,color .2s ease,border-color .2s ease;white-space:nowrap}
.btn:hover{transform:translateY(-2px)}
.btn--dark{background:var(--ink);color:var(--cream)}
.btn--dark:hover{background:var(--maroon)}
.btn--outline{border-color:var(--ink);color:var(--ink);background:transparent}
.btn--outline:hover{background:var(--ink);color:var(--cream)}
.btn--gold{background:var(--gold);color:var(--ink)}
.btn--gold:hover{background:#f0c260}
.btn--outline-light{border-color:var(--dmuted);color:var(--cream)}
.btn--outline-light:hover{border-color:var(--gold);color:var(--gold)}
.btn--sm{padding:11px 20px;font-size:14px}
.btn--block{width:100%}

.arrow-link{display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:600}
.arrow-link span{transition:transform .2s ease}
.arrow-link:hover span{transform:translateX(4px)}

.pill{display:inline-flex;align-items:center;padding:6px 12px;border-radius:999px;background:var(--white);color:var(--maroon);font-size:12px;font-weight:600}

.section-head{display:flex;flex-direction:column;gap:18px;margin-bottom:48px;max-width:760px}
.section-head--split{max-width:none;flex-direction:row;justify-content:space-between;align-items:flex-end;gap:40px}
.section-head--split p{max-width:420px}

.hero-rings{position:absolute;pointer-events:none;border-radius:50%}

@media (max-width: 767px){
  :root{--gutter:20px}
}

@media (max-width: 900px){
  .section{padding:64px 0}
  .section-head{margin-bottom:28px;gap:14px}
  .section-head--split{flex-direction:column;align-items:flex-start;gap:14px}
  .btn{padding:14px 22px}
  .eyebrow-pill{font-size:10px;padding:9px 14px}
}
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={sans.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <style dangerouslySetInnerHTML={{ __html: globalCss }} />
        {children}
      </body>
    </html>
  );
}
