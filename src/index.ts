import { ADMIN_HTML } from './admin';
import { SITE_HTML } from './site';

export interface Env {
  DB: D1Database;
  APP_ORIGIN?: string;
  JWT_SECRET: string;
  ADMIN_EMAIL: string;
  ADMIN_PASSWORD_HASH?: string;
  ADMIN_PASSWORD?: string;
}

type Video = {
  id: string; title: string; slug: string; description: string; status: 'draft' | 'published';
  videoUrl: string; thumbnailUrl: string | null; tags: string[]; sortOrder: number;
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
function safeEqual(left: string, right: string) { const a = new TextEncoder().encode(left); const b = new TextEncoder().encode(right); let result = a.length ^ b.length; for (let i = 0; i < Math.max(a.length, b.length); i++) result |= (a[i % (a.length || 1)] || 0) ^ (b[i % (b.length || 1)] || 0); return result === 0; }
function cors(env: Env) { return { 'access-control-allow-origin': env.APP_ORIGIN || '*', 'access-control-allow-headers': 'content-type, authorization', 'access-control-allow-methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS' }; }
function rowToVideo(row: any): Video { return { id: row.id, title: row.title, slug: row.slug, description: row.description, status: row.status, videoUrl: row.video_url, thumbnailUrl: row.thumbnail_url, tags: JSON.parse(row.tags_json || '[]'), sortOrder: row.sort_order, durationSeconds: row.duration_seconds, width: row.width, height: row.height, publishedAt: row.published_at, createdAt: row.created_at, updatedAt: row.updated_at }; }
function publicVideo(video: Video) { return video; }
async function requireAdmin(request: Request, env: Env) { const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, ''); return token && await verifyJwt(token, env.JWT_SECRET) ? true : false; }
function bodyOrError(request: Request) { return request.json().catch(() => null) as Promise<any>; }
function validateVideo(input: any) { let videoUrl: URL; try { videoUrl = new URL(input?.videoUrl); } catch { return 'a valid videoUrl is required'; } if (!['http:', 'https:'].includes(videoUrl.protocol) || !input?.title?.trim()) return 'title and an http(s) videoUrl are required'; if (input.thumbnailUrl) { try { const thumbnailUrl = new URL(input.thumbnailUrl); if (!['http:', 'https:'].includes(thumbnailUrl.protocol)) return 'thumbnailUrl must use http or https'; } catch { return 'thumbnailUrl must be a valid URL'; } } if (input.tags !== undefined && (!Array.isArray(input.tags) || input.tags.some((tag: unknown) => typeof tag !== 'string'))) return 'tags must be an array of strings'; return null; }

async function listVideos(request: Request, env: Env, admin = false) {
  const url = new URL(request.url); const q = url.searchParams.get('q')?.trim() || ''; const tag = url.searchParams.get('tag')?.trim().toLowerCase() || ''; const page = Math.max(1, Number(url.searchParams.get('page') || 1)); const limit = Math.min(50, Math.max(1, Number(url.searchParams.get('limit') || 20))); const offset = (page - 1) * limit;
  const status = admin ? (url.searchParams.get('status') || '') : 'published';
  const conditions = ['1=1']; const params: any[] = [];
  if (status) { conditions.push('status = ?'); params.push(status); }
  if (q) { conditions.push('(lower(title) LIKE ? OR lower(description) LIKE ? OR lower(tags_json) LIKE ?)'); const like = `%${q.toLowerCase()}%`; params.push(like, like, like); }
  if (tag) { conditions.push('lower(tags_json) LIKE ?'); params.push(`%"${tag.replace(/"/g, '')}"%`); }
  const where = conditions.join(' AND '); const count = await env.DB.prepare(`SELECT COUNT(*) AS total FROM videos WHERE ${where}`).bind(...params).first<{ total: number }>();
  const rows = await env.DB.prepare(`SELECT * FROM videos WHERE ${where} ORDER BY sort_order ASC, created_at DESC LIMIT ? OFFSET ?`).bind(...params, limit, offset).all();
  const videos = (rows.results || []).map(rowToVideo).map(v => admin ? v : publicVideo(v));
  return json({ data: videos, pagination: { page, limit, total: count?.total || 0, pages: Math.ceil((count?.total || 0) / limit) } });
}

