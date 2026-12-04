export interface Env {
  DB: D1Database;
  MEDIA: R2Bucket;
  APP_ORIGIN?: string;
  JWT_SECRET: string;
  UPLOAD_SECRET: string;
  ADMIN_EMAIL: string;
  ADMIN_PASSWORD_HASH: string;
  UPLOAD_TTL_SECONDS?: string;
  MAX_UPLOAD_BYTES?: string;
}

type Video = {
  id: string; title: string; slug: string; description: string; status: 'draft' | 'published';
  videoKey: string; thumbnailKey: string | null; tags: string[]; sortOrder: number;
  durationSeconds: number | null; width: number | null; height: number | null;
  publishedAt: string | null; createdAt: string; updatedAt: string;
};

const json = (data: unknown, status = 200, extra: HeadersInit = {}) =>
  new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', ...extra } });
const now = () => new Date().toISOString();
const id = () => crypto.randomUUID();
const b64 = (bytes: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(bytes as ArrayBuffer))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (value: string) => Uint8Array.from(atob(value.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((value.length + 3) % 4)), c => c.charCodeAt(0));

async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);
  return { key, signature: b64(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(value))) };
}
async function signJwt(payload: Record<string, unknown>, secret: string) {
  const header = b64(new TextEncoder().encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const body = b64(new TextEncoder().encode(JSON.stringify(payload)));
  return `${header}.${body}.${(await hmac(secret, `${header}.${body}`)).signature}`;
}
async function verifyJwt(token: string, secret: string) {
  try {
    const [header, body, signature] = token.split('.');
    if (!header || !body || !signature) return null;
    const { key } = await hmac(secret, `${header}.${body}`);
    if (!await crypto.subtle.verify('HMAC', key, unb64(signature), new TextEncoder().encode(`${header}.${body}`))) return null;
    const payload = JSON.parse(new TextDecoder().decode(unb64(body)));
    return payload.exp > Math.floor(Date.now() / 1000) ? payload : null;
  } catch { return null; }
}
async function verifyPassword(password: string, stored: string) {
  const [scheme, iterationsText, salt, expected] = stored.split('$');
  if (scheme !== 'pbkdf2_sha256' || !iterationsText || !salt || !expected) return false;
  const iterations = Number(iterationsText);
  if (!Number.isSafeInteger(iterations) || iterations < 100000 || iterations > 1000000) return false;
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const actual = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: unb64(salt), iterations, hash: 'SHA-256' }, key, 256));
  const expectedBytes = unb64(expected);
  return actual.length === expectedBytes.length && actual.every((byte, i) => byte === expectedBytes[i]);
}
function cors(env: Env) { return { 'access-control-allow-origin': env.APP_ORIGIN || '*', 'access-control-allow-headers': 'content-type, authorization, x-upload-token', 'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS', 'access-control-expose-headers': 'content-length' }; }
function rowToVideo(row: any): Video { return { id: row.id, title: row.title, slug: row.slug, description: row.description, status: row.status, videoKey: row.video_key, thumbnailKey: row.thumbnail_key, tags: JSON.parse(row.tags_json || '[]'), sortOrder: row.sort_order, durationSeconds: row.duration_seconds, width: row.width, height: row.height, publishedAt: row.published_at, createdAt: row.created_at, updatedAt: row.updated_at }; }
function publicVideo(video: Video, env: Env) { return { ...video, videoUrl: `/media/${encodeURIComponent(video.videoKey)}`, thumbnailUrl: video.thumbnailKey ? `/media/${encodeURIComponent(video.thumbnailKey)}` : null }; }
async function requireAdmin(request: Request, env: Env) { const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, ''); return token && await verifyJwt(token, env.JWT_SECRET) ? true : false; }
function bodyOrError(request: Request) { return request.json().catch(() => null) as Promise<any>; }
function validateVideo(input: any) { if (!input || typeof input.title !== 'string' || !input.title.trim() || typeof input.videoKey !== 'string' || !input.videoKey.trim()) return 'title and videoKey are required'; if (input.tags !== undefined && (!Array.isArray(input.tags) || input.tags.some((tag: unknown) => typeof tag !== 'string'))) return 'tags must be an array of strings'; return null; }

