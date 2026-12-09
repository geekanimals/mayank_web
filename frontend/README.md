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

## Backend (optional)

Blog posts, contact messages, newsletter sign-ups and site images come from the API in `../backend` (Express + MongoDB).

```bash
cp .env.example .env.local   # BACKEND_URL=http://localhost:5001
```

The browser only talks to this website: `/backend/*` and `/uploads/*` are proxied to `BACKEND_URL` (see `next.config.mjs`). Without `BACKEND_URL`, or if the backend is down, the site still works and uses the built-in posts in `app/data/posts.js`. The contact form then falls back to opening the visitor's email app.

## Admin panel

http://localhost:3000/admin. It is part of this frontend (`app/admin`), and only the API runs on the backend.

- Login with `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `backend/.env`
- `middleware.js` sends anyone without a session to `/admin/login`; the backend also checks the session on every admin API call
- Session: httpOnly + SameSite=Strict cookie (12 hours), not readable by JavaScript
- Every change request carries a CSRF header and is Origin-checked by the backend
- Admin pages are `noindex` and never cached

Sections: Dashboard, Blog posts, Contact messages, Subscribers, Media library, Site images, Settings.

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
| `/admin/*` Admin panel | `app/admin/` |

Shared:

- Website pages live in the `app/(site)/` group (the folder name doesn't appear in the URL). The paths in the table above are inside it.
- `app/layout.jsx`: fonts (Playfair Display + Inter) and global design tokens/buttons
- `app/(site)/layout.jsx`: adds the Navbar + Footer to every website page (not to admin)
- `app/components/Navbar.jsx`: desktop menu + mobile menu
- `app/components/Footer.jsx`
- `app/components/CtaBand.jsx`: the gold "Small, real systems beat loud, fake noise." block
- `app/data/posts.js`: blog posts (used by Home, Blog and Blog post)

## Links

Geek, Sustainify, Gurugram, India 2047, Project 100 and the Peace Orchard are separate websites, so they open in a new tab. They are not pages of this site.

## To finish before going live

- **Blog text:** write or replace the full articles in the admin panel (Blog posts).
- **Images:** upload them in the admin panel (Media library / Site images / post cover).
- **Contact form:** sends to the backend (saved in admin + emailed via SMTP). Without a backend it opens the visitor's email app.
- **Member Log in and Groups:** UI only. Connect an auth provider and the community data. (The admin login is separate and works.)
- **Privacy Policy / Terms:** the footer links are placeholders (`#`).