async function handle(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url); const path = url.pathname.replace(/\/$/, ''); const method = request.method;
  if (method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(env) });
  if (path === '/health') return json({ ok: true, service: 'alter-studio-api' });
  if (path === '' && method === 'GET') return new Response(SITE_HTML, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  if (path === '/admin' && method === 'GET') return new Response(ADMIN_HTML, { headers: { 'content-type': 'text/html; charset=utf-8' } });
  if (path === '/api/stats' || /^\/api\/videos\/[^/]+\/(view|like|unlike)$/.test(path)) {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS video_stats (video_id TEXT PRIMARY KEY, views INTEGER NOT NULL DEFAULT 0, likes INTEGER NOT NULL DEFAULT 0)').run();
    if (path === '/api/stats' && method === 'GET') return json({ data: (await env.DB.prepare('SELECT video_id, views, likes FROM video_stats').all()).results });
    if (method === 'POST') {
      const [, , , id, action] = path.split('/');
      await env.DB.prepare("INSERT OR IGNORE INTO video_stats (video_id) SELECT id FROM videos WHERE id = ? AND status = 'published'").bind(id).run();
      const change = action === 'view' ? 'views = views + 1' : action === 'like' ? 'likes = likes + 1' : 'likes = MAX(likes - 1, 0)';
      await env.DB.prepare('UPDATE video_stats SET ' + change + ' WHERE video_id = ?').bind(id).run();
      return json({ ok: true });
    }
  }
  if (path === '/api/auth/login' && method === 'POST') {
    const ip = request.headers.get('cf-connecting-ip') || 'local', since = Date.now() - 15 * 60 * 1000;
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS login_attempts (ip TEXT, at INTEGER)').run();
    await env.DB.prepare('DELETE FROM login_attempts WHERE at < ?').bind(since).run();
    const tries = await env.DB.prepare('SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ?').bind(ip).first<{ n: number }>();
    if ((tries?.n || 0) >= 5) return json({ error: 'Too many attempts. Try again in 15 minutes.' }, 429);
    const input = await bodyOrError(request); const passwordValid = env.ADMIN_PASSWORD ? safeEqual(String(input?.password || ''), env.ADMIN_PASSWORD) : env.ADMIN_PASSWORD_HASH ? await verifyPassword(String(input?.password || ''), env.ADMIN_PASSWORD_HASH) : false; if (!input?.email || !input?.password || !env.ADMIN_EMAIL || !env.JWT_SECRET || !safeEqual(String(input.email).toLowerCase(), env.ADMIN_EMAIL.toLowerCase()) || !passwordValid) { await env.DB.prepare('INSERT INTO login_attempts (ip, at) VALUES (?, ?)').bind(ip, Date.now()).run(); return json({ error: 'Invalid credentials' }, 401); } const token = await signJwt({ sub: env.ADMIN_EMAIL, role: 'admin', exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8 }, env.JWT_SECRET); return json({ token, expiresIn: 28800 }); }
  if (path === '/api/videos' && method === 'GET') return listVideos(request, env);
  if (!path.startsWith('/api/admin/')) return json({ error: 'Not found' }, 404);
  if (!await requireAdmin(request, env)) return json({ error: 'Authentication required' }, 401);
  if (path === '/api/admin/tags') {
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS tag_options (name TEXT PRIMARY KEY)').run();
    if (method === 'GET') { const rows = await env.DB.prepare('SELECT name FROM tag_options ORDER BY name').all<{ name: string }>(); return json({ data: rows.results.map(r => r.name) }); }
    const input = await request.json().catch(() => ({})) as { name?: unknown };
    const name = typeof input.name === 'string' ? input.name.trim().toLowerCase().slice(0, 40) : '';
    if (!name) return json({ error: 'Tag name is required' }, 400);
    if (method === 'POST') { await env.DB.prepare('INSERT OR IGNORE INTO tag_options (name) VALUES (?)').bind(name).run(); return json({ ok: true }); }
    if (method === 'DELETE') { await env.DB.prepare('DELETE FROM tag_options WHERE name = ?').bind(name).run(); return json({ ok: true }); }
  }
  if (path === '/api/admin/upload-signature' && method === 'POST') {
    const e = env as any;
    if (!e.CLOUDINARY_CLOUD_NAME || !e.CLOUDINARY_API_KEY || !e.CLOUDINARY_API_SECRET) return json({ error: 'Cloudinary secrets are missing' }, 500);
    const timestamp = Math.floor(Date.now() / 1000);
    const hash = await crypto.subtle.digest('SHA-1', new TextEncoder().encode('timestamp=' + timestamp + e.CLOUDINARY_API_SECRET.trim()));
    const signature = [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
    return json({ cloud: e.CLOUDINARY_CLOUD_NAME.trim(), apiKey: e.CLOUDINARY_API_KEY.trim(), timestamp, signature });
  }
  if (path === '/api/admin/videos' && method === 'GET') return listVideos(request, env, true);
  if (path === '/api/admin/videos' && method === 'POST') { const input = await bodyOrError(request); const error = validateVideo(input); if (error) return json({ error }, 400); const timestamp = now(); const video = { id: id(), title: input.title.trim(), slug: String(input.slug || input.title).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), description: String(input.description || ''), status: input.status === 'published' ? 'published' : 'draft', videoUrl: input.videoUrl, thumbnailUrl: input.thumbnailUrl || null, tags: [...new Set((input.tags || []).map((x: string) => x.trim().toLowerCase()).filter(Boolean))], sortOrder: Number(input.sortOrder || 0), durationSeconds: input.durationSeconds ?? null, width: input.width ?? null, height: input.height ?? null }; if (!video.slug) return json({ error: 'slug is required' }, 400); await env.DB.prepare('INSERT INTO videos (id,title,slug,description,status,video_url,thumbnail_url,tags_json,sort_order,duration_seconds,width,height,published_at,created_at,updated_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(video.id, video.title, video.slug, video.description, video.status, video.videoUrl, video.thumbnailUrl, JSON.stringify(video.tags), video.sortOrder, video.durationSeconds, video.width, video.height, video.status === 'published' ? timestamp : null, timestamp, timestamp).run(); return json({ data: video }, 201); }
  const match = path.match(/^\/api\/admin\/videos\/([^/]+)$/); if (match && match[1] !== 'reorder') { const videoId = match[1]; const existing = await env.DB.prepare('SELECT * FROM videos WHERE id = ?').bind(videoId).first(); if (!existing) return json({ error: 'Video not found' }, 404); if (method === 'DELETE') { await env.DB.prepare('DELETE FROM videos WHERE id = ?').bind(videoId).run(); return json({ ok: true }); } const input = await bodyOrError(request); if (method !== 'PATCH' && method !== 'PUT') return json({ error: 'Method not allowed' }, 405); const current = rowToVideo(existing); const next: any = { ...current, ...input, videoUrl: input.videoUrl ?? current.videoUrl, thumbnailUrl: input.thumbnailUrl ?? current.thumbnailUrl, tags: input.tags ?? current.tags, status: input.status === 'published' ? 'published' : input.status === 'draft' ? 'draft' : current.status, updatedAt: now() }; const error = validateVideo(next); if (error) return json({ error }, 400); next.publishedAt = next.status === 'published' ? (current.publishedAt || next.updatedAt) : null; await env.DB.prepare('UPDATE videos SET title=?,slug=?,description=?,status=?,video_url=?,thumbnail_url=?,tags_json=?,sort_order=?,duration_seconds=?,width=?,height=?,published_at=?,updated_at=? WHERE id=?').bind(next.title, next.slug, next.description, next.status, next.videoUrl, next.thumbnailUrl, JSON.stringify(next.tags), Number(next.sortOrder || 0), next.durationSeconds ?? null, next.width ?? null, next.height ?? null, next.publishedAt, next.updatedAt, videoId).run(); return json({ data: next }); }
  if (path === '/api/admin/videos/reorder' && method === 'POST') { const input = await bodyOrError(request); if (!Array.isArray(input?.items)) return json({ error: 'items must be an array' }, 400); const batch = env.DB.batch(input.items.map((item: any, index: number) => env.DB.prepare('UPDATE videos SET sort_order=?,updated_at=? WHERE id=?').bind(Number(item.id ? item.order ?? index : index), now(), item.id))); await batch; return json({ ok: true }); }
  return json({ error: 'Not found' }, 404);
}

export default { async fetch(request: Request, env: Env): Promise<Response> { try { const response = await handle(request, env); Object.entries(cors(env)).forEach(([key, value]) => response.headers.set(key, value)); return response; } catch (error) { console.error(error); return json({ error: 'Internal server error' }, 500, cors(env)); } } };
