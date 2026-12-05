# mayankagarwal.org — Frontend (Next.js)

Redesign of mayankagarwal.org, built from the Figma file "Mayank Agarwal — Website Redesign".

- Next.js 15 (App Router) + React 19, written in **JSX**
- No CSS framework. Each file keeps its **own custom CSS inside the same file** (a `<style>` tag)
- The shared **Navbar** and **Footer** live in `app/components/` and show on every page (added in `app/layout.jsx`)

## Run it

```bash
cd frontend
npm install
npm run dev
```

Then open http://localhost:3000

Production build:

```bash
npm run build
npm start
```

## Pages

| Route | File |
|---|---|
| `/` Home | `app/page.jsx` |
| `/blog` Field Notes | `app/blog/page.jsx` (filter with `?tag=Leadership`) |
| `/blog/[slug]` Blog post | `app/blog/[slug]/page.jsx` |
| `/contact` Contact | `app/contact/page.jsx` |
| `/ventures` Ventures | `app/ventures/page.jsx` |
| `/groups` Groups feed | `app/groups/page.jsx` |
| `/groups/mayankagarwal-org-group` Group | `app/groups/mayankagarwal-org-group/page.jsx` (tabs with `?tab=media`) |
| `/login` Log in / Sign up | `app/login/page.jsx` |

Shared:

- `app/layout.jsx`: fonts (Playfair Display + Inter), global design tokens/buttons, Navbar + Footer
- `app/components/Navbar.jsx`: desktop menu + mobile menu
- `app/components/Footer.jsx`
- `app/components/CtaBand.jsx`: the gold "Small, real systems beat loud, fake noise." block
- `app/data/posts.js`: blog posts (used by Home, Blog and Blog post)

## Links

Geek, Sustainify, Gurugram, India 2047, Project 100 and the Peace Orchard are separate websites, so they open in a new tab. They are not pages of this site.

## To finish before going live

- **Blog text:** the post bodies in `app/data/posts.js` are short summaries. Replace them with the full articles.
- **Images:** all image areas are colour placeholders. Add real photos (put them in `public/`).
- **Contact form:** opens the visitor's email app, pre-filled, addressed to mayank@geekcreativeagency.com. Connect an API/form service if you want it stored on a server.
- **Log in and Groups:** UI only. Connect an auth provider and the community data.
- **Privacy Policy / Terms:** the footer links are placeholders (`#`).