async function listVideos(request: Request, env: Env, admin = false) {
  const url = new URL(request.url); const q = url.searchParams.get('q')?.trim() || ''; const tag = url.searchParams.get('tag')?.trim().toLowerCase() || ''; const page = Math.max(1, Number(url.searchParams.get('page') || 1)); const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit') || 20))); const offset = (page - 1) * limit;
  const status = admin ? (url.searchParams.get('status') || '') : 'published';
  const conditions = ['1=1']; const params: any[] = [];
  if (status) { conditions.push('status = ?'); params.push(status); }
  if (q) { conditions.push('(lower(title) LIKE ? OR lower(description) LIKE ? OR lower(tags_json) LIKE ?)'); const like = `%${q.toLowerCase()}%`; params.push(like, like, like); }
  if (tag) { conditions.push('lower(tags_json) LIKE ?'); params.push(`%"${tag.replace(/"/g, '')}"%`); }
  const where = conditions.join(' AND '); const count = await env.DB.prepare(`SELECT COUNT(*) AS total FROM videos WHERE ${where}`).bind(...params).first<{ total: number }>();
  const rows = await env.DB.prepare(`SELECT * FROM videos WHERE ${where} ORDER BY sort_order ASC, created_at DESC LIMIT ? OFFSET ?`).bind(...params, limit, offset).all();
  const videos = (rows.results || []).map(rowToVideo).map(v => admin ? v : publicVideo(v, env));
  return json({ data: videos, pagination: { page, limit, total: count?.total || 0, pages: Math.ceil((count?.total || 0) / limit) } });
}

