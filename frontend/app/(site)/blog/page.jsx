import Link from "next/link";
import NewsletterForm from "@/app/components/NewsletterForm";
import { getPosts } from "@/app/lib/api";

export const metadata = {
  title: "Field Notes",
  description: "Notes on purpose-driven leadership, founder-led growth and building human systems that actually work.",
};

const css = `
.blog-hero{position:relative;overflow:hidden;background:var(--paper);padding:110px 0 80px}
.blog-hero__inner{position:relative;display:flex;flex-direction:column;gap:24px;max-width:820px}
.blog-hero__rings{position:absolute;right:-40px;top:-60px;width:520px;height:520px}
.blog-hero__rings span{position:absolute;border-radius:50%;border:2px solid var(--gold);left:50%;top:50%;transform:translate(-50%,-50%)}
.blog-hero__rings span:nth-child(1){width:520px;height:520px;opacity:.38}
.blog-hero__rings span:nth-child(2){width:390px;height:390px;opacity:.55}
.blog-hero__rings span:nth-child(3){width:260px;height:260px;opacity:.75}
.blog-hero__rings span:nth-child(4){width:130px;height:130px;opacity:1}
@media (max-width: 1100px){.blog-hero__rings{right:-200px}}
.blog-hero__rings b{position:absolute;width:20px;height:20px;border-radius:50%;background:var(--gold);left:50%;top:50%;transform:translate(-50%,-50%)}

.cover{position:relative;overflow:hidden;border-radius:24px;padding:18px}
.cover::before{content:"";position:absolute;border-radius:50%;background:rgba(255,255,255,.3);width:40%;aspect-ratio:1;right:6%;bottom:-12%;transition:transform .4s ease}
.cover::after{content:"";position:absolute;border-radius:50%;background:rgba(58,26,22,.1);width:18%;aspect-ratio:1;left:8%;bottom:14%}
a:hover .cover::before{transform:scale(1.2)}
.cover.has-img{background-size:cover;background-position:center}
.cover.has-img::before,.cover.has-img::after{display:none}

.blog-feat{background:var(--paper);padding:0 0 8px}
/* Divider between the featured post and the list of all posts */
.blog-divider{display:flex;align-items:center;gap:20px;margin-top:96px}
.blog-divider::before,.blog-divider::after{content:"";flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(201,150,43,0),#C9962B 55%,#321010)}
.blog-divider::after{background:linear-gradient(270deg,rgba(201,150,43,0),#C9962B 55%,#321010)}
.blog-divider span{display:inline-flex;align-items:center;gap:12px;padding:10px 22px;border-radius:999px;background:#321010;color:#FFCA4D;font-size:12px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;white-space:nowrap;box-shadow:0 10px 24px rgba(50,16,16,.18)}
.blog-divider span::before,.blog-divider span::after{content:"";width:7px;height:7px;background:#FFCA4D;transform:rotate(45deg)}
#all-posts.section{padding-top:72px}
.blog-feat__card{display:grid;grid-template-columns:640px 1fr;gap:48px;align-items:center}
.blog-feat__card .cover{height:400px}
.blog-feat__text{display:flex;flex-direction:column;gap:16px}
.blog-feat__text h2{font-family:var(--serif);font-weight:600;font-size:40px;line-height:1.2}
.blog-feat__text .btn{align-self:flex-start;margin-top:6px}

.meta{display:flex;align-items:center;gap:10px;font-size:13px;color:var(--muted)}
.meta strong{color:var(--ink);font-weight:600}

.blog-filters{display:flex;gap:10px;flex-wrap:wrap;margin:-20px 0 40px}
#all-posts{scroll-margin-top:84px}
.blog-filter{padding:10px 18px;border-radius:999px;background:var(--cream);font-size:13px;font-weight:600;transition:background .2s ease,color .2s ease}
.blog-filter:hover{background:var(--sand)}
.blog-filter.is-active{background:var(--ink);color:var(--cream)}

.blog-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px}
.post-card{display:flex;flex-direction:column;gap:14px}
.post-card .cover{height:240px}
.post-card h3{font-family:var(--serif);font-weight:600;font-size:22px;line-height:1.35}
.post-card p{font-size:14px;line-height:1.6;color:var(--muted)}
.blog-empty{padding:40px;border-radius:24px;background:var(--cream);text-align:center;color:var(--muted)}

.blog-news{background:var(--ink);color:var(--cream);padding:100px 0}
.blog-news .eyebrow{color:var(--gold)}
.blog-news__row{display:flex;justify-content:space-between;align-items:center;gap:40px}
.blog-news h2{font-family:var(--serif);font-weight:600;font-size:40px;line-height:1.2;margin-top:12px}

@media (max-width: 1100px){
  .blog-feat__card{grid-template-columns:1fr 1fr}
}
@media (max-width: 900px){
  .blog-hero{padding:40px 0 48px}
  .blog-hero__rings{display:none}
  .blog-feat{padding-bottom:0}
  .blog-divider{margin-top:48px;gap:12px}
  .blog-divider span{padding:8px 14px;font-size:11px;letter-spacing:2px}
  #all-posts.section{padding-top:44px}
  .blog-feat__card{grid-template-columns:1fr;gap:18px}
  .blog-feat__card .cover{height:220px}
  .blog-feat__text h2{font-size:28px}
  .blog-filters{margin:-8px 0 28px}
  .blog-grid{grid-template-columns:1fr}
  .post-card .cover{height:200px}
  .post-card h3{font-size:20px}
  .blog-news{padding:64px 0}
  .blog-news__row{flex-direction:column;align-items:stretch;gap:20px}
  .blog-news h2{font-size:28px}
}
`;

