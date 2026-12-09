import Link from "next/link";
import { getSiteImages } from "@/app/lib/api";

export const metadata = {
  title: "Groups",
  description: "Community feed — ask silent questions, share small systems and learn from each other.",
};

/* Sample posts for the design. Connect to your community backend / Wix Groups data. */
const POSTS = [
  {
    author: "Mayank Agarwal",
    date: "Pinned",
    order: 3,
    pinned: true,
    color: "#0A0A0A",
    title: "Welcome to the mayankagarwal.org Group 👋",
    body: "Connect with other members, get updates and share videos. Introduce yourself — what system are you building?",
    reactions: 12,
    comments: 6,
    views: "1.2k",
  },
  {
    author: "Aanchal – Geek",
    date: "Feb 18",
    order: 1,
    color: "#DFF69C",
    title: null,
    body: "Everything at one place… happy to join :-)",
    reactions: 3,
    comments: 1,
    views: 245,
  },
  {
    author: "Member name",
    date: "Feb 24",
    order: 2,
    color: "#E4E8D9",
    title: "Silent question: what is one small system that changed your week?",
    body: "Sharing mine — a 10-minute evening reset with the family. Curious to hear yours.",
    reactions: 5,
    comments: 4,
    views: 248,
  },
];

const css = `
.g-hero{position:relative;overflow:hidden;background:var(--paper);padding:110px 0 48px}
.g-hero__inner{position:relative;display:flex;flex-direction:column;gap:24px;max-width:820px}
.g-hero__rings{position:absolute;right:-40px;top:-80px;width:520px;height:520px}
.g-hero__rings span{position:absolute;border-radius:50%;border:1.5px solid rgba(10,10,10,.55);left:50%;top:50%;transform:translate(-50%,-50%)}
.g-hero__rings span:nth-child(1){width:520px;height:520px;opacity:.38}
.g-hero__rings span:nth-child(2){width:390px;height:390px;opacity:.55}
.g-hero__rings span:nth-child(3){width:260px;height:260px;opacity:.75}
.g-hero__rings span:nth-child(4){width:130px;height:130px;opacity:1}
@media (max-width: 1100px){.g-hero__rings{right:-200px}}

.g-feed{background:var(--paper);padding:24px 0 120px}
.g-layout{display:grid;grid-template-columns:1fr 400px;gap:40px;align-items:start}
.g-col{display:flex;flex-direction:column;gap:20px}
.g-bar{display:flex;justify-content:space-between;gap:12px}
.g-search{flex:1;max-width:420px;margin:0;display:flex;align-items:center;gap:10px;padding:12px 18px;border-radius:999px;background:var(--white);border:1px solid var(--line)}
.g-search input{border:0;outline:0;background:transparent;width:100%;font-size:14px}
.g-sort{padding:12px 16px;border-radius:999px;background:var(--white);border:1px solid var(--line);font-size:13px;font-weight:600;white-space:nowrap;transition:border-color .2s ease}
.g-sort:hover{border-color:var(--ink)}
.g-search button{border:0;background:none;cursor:pointer;font-size:16px;color:var(--muted)}
.g-results{font-size:14px;color:var(--muted)}
.g-results a{color:var(--ink);font-weight:600;margin-left:8px}
.g-empty{padding:40px 24px;border-radius:22px;background:var(--white);border:1px dashed var(--line);text-align:center;color:var(--muted)}
.g-composer{display:flex;align-items:center;gap:12px;padding:16px 20px;border-radius:22px;background:var(--white);border:1px solid var(--line)}
.g-composer p{flex:1;color:var(--muted);font-size:15px}
.avatar{border-radius:50%;flex-shrink:0;display:inline-block}

.g-post{display:flex;flex-direction:column;gap:14px;padding:24px 28px;border-radius:22px;background:var(--white);border:1px solid var(--line)}
.g-post__author{display:flex;align-items:center;gap:12px}
.g-post__author strong{display:block;font-size:14px}
.g-post__author span{font-size:12px;color:var(--muted)}
.g-post h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:20px;line-height:1.4}
.g-post p{font-size:14px;line-height:1.6;color:var(--muted)}
.g-post__stats{display:flex;gap:18px;font-size:13px;font-weight:600;color:var(--muted)}
.g-post__hr{height:1px;background:var(--line)}
.g-post__comment{display:flex;align-items:center;gap:10px;padding:12px 16px;border-radius:999px;background:var(--cream);font-size:13px;color:var(--muted)}

.g-side{display:flex;flex-direction:column;gap:20px;position:sticky;top:110px}
.g-suggest{background:var(--ink);color:var(--cream);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:14px}
.g-suggest .eyebrow{color:var(--gold)}
.g-suggest__cover{height:120px;border-radius:16px;background:var(--maroon) center/cover no-repeat}
.g-suggest h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:22px}
.g-suggest h3 a:hover{color:var(--gold)}
.g-suggest small{font-size:13px;color:var(--sand);opacity:.75}
.g-rules{background:var(--white);border:1px solid var(--line);border-radius:24px;padding:24px;display:flex;flex-direction:column;gap:12px}
.g-rules h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:18px}
.g-rules li{list-style:none;font-size:14px;color:var(--muted)}

@media (max-width: 1100px){
  .g-layout{grid-template-columns:1fr 340px}
}
@media (max-width: 900px){
  .g-hero{padding:40px 0 24px}
  .g-hero__rings{display:none}
  .g-feed{padding:8px 0 64px}
  .g-layout{grid-template-columns:1fr;gap:24px}
  .g-side{position:static;order:-1}
  .g-post{padding:20px}
  .g-search{max-width:none}
}
`;

