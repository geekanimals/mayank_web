import Link from "next/link";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";

export const metadata = {
  title: "Page not found",
};

const css = `
.nf{position:relative;overflow:hidden;background:var(--paper);padding:140px 0 160px;text-align:center}
.nf__inner{position:relative;display:flex;flex-direction:column;align-items:center;gap:22px}
.nf__code{font-family:var(--serif);font-weight:700;font-size:clamp(90px,16vw,180px);line-height:1;color:var(--gold-ink)}
.nf h1{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:clamp(30px,4vw,48px);line-height:1.2}
.nf p{font-size:17px;line-height:1.6;color:var(--muted);max-width:520px}
.nf__btns{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;margin-top:8px}
@media (max-width: 767px){
  .nf{padding:72px 0 96px}
  .nf__btns{flex-direction:column;width:100%}
  .nf__btns .btn{width:100%}
}
`;

export default function NotFound() {
  return (
    <div className="site-root">
    <Navbar />
    <main>
    <section className="nf">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className="container nf__inner">
        <span className="nf__code">404</span>
        <h1>This page isn&apos;t part of the system.</h1>
        <p>The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s get you back on track.</p>
        <div className="nf__btns">
          <Link href="/" className="btn btn--dark">Back to home</Link>
          <Link href="/blog" className="btn btn--outline">Read field notes</Link>
        </div>
      </div>
    </section>
    </main>
    <Footer />
    </div>
  );
}
