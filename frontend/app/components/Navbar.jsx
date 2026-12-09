"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { fetchMe } from "@/app/lib/user";
import { VENTURES } from "@/app/data/ventures";

/*
  One menu for every screen size: Home, Field Notes, Debates, Ventures (with the list of
  ventures), Community. On small screens the same items open in a full-screen panel.
*/
const NAV = [
  { label: "Home", href: "/" },
  { label: "Field Notes", href: "/blog" },
  { label: "Debates", href: "/debates" },
  { label: "Ventures", href: "/ventures", ventures: true },
  { label: "Community", href: "/groups" },
];

const css = `
.nav{position:sticky;top:0;z-index:50;background:rgba(255,255,255,.92);backdrop-filter:saturate(180%) blur(14px);-webkit-backdrop-filter:saturate(180%) blur(14px);border-bottom:1px solid var(--line)}
.nav__inner{height:76px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.nav__logo{display:inline-flex;align-items:center;gap:8px;font-family:var(--serif);font-weight:700;font-size:22px;letter-spacing:-.03em;color:#0A0A0A;white-space:nowrap}
.nav__logo i{width:10px;height:10px;border-radius:50%;background:var(--lime);box-shadow:0 0 0 2px #0A0A0A;display:inline-block}
.nav__menu{display:flex;align-items:center;gap:6px;list-style:none}
.nav__item{position:relative}
.nav__link{display:inline-flex;align-items:center;gap:6px;font-size:15px;font-weight:600;color:#0A0A0A;padding:10px 14px;border-radius:999px;border:0;background:none;cursor:pointer;transition:background .2s ease}
.nav__link:hover,.nav__item.is-open > .nav__link{background:var(--cream)}
.nav__link.is-active{background:var(--lime)}
.nav__caret{width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:translateY(-2px) rotate(45deg);transition:transform .2s ease}
.nav__item.is-open .nav__caret{transform:translateY(1px) rotate(-135deg)}
.nav__drop{position:absolute;top:calc(100% + 10px);left:50%;transform:translate(-50%,6px);width:min(560px,90vw);background:#FFFFFF;border:1px solid var(--line);border-radius:22px;box-shadow:0 24px 60px rgba(10,10,10,.12);padding:14px;opacity:0;visibility:hidden;transition:opacity .2s ease,transform .2s ease,visibility .2s}
.nav__item.is-open .nav__drop{opacity:1;visibility:visible;transform:translate(-50%,0)}
.nav__drop-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px}
.nav__drop a.v{display:grid;grid-template-columns:40px 1fr;column-gap:12px;row-gap:3px;align-items:center;padding:12px 14px;border-radius:14px;transition:background .2s ease}
.nav__drop a.v i{grid-row:span 2;width:40px;height:40px;border-radius:11px;background:#FFFFFF;border:1px solid var(--line);display:grid;place-items:center}
.nav__drop a.v i img{width:80%;height:80%;object-fit:contain}
.nav__drop a.v:hover{background:var(--cream)}
.nav__drop a.v b{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px;font-weight:700}
.nav__drop a.v b span{font-size:12px;color:var(--muted);font-weight:600}
.nav__drop a.v small{font-size:13px;color:var(--muted);line-height:1.4}
.nav__drop a.all{display:flex;align-items:center;justify-content:space-between;margin-top:8px;padding:14px 16px;border-radius:14px;background:#0A0A0A;color:#FFFFFF;font-size:14px;font-weight:700}
.nav__drop a.all span{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--lime);color:#0A0A0A}
.nav__right{display:flex;align-items:center;gap:10px}
.nav .nav__cta{background:var(--lime);color:#0A0A0A;padding:12px 22px;border:1.5px solid #0A0A0A}
.nav .nav__cta:hover{background:var(--lime-2)}
.nav__user{display:inline-flex;align-items:center;gap:10px;padding:4px 16px 4px 4px;border-radius:999px;border:1.5px solid #0A0A0A;background:#FFFFFF;color:#0A0A0A;font-size:14px;font-weight:700;transition:background .2s ease}
.nav__user:hover,.nav__user.is-active{background:var(--lime)}
.nav__avatar{width:34px;height:34px;border-radius:50%;object-fit:cover;background:#0A0A0A;display:grid;place-items:center;font-weight:700;color:var(--lime);flex-shrink:0}
.nav__burger{display:none;width:46px;height:46px;border-radius:50%;background:#0A0A0A;border:0;cursor:pointer;flex-direction:column;align-items:center;justify-content:center;gap:5px}
.nav__burger span{display:block;width:18px;height:2px;background:var(--lime);transition:transform .25s ease}
.nav__burger.is-open span:first-child{transform:translateY(3.5px) rotate(45deg)}
.nav__burger.is-open span:last-child{transform:translateY(-3.5px) rotate(-45deg)}
.nav__panel{display:none}

@media (max-width: 1000px){
  .nav__inner{height:68px}
  .nav__logo{font-size:19px}
  .nav__menu,.nav__right .nav__cta,.nav__uname{display:none}
  .nav__user{padding:3px}
  .nav__burger{display:flex}
  .nav__panel{display:block;position:fixed;z-index:49;inset:68px 0 0 0;background:#FFFFFF;padding:12px var(--gutter) 32px;overflow:auto;transform:translateY(-8px);opacity:0;visibility:hidden;transition:opacity .25s ease,transform .25s ease,visibility .25s}
  .nav__panel.is-open{opacity:1;visibility:visible;transform:none}
  .nav__panel > ul{list-style:none;display:flex;flex-direction:column}
  .nav__panel .p-link{display:flex;width:100%;justify-content:space-between;align-items:center;padding:18px 0;border:0;border-bottom:1px solid var(--line);background:none;font-family:var(--serif);font-size:30px;font-weight:700;letter-spacing:-.03em;text-align:left;cursor:pointer;color:#0A0A0A}
  .nav__panel .p-link.is-active{text-decoration:underline;text-decoration-color:var(--lime);text-decoration-thickness:8px;text-underline-offset:-2px}
  .nav__panel .p-link .nav__caret{width:12px;height:12px}
  .nav__panel .p-link.is-open .nav__caret{transform:translateY(3px) rotate(-135deg)}
  .nav__panel .p-sub{list-style:none;display:flex;flex-direction:column;padding:6px 0 10px;border-bottom:1px solid var(--line)}
  .nav__panel .p-sub a{display:flex;justify-content:space-between;align-items:center;padding:11px 0 11px 4px;font-size:17px;font-weight:600}
  .nav__panel .p-sub a em{display:flex;align-items:center;gap:12px;font-style:normal}
  .nav__panel .p-sub a em img{width:30px;height:30px;object-fit:contain;border-radius:8px;background:#FFFFFF;border:1px solid var(--line);padding:3px}
  .nav__panel .p-sub a small{font-size:11px;font-weight:700;letter-spacing:1px;color:var(--muted)}
  .nav__panel .p-sub a.all{font-weight:700}
  .nav__panel .p-sub a.all span{display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--lime)}
  .nav__panel .btn{margin-top:24px;width:100%}
}
`;