function PostCard({ post, showGroup = true, avatar = "" }) {
  return (
    <article className="g-post">
      <div className="g-post__author">
        <span className="avatar" style={{ width: 40, height: 40, background: post.color, ...(avatar && post.author === "Mayank Agarwal" ? { backgroundImage: `url("${avatar}")`, backgroundSize: "cover", backgroundPosition: "center" } : {}) }} aria-hidden="true" />
        <div>
          <strong>{post.author}</strong>
          <span>
            {post.date}
            {showGroup ? " · in mayankagarwal.org Group" : ""}
          </span>
        </div>
      </div>
      {post.title ? <h3>{post.title}</h3> : null}
      <p>{post.body}</p>
      <div className="g-post__stats">
        <span>♡ {post.reactions}</span>
        <span>💬 {post.comments}</span>
        <span>👁 {post.views}</span>
      </div>
      <div className="g-post__hr" />
      <Link href="/login" className="g-post__comment">
        <span className="avatar" style={{ width: 26, height: 26, background: "#E4E8D9" }} aria-hidden="true" />
        Write a comment…
      </Link>
    </article>
  );
}

export default async function GroupsPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const images = await getSiteImages();
  const q = String(sp.q || "").trim();
  const sort = sp.sort === "oldest" ? "oldest" : "newest";
  const needle = q.toLowerCase();
  const pinned = POSTS.filter((p) => p.pinned);
  const rest = POSTS.filter((p) => !p.pinned).sort((a, b) => (sort === "newest" ? b.order - a.order : a.order - b.order));
  const list = [...pinned, ...rest].filter(
    (p) => !needle || [p.author, p.title || "", p.body].join(" ").toLowerCase().includes(needle)
  );
  const nextSortHref = `/groups?${new URLSearchParams({ ...(q ? { q } : {}), sort: sort === "newest" ? "oldest" : "newest" }).toString()}`;

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="g-hero">
        <div className="g-hero__rings" aria-hidden="true">
          <span /><span /><span /><span />
        </div>
        <div className="container">
          <div className="g-hero__inner">
            <span className="eyebrow-pill" style={{ alignSelf: "flex-start" }}>Community · Silent questions</span>
            <h1 className="h1">Groups feed.</h1>
            <p className="lead" style={{ maxWidth: 660 }}>
              View groups and posts below — ask silent questions, share small systems, and learn from each other.
            </p>
          </div>
        </div>
      </section>

      <section className="g-feed">
        <div className="container g-layout">
          <div className="g-col">
            <div className="g-bar">
              <form className="g-search" action="/groups" method="get" role="search">
                <button type="submit" aria-label="Search">⌕</button>
                <input type="search" name="q" defaultValue={q} placeholder="Search posts" aria-label="Search posts" />
                {sort === "oldest" ? <input type="hidden" name="sort" value="oldest" /> : null}
              </form>
              <Link href={nextSortHref} className="g-sort" scroll={false}>
                {sort === "newest" ? "Newest ⌄" : "Oldest ⌃"}
              </Link>
            </div>

            {q ? (
              <p className="g-results">
                {list.length} result{list.length === 1 ? "" : "s"} for “{q}”
                <Link href="/groups">Clear</Link>
              </p>
            ) : null}

            <div className="g-composer">
              <span className="avatar" style={{ width: 36, height: 36, background: "#E4E8D9" }} aria-hidden="true" />
              <p>Ask a silent question…</p>
              <Link href="/login" className="btn btn--dark btn--sm">Post</Link>
            </div>

            {list.length ? (
              list.map((p, i) => <PostCard post={p} key={i} avatar={images.authorAvatar} />)
            ) : (
              <p className="g-empty">No posts match your search.</p>
            )}
          </div>

          <aside className="g-side">
            <div className="g-suggest">
              <span className="eyebrow">Suggested group</span>
              <div className="g-suggest__cover" style={images.groupCover ? { backgroundImage: `url("${images.groupCover}")` } : undefined} />
              <h3>
                <Link href="/groups/mayankagarwal-org-group">mayankagarwal.org Group</Link>
              </h3>
              <small>Public · 12 members</small>
              <Link href="/login" className="btn btn--gold btn--block">Join group</Link>
            </div>

            <div className="g-rules">
              <h3>Community guidelines</h3>
              <ul>
                <li>— Be kind — small acts count.</li>
                <li>— Share real systems, not noise.</li>
                <li>— No spam or promotions.</li>
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}