/* Cover: uploaded image if the post has one, otherwise the soft colour card */
function coverProps(p) {
  if (!p.coverImage) return { className: "cover", style: { background: p.tone } };
  return { className: "cover has-img", style: { backgroundColor: p.tone, backgroundImage: `url("${p.coverImage}")` } };
}

function Meta({ post }) {
  return (
    <div className="meta">
      <strong>Mayank Agarwal</strong> · <span>{post.date}</span> · <span>{post.readTime}</span>
    </div>
  );
}

export default async function BlogPage({ searchParams }) {
  const sp = (await searchParams) || {};
  const posts = await getPosts();
  const tags = ["All", ...Array.from(new Set(posts.map((p) => p.tag).filter(Boolean)))];
  const active = tags.includes(sp.tag) ? sp.tag : "All";
  const featured = posts[0];
  const list = active === "All" ? posts : posts.filter((p) => p.tag === active);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />

      <section className="blog-hero">
        <div className="blog-hero__rings" aria-hidden="true">
          <span /><span /><span /><span /><b />
        </div>
        <div className="container">
          <div className="blog-hero__inner">
            <span className="eyebrow-pill" style={{ alignSelf: "flex-start" }}>Field notes</span>
            <h1 className="h1">Thinking out loud.</h1>
            <p className="lead" style={{ maxWidth: 660 }}>
              Notes on purpose-driven leadership, founder-led growth and building human systems that actually work.
            </p>
          </div>
        </div>
      </section>

      {featured ? (
        <section className="blog-feat">
          <div className="container">
            <Link href={`/blog/${featured.slug}`} className="blog-feat__card">
              <div {...coverProps(featured)}>
                <span className="pill">Featured · {featured.tag}</span>
              </div>
              <div className="blog-feat__text">
                <Meta post={featured} />
                <h2>{featured.title}</h2>
                <p className="lead">{featured.excerpt}</p>
                <span className="btn btn--dark">Read article</span>
              </div>
            </Link>
            <div className="blog-divider" aria-hidden="true">
              <span>More field notes</span>
            </div>
          </div>
        </section>
      ) : null}

      <section className="section section--white" id="all-posts">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">All posts</span>
            <h2 className="h2">Latest field notes.</h2>
          </div>

          <nav className="blog-filters" aria-label="Filter posts">
            {tags.map((t) => (
              <Link
                key={t}
                href={t === "All" ? "/blog#all-posts" : `/blog?tag=${encodeURIComponent(t)}#all-posts`}
                className={`blog-filter${active === t ? " is-active" : ""}`}
              >
                {t}
              </Link>
            ))}
          </nav>

          {list.length ? (
            <div className="blog-grid">
              {list.map((p) => (
                <Link href={`/blog/${p.slug}`} className="post-card" key={p.slug}>
                  <div {...coverProps(p)}>
                    <span className="pill">{p.tag}</span>
                  </div>
                  <Meta post={p} />
                  <h3>{p.title}</h3>
                  <p>{p.excerpt}</p>
                  <span className="arrow-link">Read more <span>→</span></span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="blog-empty">{posts.length ? "No posts in this category yet." : "No posts yet — check back soon."}</p>
          )}
        </div>
      </section>

      <section className="blog-news">
        <div className="container blog-news__row">
          <div>
            <span className="eyebrow">The collective letter</span>
            <h2>
              Small, real systems —<br />
              straight to your inbox.
            </h2>
          </div>
          <NewsletterForm />
        </div>
      </section>
    </>
  );
}
