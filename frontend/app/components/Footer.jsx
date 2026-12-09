import Link from "next/link";
import { VENTURES } from "@/app/data/ventures";

const COLUMNS = [
  {
    title: "Explore",
    links: [
      { label: "Home", href: "/" },
      { label: "Field Notes", href: "/blog" },
      { label: "Debates", href: "/debates" },
      { label: "Ventures", href: "/ventures" },
      { label: "Community", href: "/groups" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Ventures",
    links: VENTURES.map((v) => ({ label: v.short, href: v.href, external: true })),
  },
  {
    title: "Connect",
    links: [
      { label: "Get in touch", href: "/contact" },
      { label: "LinkedIn", href: "https://www.linkedin.com/in/mayankagarwalgeek/", external: true },
      { label: "Email", href: "mailto:mayank@geekcreativeagency.com", external: true },
      { label: "Log in", href: "/login" },
    ],
  },
];

const css = `
/* Lime call-to-action strip, then the black footer (Geek pattern) */
.f-cta{background:var(--lime);border-top:1.5px solid #0A0A0A}
.f-cta__in{display:flex;align-items:center;justify-content:space-between;gap:32px;padding-top:44px;padding-bottom:44px}
.f-cta h2{font-family:var(--serif);font-weight:700;font-size:clamp(28px,3.6vw,48px);line-height:1.02;letter-spacing:-.04em;text-transform:uppercase;color:#0A0A0A}
.f-cta .btn{flex-shrink:0}
.footer{background:#0A0A0A;color:#FFFFFF;padding:80px 0 36px}
.footer__top{display:flex;justify-content:space-between;gap:48px}
.footer__brand{max-width:420px;display:flex;flex-direction:column;gap:16px}
.footer__brand h2{display:flex;align-items:center;gap:10px;font-family:var(--serif);font-size:30px;font-weight:700;letter-spacing:-.03em}
.footer__brand h2 i{width:11px;height:11px;border-radius:50%;background:var(--lime)}
.footer__brand p{font-size:15px;line-height:1.75;color:#C9C9C9}
.footer__brand .btn{align-self:flex-start}
.footer__cols{display:flex;gap:72px}
.footer__col h3{font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:var(--lime);margin-bottom:18px}
.footer__col ul{list-style:none;display:flex;flex-direction:column;gap:13px}
.footer__col a{font-size:15px;color:#FFFFFF;transition:color .2s ease}
.footer__col a:hover{color:var(--lime)}
.footer__line{height:1px;background:#2A2A2A;margin:60px 0 26px}
.footer__bottom{display:flex;justify-content:space-between;gap:16px;font-size:13px;color:#A8A8A8}
.footer__bottom a{color:#FFFFFF}
.footer__bottom a:hover{color:var(--lime)}

@media (max-width: 900px){
  .f-cta__in{flex-direction:column;align-items:flex-start;padding-top:36px;padding-bottom:36px;gap:20px}
  .footer{padding:52px 0 36px}
  .footer__top{flex-direction:column;gap:36px}
  .footer__brand h2{font-size:26px}
  .footer__cols{gap:32px;flex-wrap:wrap}
  .footer__line{margin:32px 0 20px}
  .footer__bottom{flex-direction:column;gap:8px}
}
`;

export default function Footer() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="f-cta">
        <div className="container f-cta__in">
          <h2>Let&apos;s build real systems, together.</h2>
          <Link href="/contact" className="btn btn--dark">
            Get in touch →
          </Link>
        </div>
      </section>
      <footer className="footer">
        <div className="container">
          <div className="footer__top">
            <div className="footer__brand">
              <h2>
                Mayank Agarwal <i />
              </h2>
              <p>
                Human Systems Designer &amp; Operator.
                <br />
                One Earth. Many Civilisations. One Collective.
              </p>
              <a className="btn btn--outline-light btn--sm" href="https://www.linkedin.com/in/mayankagarwalgeek/" target="_blank" rel="noopener noreferrer">
                Follow on LinkedIn ↗
              </a>
            </div>

            <div className="footer__cols">
              {COLUMNS.map((col) => (
                <div className="footer__col" key={col.title}>
                  <h3>{col.title}</h3>
                  <ul>
                    {col.links.map((l) => (
                      <li key={l.label}>
                        {l.external ? (
                          <a href={l.href} target={l.href.startsWith("mailto") ? undefined : "_blank"} rel="noopener noreferrer">
                            {l.label}
                          </a>
                        ) : (
                          <Link href={l.href}>{l.label}</Link>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="footer__line" />

          <div className="footer__bottom">
            <p>
              © {new Date().getFullYear()} mayankagarwal.org · <Link href="/privacy">Privacy Policy</Link> · <Link href="/terms">Terms &amp; Conditions</Link>
            </p>
            <p>Small, real systems beat loud, fake noise.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
