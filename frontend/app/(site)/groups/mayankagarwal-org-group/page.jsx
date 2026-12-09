import Link from "next/link";
import { getSiteImages } from "@/app/lib/api";

export const metadata = {
  title: "mayankagarwal.org Group",
  description: "Welcome to the group! Connect with other members, get updates and share videos.",
};

const TABS = ["Discussion", "Media", "Files", "Members", "About"];
const DESCRIPTION = "Welcome to the group! You can connect with other members, get updates and share videos.";

/* Sample content for the design. Connect to your community backend / Wix Groups data. */
const POSTS = [
  { author: "Mayank Agarwal", date: "Pinned", color: "#0A0A0A", title: "Welcome to the mayankagarwal.org Group 👋", body: "Connect with other members, get updates and share videos. Introduce yourself — what system are you building?", reactions: 12, comments: 6, views: "1.2k" },
  { author: "Aanchal – Geek", date: "Feb 18", color: "#DFF69C", title: null, body: "Everything at one place… happy to join :-)", reactions: 3, comments: 1, views: 245 },
  { author: "Member name", date: "Feb 24", color: "#E4E8D9", title: "Silent question: what is one small system that changed your week?", body: "Sharing mine — a 10-minute evening reset with the family. Curious to hear yours.", reactions: 5, comments: 4, views: 248 },
];

const MEMBERS = [
  { name: "Member one", color: "#0A0A0A" },
  { name: "Member two", color: "#DFF69C" },
  { name: "Member three", color: "#E4E8D9" },
  { name: "Member four", color: "#7A6A60" },
  { name: "Member five", color: "#F4F5F0" },
];

const css = `
.gp-head{background:var(--paper);padding:40px 0 0}
.gp-crumb{font-size:13px;font-weight:600;color:var(--muted);margin-bottom:24px}
.gp-crumb a:hover{color:var(--ink)}
.gp-cover{position:relative;overflow:hidden;height:260px;border-radius:28px;background:var(--ink) center/cover no-repeat}
.gp-cover.has-img span{display:none}
.gp-cover span{position:absolute;border-radius:50%;border:1.5px solid var(--gold);right:140px;top:50%;transform:translate(50%,-50%)}
.gp-cover span:nth-child(1){width:360px;height:360px;opacity:.2}
.gp-cover span:nth-child(2){width:240px;height:240px;opacity:.35}
.gp-cover span:nth-child(3){width:120px;height:120px;opacity:.7}
.gp-info{display:flex;justify-content:space-between;align-items:center;gap:20px;margin:28px 0 24px}
.gp-info h1{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:44px;line-height:1.15}
.gp-info p{font-size:14px;font-weight:600;color:var(--muted);margin-top:6px}
.gp-actions{display:flex;gap:10px}
.gp-tabs{display:flex;gap:36px;border-bottom:1px solid var(--line);overflow-x:auto}
.gp-tab{position:relative;padding:4px 0 14px;font-size:15px;font-weight:500;color:var(--muted);white-space:nowrap}
.gp-tab::after{content:"";position:absolute;left:0;bottom:-1px;width:100%;height:3px;background:var(--gold);transform:scaleX(0);transition:transform .2s ease}
.gp-tab:hover{color:var(--ink)}
.gp-tab.is-active{color:var(--ink);font-weight:600}
.gp-tab.is-active::after{transform:scaleX(1)}

.gp-body{background:var(--paper);padding:40px 0 120px}
.gp-layout{display:grid;grid-template-columns:1fr 400px;gap:40px;align-items:start}
.gp-col{display:flex;flex-direction:column;gap:20px}
.gp-about{background:var(--sand);border-radius:22px;padding:20px 24px}
.gp-about h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:16px;margin-bottom:6px}
.gp-about p{font-size:14px;line-height:1.6;color:var(--maroon)}
.avatar{border-radius:50%;flex-shrink:0;display:inline-block}

.gp-post{display:flex;flex-direction:column;gap:14px;padding:24px 28px;border-radius:22px;background:var(--white);border:1px solid var(--line)}
.gp-post__author{display:flex;align-items:center;gap:12px}
.gp-post__author strong{display:block;font-size:14px}
.gp-post__author span{font-size:12px;color:var(--muted)}
.gp-post h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:20px;line-height:1.4}
.gp-post p{font-size:14px;line-height:1.6;color:var(--muted)}
.gp-post__stats{display:flex;gap:18px;font-size:13px;font-weight:600;color:var(--muted)}
.gp-post__hr{height:1px;background:var(--line)}
.gp-post__comment{display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:999px;background:var(--cream);font-size:13px;color:var(--muted)}

.gp-media{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}
.gp-media div{aspect-ratio:1;border-radius:18px}
.gp-empty{padding:48px 24px;border-radius:22px;background:var(--white);border:1px dashed var(--line);text-align:center;color:var(--muted);font-size:15px}

.gp-members{background:var(--white);border:1px solid var(--line);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:16px;position:sticky;top:110px}
.gp-members h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:18px}
.gp-member{display:flex;justify-content:space-between;align-items:center;gap:12px}
.gp-member div{display:flex;align-items:center;gap:12px;font-size:14px;font-weight:600}
.gp-follow{padding:7px 14px;border-radius:999px;border:1px solid var(--ink);font-size:12px;font-weight:600;background:transparent;cursor:pointer;transition:background .2s ease,color .2s ease}
.gp-follow:hover{background:var(--ink);color:var(--cream)}

@media (max-width: 1100px){
  .gp-layout{grid-template-columns:1fr 340px}
}
@media (max-width: 900px){
  .gp-head{padding-top:24px}
  .gp-crumb{margin-bottom:18px}
  .gp-cover{height:160px;border-radius:20px}
  .gp-cover span{right:60px}
  .gp-info{flex-direction:column;align-items:flex-start;gap:14px;margin:20px 0 18px}
  .gp-info h1{font-size:30px}
  .gp-tabs{gap:22px}
  .gp-tab{font-size:13px}
  .gp-body{padding:24px 0 64px}
  .gp-layout{grid-template-columns:1fr;gap:24px}
  .gp-members{position:static}
  .gp-post{padding:20px}
  .gp-media{grid-template-columns:repeat(2,1fr)}
}
`;