async function handle(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url); const path = url.pathname.replace(/\/$/, ''); const method = request.method;
  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });
  if (path === '/health') return json({ ok: true, service: 'alter-studio-api' });
  if (path === '/api/auth/login' && method === 'POST') { const input = await bodyOrError(request); if (!input?.email || !input?.password || input.email.toLowerCase() !== env.ADMIN_EMAIL.toLowerCase() || !await verifyPassword(input.password, env.ADMIN_PASSWORD_HASH)) return json({ error: 'Invalid credentials' }, 401); const token = await signJwt({ sub: env.ADMIN_EMAIL, role: 'admin', exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8 }, env.JWT_SECRET); return json({ token, expiresIn: 28800 }); }
  if (path === '/api/videos' && method === 'GET') return listVideos(request, env);
  if (path.startsWith('/media/') && method === 'GET') { const key = decodeURIComponent(path.slice('/media/'.length)); const object = await env.MEDIA.get(key); if (!object) return new Response('Not found', { status: 404 }); return new Response(object.body, { headers: { 'content-type': object.httpMetadata?.contentType || 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable', etag: object.httpEtag } }); }
  if (!path.startsWith('/api/admin/')) return json({ error: 'Not found' }, 404);
  if (!await requireAdmin(request, env)) return json({ error: 'Authentication required' }, 401);
  if (path === '/api/admin/videos' && method === 'GET') return listVideos(request, env, true);
  if (path === '/api/admin/uploads' && method === 'POST') { const input = await bodyOrError(request); const filename = typeof input?.filename === 'string' ? input.filename : 'upload'; const contentType = typeof input?.contentType === 'string' ? input.contentType : 'application/octet-stream'; const max = Number(env.MAX_UPLOAD_BYTES || 524288000); const expires = Math.floor(Date.now() / 1000) + Number(env.UPLOAD_TTL_SECONDS || 600); const uploadId = id(); const key = `media/${new Date().toISOString().slice(0, 10)}/${uploadId}-${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`; const payload = b64(new TextEncoder().encode(JSON.stringify({ uploadId, key, contentType, max, expires }))); const signature = (await hmac(env.UPLOAD_SECRET, payload)).signature; return json({ uploadId, key, uploadUrl: `/api/admin/uploads/${uploadId}`, headers: { 'content-type': contentType, 'x-upload-token': `${payload}.${signature}` }, expiresAt: new Date(expires * 1000).toISOString(), maxBytes: max }); }
  if (path.startsWith('/api/admin/uploads/') && method === 'PUT') { const uploadId = path.split('/').pop()!; const token = request.headers.get('x-upload-token') || ''; const [payload, signature] = token.split('.'); if (!payload || !signature) return json({ error: 'Invalid upload token' }, 401); const { key } = await hmac(env.UPLOAD_SECRET, payload); if (!await crypto.subtle.verify('HMAC', key, unb64(signature), new TextEncoder().encode(payload))) return json({ error: 'Invalid upload token' }, 401); let claims: any; try { claims = JSON.parse(new TextDecoder().decode(unb64(payload))); } catch { return json({ error: 'Invalid upload token' }, 401); } const contentLength = request.headers.get('content-length'); if (claims.uploadId !== uploadId || claims.expires < Math.floor(Date.now() / 1000) || !contentLength || Number(contentLength) > claims.max) return json({ error: 'Upload expired or too large' }, 413); await env.MEDIA.put(claims.key, request.body, { httpMetadata: { contentType: claims.contentType } }); return json({ key: claims.key }); }
  if (path === '/api/admin/videos' && method === 'POST') { const input = await bodyOrError(request); const error = validateVideo(input); if (error) return json({ error }, 400); const timestamp = now(); const video = { id: id(), title: input.title.trim(), slug: String(input.slug || input.title).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), description: String(input.description || ''), status: input.status === 'published' ? 'published' : 'draft', videoKey: input.videoKey, thumbnailKey: input.thumbnailKey || null, tags: [...new Set((input.tags || []).map((x: string) => x.trim().toLowerCase()).filter(Boolean))], sortOrder: Number(input.sortOrder || 0), durationSeconds: input.durationSeconds ?? null, width: input.width ?? null, height: input.height ?? null }; if (!video.slug) return json({ error: 'slug is required' }, 400); await env.DB.prepare('INSERT INTO videos (id,title,slug,description,status,video_key,thumbnail_key,tags_json,sort_order,duration_seconds,width,height,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(video.id, video.title, video.slug, video.description, video.status, video.videoKey, video.thumbnailKey, JSON.stringify(video.tags), video.sortOrder, video.durationSeconds, video.width, video.height, video.status === 'published' ? timestamp : null, timestamp, timestamp).run(); return json({ data: video }, 201); }
  const match = path.match(/^\/api\/admin\/videos\/([^/]+)$/); if (match) { const videoId = match[1]; const existing = await env.DB.prepare('SELECT * FROM videos WHERE id = ?').bind(videoId).first(); if (!existing) return json({ error: 'Video not found' }, 404); if (method === 'DELETE') { const video = rowToVideo(existing); await env.DB.prepare('DELETE FROM videos WHERE id = ?').bind(videoId).run(); await Promise.all([env.MEDIA.delete(video.videoKey), video.thumbnailKey ? env.MEDIA.delete(video.thumbnailKey) : Promise.resolve()]); return json({ ok: true }); } const input = await bodyOrError(request); if (method !== 'PATCH' && method !== 'PUT') return json({ error: 'Method not allowed' }, 405); const error = validateVideo({ ...rowToVideo(existing), ...input, videoKey: input.videoKey ?? existing.video_key }); if (error) return json({ error }, 400); const current = rowToVideo(existing); const next: any = { ...current, ...input, tags: input.tags ?? current.tags, status: input.status === 'published' ? 'published' : input.status === 'draft' ? 'draft' : current.status, videoKey: input.videoKey ?? current.videoKey, thumbnailKey: input.thumbnailKey ?? current.thumbnailKey, updatedAt: now() }; next.publishedAt = next.status === 'published' ? (current.publishedAt || next.updatedAt) : null; await env.DB.prepare('UPDATE videos SET title=?,slug=?,description=?,status=?,video_key=?,thumbnail_key=?,tags_json=?,sort_order=?,duration_seconds=?,width=?,height=?,published_at=?,updated_at=? WHERE id=?').bind(next.title, next.slug, next.description, next.status, next.videoKey, next.thumbnailKey, JSON.stringify(next.tags), Number(next.sortOrder || 0), next.durationSeconds ?? null, next.width ?? null, next.height ?? null, next.publishedAt, next.updatedAt, videoId).run(); return json({ data: next }); }
  if (path === '/api/admin/videos/reorder' && method === 'POST') { const input = await bodyOrError(request); if (!Array.isArray(input?.items)) return json({ error: 'items must be an array' }, 400); const batch = env.DB.batch(input.items.map((item: any, index: number) => env.DB.prepare('UPDATE videos SET sort_order=?,updated_at=? WHERE id=?').bind(Number(item.id ? item.order ?? index : index), now(), item.id))); await batch; return json({ ok: true }); }
  return json({ error: 'Not found' }, 404);
}

export default { async fetch(request: Request, env: Env): Promise<Response> { try { const response = await handle(request, env); Object.entries(cors(env)).forEach(([key, value]) => response.headers.set(key, value)); return response; } catch (error) { console.error(error); return json({ error: 'Internal server error' }, 500, cors(env)); } } };
