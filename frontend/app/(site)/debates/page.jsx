import Link from "next/link";
import { getDebates } from "@/app/lib/api";
import DebateCard from "./DebateCard";

export const revalidate = 15;

export const metadata = {
  title: "Debates",
  description: "Live debates on LinkedIn topics — pick a side, join on the website and debate live on Google Meet.",
};

const css = `
.db-hero{position:relative;overflow:hidden;background:var(--paper);padding:100px 0 70px}
.db-hero__inner{position:relative;display:flex;flex-direction:column;gap:22px;max-width:820px}
.db-hero__rings{position:absolute;right:-40px;top:-40px;width:480px;height:480px;pointer-events:none}
.db-hero__rings span{position:absolute;border-radius:50%;border:1.5px solid rgba(10,10,10,.55);left:50%;top:50%;transform:translate(-50%,-50%)}
.db-hero__rings span:nth-child(1){width:480px;height:480px;opacity:.38}
.db-hero__rings span:nth-child(2){width:340px;height:340px;opacity:.55}
.db-hero__rings span:nth-child(3){width:200px;height:200px;opacity:.8}
@media (max-width: 1100px){.db-hero__rings{right:-200px}}
.db-hero h1{font-family:var(--serif);font-weight:700;letter-spacing:-.05em;text-transform:uppercase;font-size:clamp(40px,5.4vw,80px);line-height:.98}
.db-hero h1 em{display:inline;font-style:normal;color:#0A0A0A;width:fit-content;background:linear-gradient(transparent 58%,var(--lime) 58%,var(--lime) 92%,transparent 92%);-webkit-box-decoration-break:clone;box-decoration-break:clone}
.db-hero h1 em::before{content:"";display:block}
.db-hero p{font-size:18px;line-height:1.65;max-width:620px}
.db-how{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:10px}
.db-how li{list-style:none;background:var(--white);border:1px solid var(--line);border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:6px}
.db-how b{font-family:var(--serif);font-size:26px;color:var(--gold-deep);line-height:1}
.db-how span{font-size:14px;line-height:1.5;font-weight:500}

.db-list{background:var(--paper);padding:20px 0 120px}
.db-group{margin-bottom:56px}
.db-group h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:32px;margin-bottom:22px;display:flex;align-items:center;gap:12px}
.db-group h2 small{font-family:var(--sans);font-size:13px;font-weight:700;padding:4px 10px;border-radius:999px;background:#0A0A0A;color:#DFF69C}
.db-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.db-empty{background:var(--white);border:1px dashed var(--line);border-radius:24px;padding:48px 24px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center}
.db-empty h3{font-family:var(--serif);font-size:26px;font-weight:600}

@media (max-width: 1100px){ .db-grid{grid-template-columns:repeat(2,1fr)} .db-how{grid-template-columns:repeat(2,1fr)} }
@media (max-width: 900px){
  .db-hero{padding:48px 0 32px}
  .db-hero__rings{display:none}
  .db-hero p{font-size:16px}
  .db-how{grid-template-columns:1fr 1fr;gap:10px}
  .db-list{padding:8px 0 64px}
  .db-grid{grid-template-columns:1fr}
  .db-group h2{font-size:26px}
}
`;

export default async function DebatesPage() {
  const debates = await getDebates();
  const groups = [
    { key: "live", title: "Live now", items: debates.filter((d) => d.phase === "live") },
    { key: "upcoming", title: "Upcoming debates", items: debates.filter((d) => d.phase === "upcoming") },
    { key: "completed", title: "Past debates", items: debates.filter((d) => d.phase === "completed" || d.phase === "cancelled") },
  ].filter((g) => g.items.length);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <section className="db-hero">
        <div className="db-hero__rings" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <div className="container">
          <div className="db-hero__inner">
          <span className="eyebrow-pill">Debates</span>
          <h1>
            Two sides.
            <em>One honest conversation.</em>
          </h1>
          <p>
            Topics start as LinkedIn posts. Pick a side, join here, and debate it live on Google Meet with everyone who cares about the
            question.
          </p>
          <ol className="db-how">
            <li>
              <b>1</b>
              <span>Read the topic and the LinkedIn post</span>
            </li>
            <li>
              <b>2</b>
              <span>Log in and pick your side</span>
            </li>
            <li>
              <b>3</b>
              <span>Get the meeting link and calendar invite</span>
            </li>
            <li>
              <b>4</b>
              <span>Join live at the set time</span>
            </li>
          </ol>
          </div>
        </div>
      </section>

      <section className="db-list">
        <div className="container">
          {groups.length === 0 ? (
            <div className="db-empty">
              <h3>No debates yet</h3>
              <p>The next debate will appear here as soon as it’s announced on LinkedIn.</p>
              <Link href="/blog" className="btn btn--outline">
                Read field notes meanwhile
              </Link>
            </div>
          ) : (
            groups.map((g) => (
              <div className="db-group" key={g.key}>
                <h2>
                  {g.title} <small>{g.items.length}</small>
                </h2>
                <div className="db-grid">
                  {g.items.map((d) => (
                    <DebateCard key={d.id} d={d} />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </>
  );
}
