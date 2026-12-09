import Link from "next/link";
import { notFound } from "next/navigation";
import CtaBand from "@/app/components/CtaBand";
import { getPosts, getPost, getSiteImages } from "@/app/lib/api";

/* New posts from the admin panel work too (pages are built on first visit) */
export const revalidate = 30;
export const dynamicParams = true;

export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "Post not found" };
  return { title: post.title, description: post.excerpt };
}

const css = `
.post-head{background:var(--paper);padding:90px 0 48px}
.post-head__inner{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:22px}
.post-crumb{font-size:13px;font-weight:600;color:var(--muted)}
.post-crumb a:hover{color:var(--ink)}
.post-title{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:clamp(32px,4.4vw,56px);line-height:1.15}
.post-excerpt{font-size:20px;line-height:1.6;color:var(--muted)}
.post-byline{display:flex;align-items:center;gap:14px}
.post-avatar{width:44px;height:44px;border-radius:50%;background:var(--maroon) center/cover no-repeat;flex-shrink:0}
.post-byline strong{display:block;font-size:14px}
.post-byline span{font-size:13px;color:var(--muted)}

.post-cover-wrap{background:var(--paper);padding-bottom:72px}
.post-cover{position:relative;overflow:hidden;height:520px;border-radius:24px;padding:18px}
.post-cover::before{content:"";position:absolute;width:220px;height:220px;border-radius:50%;background:rgba(255,255,255,.3);right:12%;bottom:-40px}
.post-cover::after{content:"";position:absolute;width:120px;height:120px;border-radius:50%;background:rgba(10,10,10,.1);left:6%;bottom:60px}
.post-cover.has-img,.related-card__img.has-img{background-size:cover;background-position:center}
.post-cover.has-img::before,.post-cover.has-img::after{display:none}
.post-cover-img{position:relative;margin:0 auto;max-width:1100px}
.post-cover-img img{display:block;width:100%;height:auto;border-radius:24px;border:1px solid var(--line)}
.post-cover-img .pill{position:absolute;left:18px;top:18px}

.post-body{background:var(--paper);padding:24px 0 96px}
.post-body__inner{max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:26px}
.post-body p{font-size:19px;line-height:1.75;color:var(--text)}
.post-body h2{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:32px;line-height:1.25;margin-top:8px}
.post-body blockquote{border-left:4px solid var(--gold);padding:6px 0 6px 28px;font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:30px;line-height:1.35}
.post-figure{display:flex;flex-direction:column;gap:10px}
.post-figure img{width:100%;height:auto;border-radius:20px;display:block}
.post-figure figcaption{font-size:14px;color:var(--muted);text-align:center}
.post-tags{display:flex;gap:10px;flex-wrap:wrap}
.post-tags .pill{background:var(--sand)}
.post-hr{height:1px;background:var(--line)}
.post-author{display:flex;align-items:center;gap:20px;padding:28px;border-radius:24px;background:var(--white);border:1px solid var(--line)}
.post-author .post-avatar{width:72px;height:72px}
.post-author div{flex:1}
.post-author h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:18px;margin-bottom:4px}
.post-author p{font-size:13px;line-height:1.55;color:var(--muted);opacity:1}

.related-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:24px}
.related-card{display:flex;flex-direction:column;gap:14px}
.related-card__img{height:300px;border-radius:24px;padding:18px}
.related-card h3{font-family:var(--serif);font-weight:700;letter-spacing:-.03em;font-size:26px;line-height:1.3}

@media (max-width: 900px){
  .post-head{padding:36px 0 28px}
  .post-head__inner{gap:16px}
  .post-excerpt{font-size:16px}
  .post-cover-wrap{padding-bottom:36px}
  .post-cover{height:220px;border-radius:20px}
  .post-body{padding:8px 0 56px}
  .post-body__inner{gap:20px}
  .post-body p{font-size:16px}
  .post-body h2{font-size:24px}
  .post-body blockquote{font-size:22px;padding-left:20px}
  .post-author{padding:20px;flex-wrap:wrap}
  .post-author .post-avatar{width:56px;height:56px}
  .post-author .btn{width:100%}
  .related-grid{grid-template-columns:1fr}
  .related-card__img{height:200px}
  .related-card h3{font-size:20px}
}
`;

