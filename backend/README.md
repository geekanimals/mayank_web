# mayankagarwal.org — Backend (API)

Express + MongoDB **API only**. The admin panel is part of the frontend (`frontend/app/admin`, http://localhost:3000/admin). The frontend proxies `/backend/*` → this server's `/api/*`, so the browser never talks to this server directly for admin work.

## What it does

- Blog posts, contact messages, newsletter subscribers, media uploads and site images (stored in MongoDB, images in `uploads/`)
- **Email:** every new contact message is emailed through your SMTP server
- Admin login comes **only from `.env`** (`ADMIN_EMAIL`, `ADMIN_PASSWORD`). There is no admin user in the database. Changing either value logs everyone out.

## Setup (local)

1. MongoDB running locally (default `mongodb://127.0.0.1:27017`)
2. Install and configure:

```bash
cd backend
npm install
cp .env.example .env      # fill in the values
npm run seed              # one time: copies the 3 existing blog posts into MongoDB
npm run dev               # http://localhost:5001/api
```

3. In `frontend/.env.local`: `BACKEND_URL=http://localhost:5001`, then run the frontend and open http://localhost:3000/admin

## .env

| Key | What |
|---|---|
| `PORT` | API port (default 5001) |
| `FRONTEND_ORIGIN` | Website URL(s), comma separated. Only these origins may change data. |
| `PUBLIC_URL` | This API's public URL (used for image links) |
| `MONGODB_URI` | MongoDB connection string |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin login (password: 12+ characters; required in production) |
| `JWT_SECRET` | Random string, 32+ characters |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS` | SMTP server |
| `MAIL_FROM` | Sender, e.g. `"mayankagarwal.org <you@domain.com>"` |
| `CONTACT_TO` | Who receives new contact messages (comma separated) |

If SMTP is not filled in, messages are still saved. Only the email is skipped.

## Security

- **Session:** httpOnly cookie (not readable by JavaScript), `SameSite=Strict`, `Secure` in production, 12 hours. It is tied to the current admin email + password.
- **CSRF:** every admin request that changes data must carry the `x-admin-request` header and come from an allowed `FRONTEND_ORIGIN`.
- **Login:** constant-time check, 10 tries per IP per 15 minutes plus a global lock after 30 failed tries, slowed failed responses.
- **Contact form:** 5 messages per IP per 10 minutes, honeypot field, input length limits.
- **Uploads:** images only (JPG/PNG/WEBP/GIF/AVIF, no SVG), 8 MB, random file names. Images still in use can't be deleted.
- **Headers:** `Content-Security-Policy: default-src 'none'`, `nosniff`, `X-Frame-Options: DENY`, no-store on admin responses, HSTS in production.
- **Startup checks:** won't start without the admin login and a strong `JWT_SECRET`. In production a weak admin password is refused.

## API

Public:

- `GET  /api/posts`, `GET /api/posts/:slug`
- `GET  /api/site`: site image slots
- `POST /api/contact`: `firstName, lastName, email*, phone, reason, message*`
- `POST /api/subscribe`: `email*`

Admin (`/api/admin/*`, login required): `login`, `logout`, `me`, `dashboard`, `test-email`, `posts`, `contacts`, `subscribers`, `media`, `settings`.

## Folder

```
backend/
  src/server.js          Express app (API only)
  src/config.js          .env settings + startup checks
  src/middleware/        auth (session, CSRF), rate limit
  src/models/            Post, Contact, Subscriber, Media, Settings
  src/routes/public.js   Website API
  src/routes/admin/      Admin API
  src/lib/mailer.js      SMTP emails
  src/scripts/seed.js    Import the existing posts
  uploads/               Uploaded images (not in git)
```
