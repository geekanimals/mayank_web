"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/* Internal pages open inside this site, external ventures open their own websites */
const NAV = [
  { label: "Home", href: "/" },
  { label: "Geek", href: "https://geekcreativeagency.com", external: true },
  { label: "Sustainify", href: "https://contact756434.wixstudio.com/my-site-5", external: true },
  { label: "Gurugram", href: "https://www.givebacktogurugram.com/", external: true },
  { label: "India 2047", href: "https://contact756434.wixstudio.com/my-site-7", external: true },
  { label: "Project 100", href: "https://project100.ngo/", external: true },
  { label: "Blog", href: "/blog" },
];

const MOBILE_EXTRA = [
  { label: "Ventures", href: "/ventures" },
  { label: "Community", href: "/groups" },
  { label: "Log in", href: "/login" },
];

const css = `
.nav{position:sticky;top:0;z-index:50;background:rgba(246,239,228,.92);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.nav__inner{height:84px;display:flex;align-items:center;justify-content:space-between;gap:24px}
.nav__logo{display:inline-flex;align-items:center;gap:6px;font-family:var(--serif);font-weight:700;font-size:24px;color:var(--ink)}
.nav__logo i{width:7px;height:7px;border-radius:50%;background:var(--gold);display:inline-block}
.nav__menu{display:flex;align-items:center;gap:34px;list-style:none}
.nav__link{position:relative;display:inline-block;font-size:15px;font-weight:500;color:var(--maroon);padding:6px 0;transition:color .2s ease}
.nav__link::after{content:"";position:absolute;left:50%;bottom:-4px;width:24px;height:2px;background:var(--gold);transform:translateX(-50%) scaleX(0);transition:transform .2s ease}
.nav__link:hover{color:var(--ink)}
.nav__link:hover::after,.nav__link.is-active::after{transform:translateX(-50%) scaleX(1)}
.nav__link.is-active{color:var(--ink);font-weight:600}
.nav__cta{padding:13px 22px}
.nav__burger{display:none;width:44px;height:44px;border-radius:50%;background:var(--ink);border:0;cursor:pointer;flex-direction:column;align-items:center;justify-content:center;gap:5px}
.nav__burger span{display:block;width:18px;height:2px;background:var(--cream);transition:transform .25s ease,opacity .25s ease}
.nav__burger.is-open span:first-child{transform:translateY(3.5px) rotate(45deg)}
.nav__burger.is-open span:last-child{transform:translateY(-3.5px) rotate(-45deg)}
.nav__panel{display:none}

@media (max-width: 1100px){
  .nav__inner{height:76px}
  .nav__logo{font-size:20px}
  .nav__menu,.nav__cta{display:none}
  .nav__burger{display:flex}
  .nav__panel{display:block;position:fixed;z-index:49;inset:76px 0 0 0;background:var(--cream);padding:24px var(--gutter);overflow:auto;transform:translateY(-8px);opacity:0;visibility:hidden;transition:opacity .25s ease,transform .25s ease,visibility .25s}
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

          <Link href="/contact" className="btn btn--dark nav__cta">
            Get in touch
          </Link>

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
        <Link href="/contact" className="btn btn--dark" onClick={() => setOpen(false)}>
          Get in touch
        </Link>
      </div>
    </>
  );
}