export default async function PostPage({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) notFound();

  const [allPosts, images] = await Promise.all([getPosts(), getSiteImages()]);
  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 2);
  const avatarStyle = images.authorAvatar ? { backgroundImage: `url("${images.authorAvatar}")` } : undefined;
  const bg = (p) => (p.coverImage ? { backgroundColor: p.tone, backgroundImage: `url("${p.coverImage}")` } : { background: p.tone });

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <header className="post-head">
        <div className="container">
          <div className="post-head__inner">
            <p className="post-crumb">
              <Link href="/blog">Field Notes</Link> / <Link href={`/blog?tag=${encodeURIComponent(post.tag)}`}>{post.tag}</Link>
            </p>
            <h1 className="post-title">{post.title}</h1>
            <p className="post-excerpt">{post.excerpt}</p>
            <div className="post-byline">
              <span className="post-avatar" style={avatarStyle} aria-hidden="true" />
              <div>
                <strong>Mayank Agarwal</strong>
                <span>
                  {post.date} · {post.readTime}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="post-cover-wrap">
        <div className="container">
          {post.coverImage ? (
            <figure className="post-cover-img">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImage} alt={post.title} />
              <span className="pill">{post.tag}</span>
            </figure>
          ) : (
            <div className="post-cover" style={bg(post)}>
              <span className="pill">{post.tag}</span>
            </div>
          )}
        </div>
      </div>

      <article className="post-body">
        <div className="container">
          <div className="post-body__inner">
            {post.body.map((b, i) => {
              if (b.type === "h") return <h2 key={i}>{b.text}</h2>;
              if (b.type === "quote") return <blockquote key={i}>“{b.text}”</blockquote>;
              if (b.type === "image") {
                if (!b.url) return null;
                return (
                  <figure className="post-figure" key={i}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={b.url} alt={b.caption || post.title} loading="lazy" />
                    {b.caption ? <figcaption>{b.caption}</figcaption> : null}
                  </figure>
                );
              }
              return <p key={i}>{b.text}</p>;
            })}

            <div className="post-tags">
              {post.tags.map((t) => (
                <span className="pill" key={t}>{t}</span>
              ))}
            </div>

            <div className="post-hr" />

            <div className="post-author">
              <span className="post-avatar" style={avatarStyle} aria-hidden="true" />
              <div>
                <h3>Written by Mayank Agarwal</h3>
                <p>Human Systems Designer &amp; Operator. Building an operating system for 8 billion humans.</p>
              </div>
              <a href="https://www.linkedin.com/in/mayankagarwalgeek/" target="_blank" rel="noopener noreferrer" className="btn btn--outline btn--sm">
                Follow on LinkedIn
              </a>
            </div>
          </div>
        </div>
      </article>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Keep reading</span>
            <h2 className="h2">More field notes.</h2>
          </div>
          <div className="related-grid">
            {related.map((p) => (
              <Link href={`/blog/${p.slug}`} className="related-card" key={p.slug}>
                <div className={`related-card__img${p.coverImage ? " has-img" : ""}`} style={bg(p)}>
                  <span className="pill">{p.tag}</span>
                </div>
                <div className="meta" style={{ display: "flex", gap: 10, fontSize: 13, color: "var(--muted)" }}>
                  <strong style={{ color: "var(--ink)" }}>Mayank Agarwal</strong> · {p.date} · {p.readTime}
                </div>
                <h3>{p.title}</h3>
                <span className="arrow-link">Read more <span>→</span></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
