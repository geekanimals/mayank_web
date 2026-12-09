import Link from "next/link";

const css = `
/* Big statement card (Geek "finale" style): black card, lime highlight */
.cta-band{padding:80px 0 96px;background:#FFFFFF}
.cta-band__card{position:relative;overflow:hidden;background:#0A0A0A;color:#FFFFFF;border-radius:32px;padding:80px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:22px}
.cta-band__card::before{content:"";position:absolute;width:220px;height:220px;border-radius:50%;border:1.5px solid rgba(223,246,156,.35);top:-60px;right:-40px}
.cta-band__card::after{content:"";position:absolute;width:120px;height:120px;border-radius:50%;background:var(--lime);opacity:.12;bottom:-30px;left:60px}
.cta-band__mark{font-family:var(--serif);font-size:90px;line-height:.6;font-weight:700;height:40px;color:var(--lime)}
.cta-band__eyebrow{font-size:12px;font-weight:700;letter-spacing:2.5px;color:var(--lime);text-transform:uppercase}
.cta-band__title{position:relative;font-family:var(--serif);font-weight:700;font-size:clamp(30px,4.4vw,60px);line-height:1;letter-spacing:-.045em;text-transform:uppercase;max-width:960px}
.cta-band__title em{display:block;font-style:normal;color:var(--lime)}
.cta-band__sub{position:relative;max-width:620px;color:#C9C9C9;font-size:17px;line-height:1.6}
.cta-band__btns{position:relative;display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:8px}
.cta-band .btn--dark{background:var(--lime);color:#0A0A0A}
.cta-band .btn--dark:hover{background:var(--lime-2)}
.cta-band .btn--outline{border-color:#4A4A4A;color:#FFFFFF}
.cta-band .btn--outline:hover{border-color:var(--lime);background:transparent;color:var(--lime)}

@media (max-width: 900px){
  .cta-band{padding:40px 0 56px}
  .cta-band__card{padding:44px 24px;border-radius:26px;gap:18px}
  .cta-band__card::before{width:140px;height:140px}
  .cta-band__card::after{display:none}
  .cta-band__btns{flex-direction:column;width:100%}
  .cta-band__btns .btn{width:100%}
}
`;

function CtaButton({ btn }) {
  const cls = `btn btn--${btn.variant || "dark"}`;
  if (btn.external) {
    return (
      <a className={cls} href={btn.href} target="_blank" rel="noopener noreferrer">
        {btn.label}
      </a>
    );
  }
  return (
    <Link className={cls} href={btn.href}>
      {btn.label}
    </Link>
  );
}

export default function CtaBand({
  eyebrow,
  quote = true,
  line1 = "Small, real systems beat",
  line2 = "loud, fake noise.",
  sub,
  buttons = [
    { label: "Get in touch", href: "/contact" },
    { label: "Follow on LinkedIn", href: "https://www.linkedin.com/in/mayankagarwalgeek/", external: true, variant: "outline" },
  ],
}) {
  return (
    <section className="cta-band">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="container">
        <div className="cta-band__card">
          {eyebrow ? <span className="cta-band__eyebrow">{eyebrow}</span> : null}
          {quote ? <span className="cta-band__mark" aria-hidden="true">“</span> : null}
          <h2 className="cta-band__title">
            {line1}
            {line2 ? <em>{line2}</em> : null}
          </h2>
          {sub ? <p className="cta-band__sub">{sub}</p> : null}
          <div className="cta-band__btns">
            {buttons.map((b) => (
              <CtaButton key={b.label} btn={b} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
