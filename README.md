# ALTER STUDIO backend

Cloudflare Workers API for the portfolio: D1 stores video metadata, external video/thumbnail URLs, tags, publication state, and ordering. Videos can be hosted on YouTube, Vimeo, or another media host, so this project does not require R2, a payment method, or storage billing. The repository is deployable to a free `workers.dev` URL and does not require a custom domain.

## API

- `POST /api/auth/login` — admin login; returns an 8-hour bearer token.
- `GET /admin` — private admin dashboard for managing video records.
- `GET /` — public ALTER STUDIO portfolio interface.
- `GET /api/videos?q=&tag=&page=&limit=` — public published feed.
- `GET /api/admin/videos` — authenticated CRUD listing, with `status=`.
- `POST /api/admin/videos` — create metadata record.
- `PATCH /api/admin/videos/:id` / `DELETE /api/admin/videos/:id` — update/delete.
- `POST /api/admin/videos/reorder` — accepts `{ "items": [{ "id": "...", "order": 0 }] }`.

Create videos with an external `videoUrl` and optional `thumbnailUrl`, for example an unlisted YouTube/Vimeo URL or a URL from another host. The API returns those URLs unchanged in the public feed.

## Local setup

1. Install Node.js 20+ and run `npm install`.
2. Copy the required secrets into `.dev.vars` (never commit it):

```text
JWT_SECRET=generate-a-long-random-value
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD_HASH=pbkdf2_sha256$...
# Or use ADMIN_PASSWORD as a Cloudflare secret for simpler manual setup.
```

Generate the password hash with `npm run hash-password -- "your-password"`.
3. Create `wrangler.toml` resources with `npx wrangler d1 create alter-studio` and `npx wrangler r2 bucket create alter-studio-media`, then replace the D1 ID in `wrangler.toml`.
4. Apply the schema locally with `npm run db:local`, then start with `npm run dev`.

## Free-tier deployment

Run `npx wrangler login`, then `npm run db:remote` and `npm run deploy`. Set production secrets with `npx wrangler secret put JWT_SECRET` (repeat for `ADMIN_EMAIL` and either `ADMIN_PASSWORD_HASH` or `ADMIN_PASSWORD`). Wrangler prints the resulting `https://alter-studio-api.<account>.workers.dev` URL. No R2 subscription, custom domain, or storage resource is required.

## Security notes

Keep `APP_ORIGIN` set to the exact portfolio origin in production. Use long random secrets and rotate them if exposed. The public API only returns published videos; all admin endpoints require a signed bearer token. Validate external media URLs and use a host you trust.
