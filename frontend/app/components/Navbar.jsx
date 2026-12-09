"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { fetchMe } from "@/app/lib/user";

/* Internal pages open inside this site, external ventures open their own websites */
const NAV = [
  { label: "Home", href: "/" },
  { label: "Geek", href: "https://geekcreativeagency.com", external: true },
  { label: "Sustainify", href: "https://contact756434.wixstudio.com/my-site-5", external: true },
  { label: "Gurugram", href: "https://www.givebacktogurugram.com/", external: true },
  { label: "India 2047", href: "https://contact756434.wixstudio.com/my-site-7", external: true },
  { label: "Project 100", href: "https://project100.ngo/", external: true },
  { label: "Blog", href: "/blog" },
  { label: "Debates", href: "/debates" },
];

const MOBILE_EXTRA = [
  { label: "Ventures", href: "/ventures" },
  { label: "Community", href: "/groups" },
];

const css = `
/* Same colours as the live site header: deep maroon bar, white text, yellow accent */
.nav{position:sticky;top:0;z-index:50;background:#321010;border-bottom:1px solid rgba(255,255,255,.08)}
.nav__inner{height:84px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.nav__logo{display:inline-flex;align-items:center;gap:6px;font-family:var(--serif);font-weight:700;font-size:24px;color:#FFFFFF}
.nav__logo i{width:7px;height:7px;border-radius:50%;background:#FFCA4D;display:inline-block}
.nav__menu{display:flex;align-items:center;gap:34px;list-style:none}
.nav__link{position:relative;display:inline-block;font-size:15px;font-weight:500;color:#FFFFFF;padding:6px 0;transition:color .2s ease}
.nav__link::after{content:"";position:absolute;left:50%;bottom:-4px;width:24px;height:2px;background:#FFCA4D;transform:translateX(-50%) scaleX(0);transition:transform .2s ease}
.nav__link:hover{color:#FFCA4D}
.nav__link:hover::after,.nav__link.is-active::after{transform:translateX(-50%) scaleX(1)}
.nav__link.is-active{color:#FFCA4D;font-weight:600}
.nav__cta{padding:13px 22px}
.nav .nav__cta{background:#FFCA4D;color:#000}
.nav .nav__cta:hover{background:#F2B830}
.nav__user{display:inline-flex;align-items:center;gap:10px;padding:5px 18px 5px 5px;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:#FFFFFF;font-size:14px;font-weight:600;transition:background .2s ease,border-color .2s ease}
.nav__user:hover,.nav__user.is-active{background:rgba(255,202,77,.16);border-color:#FFCA4D}
.nav__avatar{width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid #FFCA4D;background:#5A2A22;display:grid;place-items:center;font-weight:700;color:#FFCA4D;flex-shrink:0}
.nav__burger{display:none;width:44px;height:44px;border-radius:50%;background:#FFCA4D;border:0;cursor:pointer;flex-direction:column;align-items:center;justify-content:center;gap:5px}
.nav__burger span{display:block;width:18px;height:2px;background:#321010;transition:transform .25s ease,opacity .25s ease}
.nav__burger.is-open span:first-child{transform:translateY(3.5px) rotate(45deg)}
.nav__burger.is-open span:last-child{transform:translateY(-3.5px) rotate(-45deg)}
.nav__panel{display:none}

@media (max-width: 1100px){
  .nav__inner{height:76px}
  .nav__logo{font-size:20px}
  .nav__menu,.nav__cta{display:none}
  .nav__user{margin-left:auto;margin-right:-12px;padding:3px}
  .nav__uname{display:none}
  .nav__burger{display:flex}
  .nav__panel{display:block;position:fixed;z-index:49;inset:76px 0 0 0;background:var(--paper);padding:24px var(--gutter);overflow:auto;transform:translateY(-8px);opacity:0;visibility:hidden;transition:opacity .25s ease,transform .25s ease,visibility .25s}
  .nav__panel.is-open{opacity:1;visibility:visible;transform:none}
  .nav__panel ul{list-style:none;display:flex;flex-direction:column}
  .nav__panel li a{display:flex;justify-content:space-between;align-items:center;padding:18px 0;border-bottom:1px solid var(--line);font-family:var(--serif);font-size:26px;font-weight:600}
  .nav__panel li a small{font-family:var(--sans);font-size:12px;font-weight:600;color:var(--muted);letter-spacing:1px}
  .nav__panel .btn{margin-top:24px;width:100%}
}
`;

function NavLink({ item, className, onClick, children }) {
  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick}>
        {children}
      </a>
    );
  }
  return (
    <Link href={item.href} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

export default function Navbar() {
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState(null);

  // Who is signed in (Google). Re-checked when the visitor logs out.
  useEffect(() => {
    const load = () => fetchMe().then(setUser);
    load();
    window.addEventListener("user:changed", load);
    return () => window.removeEventListener("user:changed", load);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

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
              {NAV.map((item) => (
                <li key={item.label}>
                  <NavLink item={item} className={`nav__link${!item.external && isActive(item.href) ? " is-active" : ""}`}>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>

          {user ? (
            <Link href="/profile" className={`nav__user${isActive("/profile") ? " is-active" : ""}`} aria-label="My profile">
              {user.picture ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img className="nav__avatar" src={user.picture} alt="" referrerPolicy="no-referrer" />
              ) : (
                <span className="nav__avatar">{(user.name || user.email || "?").charAt(0).toUpperCase()}</span>
              )}
              <span className="nav__uname">{user.firstName || (user.name || "").split(" ")[0] || "Profile"}</span>
            </Link>
          ) : (
            <Link href="/login" className={`btn btn--dark nav__cta${isActive("/login") ? " is-active" : ""}`}>
              Log in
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
      </header>

      {/* Mobile menu sits outside the header: the header's backdrop-filter would otherwise trap this fixed panel */}
      <div className={`nav__panel${open ? " is-open" : ""}`}>
        <ul>
          {[...NAV, ...MOBILE_EXTRA].map((item) => (
            <li key={item.label}>
              <NavLink item={item} onClick={() => setOpen(false)}>
                {item.label}
                {item.external ? <small>OPENS SITE ↗</small> : null}
              </NavLink>
            </li>
          ))}
        </ul>
        <Link href={user ? "/profile" : "/login"} className="btn btn--dark" onClick={() => setOpen(false)}>
          {user ? "My profile" : "Log in"}
        </Link>
      </div>
    </>
  );
}