function PostCard({ post, avatar = "" }) {
  return (
    <article className="gp-post">
      <div className="gp-post__author">
        <span className="avatar" style={{ width: 40, height: 40, background: post.color, ...(avatar && post.author === "Mayank Agarwal" ? { backgroundImage: `url("${avatar}")`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }} aria-hidden="true" />
        <div>
          <strong>{post.author}</strong>
          <span>{post.date}</span>
        </div>
      </div>
      {post.title ? <h3>{post.title}</h3> : null}
      <p>{post.body}</p>
      <div className="gp-post__stats">
        <span>♡ {post.reactions}</span>
        <span>💬 {post.comments}</span>
        <span>👁 {post.views}</span>
      </div>
      <div className="gp-post__hr" />
      <Link href="/login" className="gp-post__comment">
        <span className="avatar" style={{ width: 26, height: 26, background: "#E4E8D9" }} aria-hidden="true" />
        Write a comment…
      </Link>
    </article>
  );
}

function TabContent({ tab, avatar = "" }) {
  if (tab === "Media") {
    return (
      <div className="gp-media">
        {["#EDF0E5", "#F4F5F0", "#E4E8D9", "#0A0A0A", "#DFF69C", "#EDF0E5"].map((c, i) => (
          <div key={i} style={{ background: c }} />
        ))}
      </div>
    );
  }
  if (tab === "Files") return <p className="gp-empty">No files shared yet. Join the group to share documents.</p>;
  if (tab === "Members") {
    return (
      <div className="gp-col">
        {MEMBERS.map((m) => (
          <div className="gp-post" key={m.name} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <div className="gp-post__author">
              <span className="avatar" style={{ width: 40, height: 40, background: m.color }} aria-hidden="true" />
              <strong>{m.name}</strong>
            </div>
            <Link href="/login" className="gp-follow">Follow</Link>
          </div>
        ))}
      </div>
    );
  }
  if (tab === "About") {
    return (
      <div className="gp-about">
        <h2>About this group</h2>
        <p>{DESCRIPTION}</p>
        <p style={{ marginTop: 10 }}>Public group · Anyone can see who&apos;s in the group and what they post.</p>
      </div>
    );
  }
  return (
    <>
      <div className="gp-about">
        <h2>About this group</h2>
        <p>{DESCRIPTION}</p>
      </div>
      {POSTS.map((p, i) => (
        <PostCard post={p} key={i} avatar={avatar} />
      ))}
    </>
  );
}

export default async function GroupPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const tab = TABS.find((t) => t.toLowerCase() === String(sp.tab || "").toLowerCase()) || "Discussion";
  const images = await getSiteImages();

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="gp-head">
        <div className="container">
          <p className="gp-crumb">
            <Link href="/">Home</Link> / <Link href="/groups">Groups</Link> / mayankagarwal.org Group
          </p>
          <div
            className={`gp-cover${images.groupCover ? " has-img" : ""}`}
            style={images.groupCover ? { backgroundImage: `url("${images.groupCover}")` } : undefined}
            aria-hidden="true"
          >
            <span /><span /><span />
          </div>
          <div className="gp-info">
            <div>
              <h1>mayankagarwal.org Group</h1>
              <p>Public · 12 members</p>
            </div>
            <div className="gp-actions">
              <Link href="/login" className="btn btn--dark">Join group</Link>
              <a
                className="btn btn--outline"
                href="https://www.linkedin.com/sharing/share-offsite/?url=https://www.mayankagarwal.org/groups/mayankagarwal-org-group"
                target="_blank"
                rel="noopener noreferrer"
              >
                Share
              </a>
            </div>
          </div>
          <nav className="gp-tabs" aria-label="Group sections">
            {TABS.map((t) => (
              <Link
                key={t}
                href={t === "Discussion" ? "/groups/mayankagarwal-org-group" : `/groups/mayankagarwal-org-group?tab=${t.toLowerCase()}`}
                className={`gp-tab${tab === t ? " is-active" : ""}`}
                scroll={false}
              >
                {t}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="gp-body">
        <div className="container gp-layout">
          <div className="gp-col">
            <TabContent tab={tab} avatar={images.authorAvatar} />
          </div>

          <aside className="gp-members">
            <h2>Members · 12</h2>
            {MEMBERS.map((m) => (
              <div className="gp-member" key={m.name}>
                <div>
                  <span className="avatar" style={{ width: 34, height: 34, background: m.color }} aria-hidden="true" />
                  {m.name}
                </div>
                <Link href="/login" className="gp-follow">Follow</Link>
              </div>
            ))}
            <Link href="/groups/mayankagarwal-org-group?tab=members" className="btn btn--outline btn--block" scroll={false}>
              See all members (12)
            </Link>
          </aside>
        </div>
      </section>
    </>
  );
}
