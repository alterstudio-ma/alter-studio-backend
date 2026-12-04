# ALTER STUDIO backend

Cloudflare Workers API for the portfolio: D1 stores video metadata, tags, publication state, and ordering; R2 stores video and thumbnail objects. The repository is deployable to a free `workers.dev` URL and does not require a custom domain.

## API

- `POST /api/auth/login` — admin login; returns an 8-hour bearer token.
- `GET /api/videos?q=&tag=&page=&limit=` — public published feed.
- `GET /media/:key` — streams a public media object from R2.
- `GET /api/admin/videos` — authenticated CRUD listing, with `status=`.
- `POST /api/admin/uploads` — authenticated, short-lived upload intent.
- `PUT /api/admin/uploads/:uploadId` — authenticated browser upload using `x-upload-token`.
- `POST /api/admin/videos` — create metadata record.
- `PATCH /api/admin/videos/:id` / `DELETE /api/admin/videos/:id` — update/delete.
- `POST /api/admin/videos/reorder` — accepts `{ "items": [{ "id": "...", "order": 0 }] }`.

The upload intent is a short-lived signed URL contract. The browser streams the file to the Worker, and the Worker streams it directly into R2 without buffering it in D1 or application memory. This keeps the project Worker-only and free-tier friendly; it is also the place to swap in an R2 S3 presigned URL later if a separate signer is added.

## Local setup

1. Install Node.js 20+ and run `npm install`.
2. Copy the required secrets into `.dev.vars` (never commit it):

```text
JWT_SECRET=generate-a-long-random-value
UPLOAD_SECRET=generate-another-long-random-value
ADMIN_EMAIL=you@example.com
ADMIN_PASSWORD_HASH=pbkdf2_sha256$...
```

Generate the password hash with `npm run hash-password -- "your-password"`.
3. Create `wrangler.toml` resources with `npx wrangler d1 create alter-studio` and `npx wrangler r2 bucket create alter-studio-media`, then replace the D1 ID in `wrangler.toml`.
4. Apply the schema locally with `npm run db:local`, then start with `npm run dev`.

## Free-tier deployment

Run `npx wrangler login`, then `npm run db:remote` and `npm run deploy`. Set production secrets with `npx wrangler secret put JWT_SECRET` (repeat for `UPLOAD_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD_HASH`). Wrangler prints the resulting `https://alter-studio-api.<account>.workers.dev` URL. No custom domain or external resource is created by this project itself.

## Security notes

Keep `APP_ORIGIN` set to the exact portfolio origin in production. Use long random secrets, rotate them if exposed, and keep media keys opaque. The public API only returns published videos; all admin endpoints require a signed bearer token. Upload tokens expire quickly and bind the upload ID, object key, content type, and byte limit.
