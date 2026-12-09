import Link from "next/link";
import { fmtDebateDate, PHASE_LABEL, PLATFORM_LABEL } from "@/app/lib/debates";

const css = `
.dcard{display:flex;flex-direction:column;background:var(--white);border:1px solid var(--line);border-radius:24px;overflow:hidden;transition:transform .25s ease,box-shadow .25s ease}
.dcard:hover{transform:translateY(-4px);box-shadow:0 18px 40px rgba(10,10,10,.1)}
.dcard__top{position:relative;height:150px;background:#0A0A0A center/cover no-repeat;display:flex;align-items:flex-start;justify-content:space-between;padding:16px}
.dcard__top::after{content:"VS";position:absolute;right:18px;bottom:6px;font-family:var(--serif);font-size:64px;font-weight:700;color:rgba(223,246,156,.18);line-height:1}
.dcard__top.has-img::after{display:none}
.dphase{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;font-size:12px;font-weight:700;background:#FFFFFF;color:#0A0A0A}
.dphase.live{background:#C62828;color:#fff}
.dphase.live::before{content:"";width:8px;height:8px;border-radius:50%;background:#fff;animation:dpulse 1.2s ease-in-out infinite}
.dphase.cancelled{background:#EDF0E5;color:#6B5D57}
@keyframes dpulse{50%{opacity:.3}}
.dcard__plat{padding:6px 10px;border-radius:999px;background:rgba(255,255,255,.14);color:#fff;font-size:12px;font-weight:600}
.dcard__body{padding:22px;display:flex;flex-direction:column;gap:12px;flex:1}
.dcard__date{font-size:13px;font-weight:600;color:var(--gold-deep)}
.dcard h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:22px;line-height:1.3}
.dcard__sides{display:flex;flex-direction:column;gap:6px;margin-top:auto}
.dcard__bar{display:flex;height:8px;border-radius:999px;overflow:hidden;background:#EDF0E5}
.dcard__bar i{display:block;height:100%}
.dcard__legend{display:flex;justify-content:space-between;font-size:12px;font-weight:600}
.dcard__cta{font-size:14px;font-weight:700;color:#0A0A0A;display:flex;align-items:center;gap:6px}
`;

export default function DebateCard({ d }) {
  const a = d.counts?.a || 0;
  const b = d.counts?.b || 0;
  const total = a + b;
  const pa = total ? Math.round((a / total) * 100) : 50;
  return (
    <Link href={`/debates/${d.slug}`} className="dcard">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div className={`dcard__top${d.coverImage ? " has-img" : ""}`} style={d.coverImage ? { backgroundImage: `url("${d.coverImage}")` } : undefined}>
        <span className={`dphase ${d.phase}`}>{PHASE_LABEL[d.phase] || d.phase}</span>
        <span className="dcard__plat">{PLATFORM_LABEL[d.platform] || "Online"}</span>
      </div>
      <div className="dcard__body">
        <span className="dcard__date">{fmtDebateDate(d.startAt, { short: true })} IST</span>
        <h3>{d.title}</h3>
        <div className="dcard__sides">
          <div className="dcard__bar" aria-hidden="true">
            <i style={{ width: `${pa}%`, background: "#0A0A0A" }} />
            <i style={{ width: `${100 - pa}%`, background: "#DFF69C" }} />
          </div>
          <div className="dcard__legend">
            <span>
              {d.sideA} · {a}
            </span>
            <span>
              {b} · {d.sideB}
            </span>
          </div>
        </div>
        <span className="dcard__cta">
          {d.phase === "completed" || d.phase === "cancelled" ? "See what happened" : `${d.counts?.total || 0} joined · View & join`} →
        </span>
      </div>
    </Link>
  );
}
