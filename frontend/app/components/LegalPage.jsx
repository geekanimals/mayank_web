/* Shared layout for the Privacy Policy and Terms pages */
const css = `
.legal{background:var(--paper);padding:100px 0 120px}
.legal__card{max-width:860px;margin:0 auto;background:var(--white);border:1px solid var(--line);border-radius:32px;padding:64px}
.legal__card h1{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:clamp(34px,4vw,48px);line-height:1.15;margin:12px 0 10px}
.legal__date{font-size:14px;opacity:.75;margin-bottom:36px}
.legal__card h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:24px;margin:36px 0 12px}
.legal__card p,.legal__card li{font-size:16px;line-height:1.75}
.legal__card ul{padding-left:22px;display:flex;flex-direction:column;gap:6px;margin:10px 0}
.legal__card a{font-weight:600;text-decoration:underline;text-underline-offset:2px}
@media (max-width: 900px){
  .legal{padding:40px 0 64px}
  .legal__card{padding:32px 22px;border-radius:24px}
  .legal__card h2{font-size:21px}
}
`;

export default function LegalPage({ eyebrow, title, updated, children }) {
  return (
    <section className="legal">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="container">
        <article className="legal__card">
          <span className="eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="legal__date">Last updated: {updated}</p>
          {children}
        </article>
      </div>
    </section>
  );
}