function Avatar({ user }) {
  return user.picture ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img className="nav__avatar" src={user.picture} alt="" referrerPolicy="no-referrer" />
  ) : (
    <span className="nav__avatar">{(user.name || user.email || "?").charAt(0).toUpperCase()}</span>
  );
}

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false); // mobile panel
  const [drop, setDrop] = useState(false); // desktop Ventures menu
  const [sub, setSub] = useState(false); // mobile Ventures list
  const [user, setUser] = useState(null);
  const dropRef = useRef(null);

  // Who is signed in. Re-checked when the visitor logs in or out.
  useEffect(() => {
    const load = () => fetchMe().then(setUser);
    load();
    window.addEventListener("user:changed", load);
    return () => window.removeEventListener("user:changed", load);
  }, []);

  useEffect(() => {
    setOpen(false);
    setDrop(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  // Close the Ventures menu on outside click / Escape
  useEffect(() => {
    if (!drop) return undefined;
    const onDown = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) setDrop(false);
    };
    const onKey = (e) => e.key === "Escape" && setDrop(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [drop]);

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      <header className="nav">
        <style dangerouslySetInnerHTML={{ __html: css }} />
        <div className="container nav__inner">
          <Link href="/" className="nav__logo" aria-label="Mayank Agarwal — Home">
            Mayank Agarwal <i />
          </Link>

          <nav aria-label="Main">
            <ul className="nav__menu">
              {NAV.map((item) =>
                item.ventures ? (
                  <li
                    key={item.label}
                    ref={dropRef}
                    className={`nav__item${drop ? " is-open" : ""}`}
                    onMouseEnter={() => setDrop(true)}
                    onMouseLeave={() => setDrop(false)}
                  >
                    <button
                      type="button"
                      className={`nav__link${isActive(item.href) ? " is-active" : ""}`}
                      aria-expanded={drop}
                      aria-haspopup="true"
                      onClick={(e) => {
                        // Mouse: the menu already opens on hover. Touch and keyboard (detail 0) toggle it.
                        if (e.detail > 0 && window.matchMedia("(hover: hover)").matches) return;
                        setDrop((v) => !v);
                      }}
                    >
                      {item.label} <i className="nav__caret" />
                    </button>
                    <div className="nav__drop" role="menu">
                      <div className="nav__drop-grid">
                        {VENTURES.map((v) => (
                          <a key={v.name} className="v" href={v.href} target="_blank" rel="noopener noreferrer" role="menuitem">
                            <i><img src={v.logo} alt="" /></i>
                            <b>
                              {v.name} <span>↗</span>
                            </b>
                            <small>{v.desc}</small>
                          </a>
                        ))}
                      </div>
                      <Link href="/ventures" className="all" role="menuitem">
                        All ventures &amp; experiments <span>→</span>
                      </Link>
                    </div>
                  </li>
                ) : (
                  <li key={item.label} className="nav__item">
                    <Link href={item.href} className={`nav__link${isActive(item.href) ? " is-active" : ""}`}>
                      {item.label}
                    </Link>
                  </li>
                )
              )}
            </ul>
          </nav>

          <div className="nav__right">
            {user ? (
              <Link href="/profile" className={`nav__user${isActive("/profile") ? " is-active" : ""}`} aria-label="My profile">
                <Avatar user={user} />
                <span className="nav__uname">{user.firstName || (user.name || "").split(" ")[0] || "Profile"}</span>
              </Link>
            ) : (
              <Link href="/login" className="btn nav__cta">
                Earth Heros
              </Link>
            )}
            <button
              type="button"
              className={`nav__burger${open ? " is-open" : ""}`}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Small screens: the same menu items. Outside the header so its backdrop-filter can't trap this fixed panel. */}
      <div className={`nav__panel${open ? " is-open" : ""}`}>
        <ul>
          {NAV.map((item) =>
            item.ventures ? (
              <li key={item.label}>
                <button type="button" className={`p-link${sub ? " is-open" : ""}${isActive(item.href) ? " is-active" : ""}`} aria-expanded={sub} onClick={() => setSub((v) => !v)}>
                  {item.label} <i className="nav__caret" />
                </button>
                {sub ? (
                  <ul className="p-sub">
                    {VENTURES.map((v) => (
                      <li key={v.name}>
                        <a href={v.href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
                          <em><img src={v.logo} alt="" />{v.name}</em> <small>OPENS SITE ↗</small>
                        </a>
                      </li>
                    ))}
                    <li>
                      <Link href="/ventures" className="all" onClick={() => setOpen(false)}>
                        All ventures &amp; experiments <span>→</span>
                      </Link>
                    </li>
                  </ul>
                ) : null}
              </li>
            ) : (
              <li key={item.label}>
                <Link href={item.href} className={`p-link${isActive(item.href) ? " is-active" : ""}`} onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              </li>
            )
          )}
        </ul>
        <Link href={user ? "/profile" : "/login"} className="btn btn--gold" style={{ border: "1.5px solid #0A0A0A" }} onClick={() => setOpen(false)}>
          {user ? "My profile" : "Log in"}
        </Link>
      </div>
    </>
  );
}
