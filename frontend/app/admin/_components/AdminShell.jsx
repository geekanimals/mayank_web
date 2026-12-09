"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "../_lib/api";
import { adminCss, ToastProvider, Spinner } from "./ui";

/* Sidebar in a fixed sequence: website → blog → contact → debates → members → pages → system */
const NAV = [
  { group: null, items: [{ href: "/admin", label: "Dashboard", icon: "◧" }] },
  {
    group: "Blog",
    items: [
      { href: "/admin/posts", label: "All posts", icon: "✎", exact: true },
      { href: "/admin/posts/new", label: "Write new post", icon: "+" },
      { href: "/admin/blog-author", label: "Author photo", icon: "☻" },
      { href: "/admin/subscribers", label: "Subscribers", icon: "☺" },
    ],
  },
  { group: "Contact", items: [{ href: "/admin/messages", label: "Messages", icon: "✉" }] },
  {
    group: "Debates",
    items: [
      { href: "/admin/debates", label: "All debates", icon: "⚖", exact: true },
      { href: "/admin/debates/new", label: "New debate", icon: "+" },
    ],
  },
  { group: "Members", items: [{ href: "/admin/users", label: "Users", icon: "◉" }] },
  {
    group: "Page images",
    items: [
      { href: "/admin/ventures", label: "Ventures page", icon: "◐" },
      { href: "/admin/groups", label: "Groups page", icon: "◑" },
    ],
  },
  {
    group: "System",
    items: [
      { href: "/admin/media", label: "All uploaded images", icon: "▣" },
      { href: "/admin/settings", label: "Settings", icon: "⚙" },
    ],
  },
];

const css = `
.l-wrap{display:grid;grid-template-columns:260px 1fr;min-height:100vh}
.l-side{background:var(--ink);color:var(--cream);padding:28px 18px;display:flex;flex-direction:column;gap:18px;position:sticky;top:0;height:100vh;overflow-y:auto}
.l-brand{padding:0 10px}
.l-brand b{display:block;font-family:var(--serif);font-size:22px;font-weight:700}
.l-brand span{font-size:12px;letter-spacing:2px;color:var(--gold);font-weight:600}
.l-nav{display:flex;flex-direction:column;gap:2px}
.l-group{font-size:11px;letter-spacing:1.8px;font-weight:700;color:rgba(246,239,228,.62);text-transform:uppercase;padding:16px 12px 6px}
.l-link{display:flex;align-items:center;gap:12px;padding:9px 12px;border-radius:12px;font-size:14px;font-weight:500;color:rgba(246,239,228,.8);transition:background .2s,color .2s}
.l-link i{font-style:normal;width:18px;text-align:center;color:var(--gold)}
.l-link:hover{background:rgba(255,255,255,.06);color:var(--cream)}
.l-link.is-active{background:var(--maroon);color:var(--cream);font-weight:600}
.l-foot{margin-top:auto;padding:12px 10px 0;display:flex;flex-direction:column;gap:10px;font-size:13px;color:rgba(246,239,228,.65);word-break:break-all}
.l-foot a{color:var(--gold);font-weight:600}
.l-foot button{background:none;border:1px solid #4A302A;color:var(--cream);border-radius:999px;padding:9px 14px;cursor:pointer;font-size:13px;font-weight:600}
.l-foot button:hover{border-color:var(--gold);color:var(--gold)}
.l-main{padding:36px 40px 60px;min-width:0}
.l-top{display:none}
@media (max-width: 900px){
  .l-wrap{grid-template-columns:1fr}
  .l-side{position:fixed;inset:0 auto 0 0;width:270px;z-index:100;transform:translateX(-100%);transition:transform .25s}
  .l-side.is-open{transform:none;box-shadow:0 0 0 100vmax rgba(0,0,0,.35)}
  .l-top{display:flex;justify-content:space-between;align-items:center;padding:14px 20px;background:var(--ink);color:var(--cream);position:sticky;top:0;z-index:50}
  .l-top b{font-family:var(--serif);font-size:18px}
  .l-top button{background:var(--maroon);border:0;color:var(--cream);border-radius:10px;padding:8px 12px;cursor:pointer}
  .l-main{padding:24px 20px 48px}
}
`;

const AdminCtx = createContext({ email: "" });
export const useAdmin = () => useContext(AdminCtx);

export default function AdminShell({ children }) {
  const pathname = usePathname() || "/admin";
  const router = useRouter();
  const isLogin = pathname === "/admin/login";
  const [email, setEmail] = useState(null); // null = checking
  const [open, setOpen] = useState(false);

  /* Clear the (expired/invalid) cookie, then go to the login page */
  const toLogin = useCallback(async () => {
    await api.post("/logout").catch(() => {});
    setEmail(null);
    router.replace("/admin/login");
    router.refresh();
  }, [router]);

  useEffect(() => {
    if (isLogin) return undefined;
    let alive = true;
    api
      .get("/me")
      .then((d) => alive && setEmail(d.email))
      .catch(() => alive && toLogin());
    const onLogout = () => toLogin();
    window.addEventListener("admin:logout", onLogout);
    return () => {
      alive = false;
      window.removeEventListener("admin:logout", onLogout);
    };
  }, [isLogin, toLogin]);

  useEffect(() => setOpen(false), [pathname]);

  const active = (item) => {
    if (item.href === "/admin") return pathname === "/admin";
    if (item.href === "/admin/posts") return pathname === "/admin/posts" || (/^\/admin\/posts\/[^/]+$/.test(pathname) && pathname !== "/admin/posts/new");
    if (item.href === "/admin/debates") return pathname === "/admin/debates" || (/^\/admin\/debates\/[^/]+$/.test(pathname) && pathname !== "/admin/debates/new");
    return pathname.startsWith(item.href);
  };

  return (
    <ToastProvider>
      <div className="admin-root">
        <style dangerouslySetInnerHTML={{ __html: adminCss + css }} />
        {isLogin ? (
          children
        ) : !email ? (
          <Spinner />
        ) : (
          <AdminCtx.Provider value={{ email }}>
            <div className="l-wrap">
              <div className="l-top">
                <b>Admin</b>
                <button type="button" onClick={() => setOpen((v) => !v)} aria-label="Menu">
                  ☰
                </button>
              </div>
              <aside className={`l-side${open ? " is-open" : ""}`}>
                <div className="l-brand">
                  <span>ADMIN PANEL</span>
                  <b>Mayank Agarwal</b>
                </div>
                <nav className="l-nav">
                  {NAV.map((g, gi) => (
                    <div key={gi} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      {g.group ? <span className="l-group">{g.group}</span> : null}
                      {g.items.map((n) => (
                        <Link key={n.href} href={n.href} className={`l-link${active(n) ? " is-active" : ""}`}>
                          <i>{n.icon}</i>
                          {n.label}
                        </Link>
                      ))}
                    </div>
                  ))}
                </nav>
                <div className="l-foot">
                  <a href="/" target="_blank" rel="noopener noreferrer">
                    View website ↗
                  </a>
                  <span>Logged in as {email}</span>
                  <button type="button" onClick={toLogin}>
                    Log out
                  </button>
                </div>
              </aside>
              <main className="l-main">{children}</main>
            </div>
          </AdminCtx.Provider>
        )}
      </div>
    </ToastProvider>
  );
}
