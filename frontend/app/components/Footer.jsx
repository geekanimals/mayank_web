import Link from "next/link";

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
    links: [
      { label: "Geek", href: "https://geekcreativeagency.com", external: true },
      { label: "Sustainify", href: "https://contact756434.wixstudio.com/my-site-5", external: true },
      { label: "Gurugram", href: "https://www.givebacktogurugram.com/", external: true },
      { label: "India 2047", href: "https://contact756434.wixstudio.com/my-site-7", external: true },
      { label: "Project 100", href: "https://project100.ngo/", external: true },
      { label: "Peace Orchard", href: "https://contact756434.wixstudio.com/my-site-14", external: true },
    ],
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
/* Same colours as the header */
.footer{background:#321010;color:#FFFFFF;padding:96px 0 40px}
.footer__top{display:flex;justify-content:space-between;gap:48px}
.footer__brand h2{font-family:var(--serif);font-size:32px;font-weight:700;margin-bottom:14px}
.footer__brand p{font-size:15px;line-height:1.75;color:#FFFFFF;opacity:.75;max-width:420px}
.footer__cols{display:flex;gap:80px}
.footer__col h3{font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;color:#FFCA4D;margin-bottom:18px}
.footer__col ul{list-style:none;display:flex;flex-direction:column;gap:14px}
.footer__col a{font-size:15px;color:#FFFFFF;opacity:.9;transition:opacity .2s ease,color .2s ease}
.footer__col a:hover{opacity:1;color:#FFCA4D}
.footer__line{height:1px;background:rgba(255,255,255,.14);margin:64px 0 28px}
.footer__bottom{display:flex;justify-content:space-between;gap:16px;font-size:13px;color:#FFFFFF;opacity:.65}
.footer__bottom a:hover{color:#FFCA4D}

@media (max-width: 900px){
  .footer{padding:56px 0 40px}
  .footer__top{flex-direction:column;gap:32px}
  .footer__brand h2{font-size:26px}
  .footer__cols{gap:28px;flex-wrap:wrap}
  .footer__line{margin:32px 0 20px}
  .footer__bottom{flex-direction:column;gap:8px}
}
`;

export default function Footer() {
  return (
    <footer className="footer">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <h2>Mayank Agarwal</h2>
            <p>
              Human Systems Designer &amp; Operator.
              <br />
              One Earth. Many Civilisations. One Collective.
            </p>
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
  );
}
