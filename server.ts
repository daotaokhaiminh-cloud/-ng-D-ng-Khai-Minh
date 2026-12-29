import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import type {NextFunction, Request, Response} from 'express';
import fs from 'fs';
import path from 'path';
import {buildProtectedShellHtml, hardenToolHtml} from './scripts/build-protected.ts';

dotenv.config();

const ROOT_DIR = import.meta.dirname;
const PRIVATE_DIR = path.join(ROOT_DIR, 'private');
const TOOLS_DIR = path.join(PRIVATE_DIR, 'tools');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

const DEFAULT_UPSTREAM_URL =
  'https://script.google.com/macros/s/AKfycbylNgdqZlYONvRV1aAE0-po5NyRp2dcC1ichpclqjrVuNfv9rS0YKxHGEnKO7VQA4jwIg/exec';

function resolveUpstreamUrl(): string {
  const raw = (process.env.KM_API_URL || '').trim();
  const candidate = raw && raw !== 'MY_KM_APPS_SCRIPT_URL' ? raw : DEFAULT_UPSTREAM_URL;
  const parsed = new URL(candidate);
  const allowedHosts = new Set(['script.google.com', 'script.googleusercontent.com']);
  if (parsed.protocol !== 'https:' || !allowedHosts.has(parsed.hostname)) {
    throw new Error('Invalid KM_API_URL host');
  }
  return parsed.toString();
}

const UPSTREAM_URL = resolveUpstreamUrl();

const ALLOWED_TOOLS = new Set(['tsh', 'tv', 'disc', 'kid', 'hd', 'aq', 'hs']);
const SOURCE_TO_TOOL: Record<string, string> = {
  'thần số học': 'tsh',
  'tử vi': 'tv',
  'disc': 'disc',
  'disc kid': 'kid',
  'human design': 'hd',
  'iq · eq · aq': 'aq',
  'năng lực học sinh': 'hs',
};
const ALLOWED_ACTIONS = new Set([
  'ping',
  'lead.save',
  'login',
  'me',
  'logout',
  'pwd.start',
  'pwd.verify',
  'act.log',
  'admin.login',
  'admin.health',
  'admin.testmail',
  'admin.data',
  'admin.leads',
  'admin.acts',
  'admin.export',
  'admin.user.create',
  'admin.user.temp',
  'admin.user.grant',
  'admin.user.delete',
  'admin.lead.delete',
  'admin.notice.create',
  'admin.notice.delete',
  'session.restore',
]);

const AUTH_SENSITIVE_ACTIONS = new Set(['login', 'admin.login', 'pwd.start', 'pwd.verify']);

interface CacheEntry {
  valid: boolean;
  expiresAt: number;
  checkedAt: number;
}

const userAuthCache = new Map<string, CacheEntry>();
const adminAuthCache = new Map<string, CacheEntry>();
const toolGateGrants = new Map<string, number>();
const hardenedToolCache = new Map<string, Buffer>();
const rateWindows = new Map<string, number[]>();

function resolveLeadToolKey(body: Record<string, unknown>): string {
  const tk = typeof body.toolKey === 'string' ? body.toolKey.trim().toLowerCase() : '';
  if (ALLOWED_TOOLS.has(tk)) {
    return tk;
  }
  const src = typeof body.source === 'string' ? body.source.trim().toLowerCase() : '';
  return SOURCE_TO_TOOL[src] || '';
}

function hasValidLeadFields(body: Record<string, unknown>): boolean {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const dob = typeof body.dob === 'string' ? body.dob.trim() : '';
  const gender = typeof body.gender === 'string' ? body.gender.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.replace(/\D/g, '') : '';
  return name.length >= 2 && /^\d{4}-\d{2}-\d{2}$/.test(dob) && gender.length >= 1 && phone.length >= 9 && phone.length <= 12;
}

function grantToolGate(subject: string, toolKey: string): void {
  if (!subject || !ALLOWED_TOOLS.has(toolKey)) return;
  if (toolGateGrants.size > 10000) {
    const now = Date.now();
    for (const [k, exp] of toolGateGrants.entries()) {
      if (exp <= now) toolGateGrants.delete(k);
    }
    if (toolGateGrants.size > 10000) toolGateGrants.clear();
  }
  toolGateGrants.set(`${subject}:${toolKey}`, Date.now() + 60 * 60_000);
}

function hasToolGateGrant(subject: string, toolKey: string): boolean {
  const exp = toolGateGrants.get(`${subject}:${toolKey}`) || 0;
  if (exp > Date.now()) return true;
  if (exp) toolGateGrants.delete(`${subject}:${toolKey}`);
  return false;
}

let cachedShellHtml: string | null = null;
let cachedShellMtime = -1;

function getShellHtml(): string {
  if (IS_PROD) {
    const distIndex = path.join(DIST_DIR, 'index.html');
    if (fs.existsSync(distIndex)) {
      if (!cachedShellHtml) {
        cachedShellHtml = fs.readFileSync(distIndex, 'utf8');
      }
      return cachedShellHtml;
    }
  }
  const m1 = fs.statSync(path.join(PRIVATE_DIR, 'shell-markup.html')).mtimeMs;
  const m2 = fs.statSync(path.join(PRIVATE_DIR, 'shell-app.js')).mtimeMs;
  const combined = m1 + m2;
  if (!cachedShellHtml || cachedShellMtime !== combined) {
    cachedShellHtml = buildProtectedShellHtml();
    cachedShellMtime = combined;
  }
  return cachedShellHtml;
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(bucket: string, ip: string, maxReq: number, windowMs: number): boolean {
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const list = (rateWindows.get(key) || []).filter((ts) => now - ts < windowMs);
  if (list.length >= maxReq) {
    rateWindows.set(key, list);
    return false;
  }
  list.push(now);
  rateWindows.set(key, list);
  if (rateWindows.size > 5000) {
    for (const [k, v] of rateWindows.entries()) {
      if (!v.length || now - v[v.length - 1] > windowMs) {
        rateWindows.delete(k);
      }
    }
  }
  return true;
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const out: Record<string, string> = {};
  if (!header) {
    return out;
  }
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) {
      continue;
    }
    const name = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    try {
      out[name] = decodeURIComponent(val);
    } catch {
      out[name] = val;
    }
  }
  return out;
}

function isHttpsRequest(req: Request): boolean {
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string' && proto.split(',')[0].trim() === 'https') {
    return true;
  }
  return Boolean(req.secure);
}

function appendCookie(
  res: Response,
  req: Request,
  name: string,
  value: string,
  maxAgeSec: number,
): void {
  const secure = isHttpsRequest(req);
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'HttpOnly',
    `Max-Age=${maxAgeSec}`,
  ];
  if (secure) {
    parts.push('Secure', 'SameSite=None', 'Partitioned');
  } else {
    parts.push('SameSite=Lax');
  }
  const existing = res.getHeader('Set-Cookie');
  const next = parts.join('; ');
  if (!existing) {
    res.setHeader('Set-Cookie', next);
  } else if (Array.isArray(existing)) {
    res.setHeader('Set-Cookie', [...existing, next]);
  } else {
    res.setHeader('Set-Cookie', [String(existing), next]);
  }
}

function clearCookie(res: Response, req: Request, name: string): void {
  appendCookie(res, req, name, '', 0);
}

function getBearerToken(req: Request): string {
  const auth = req.headers.authorization;
  if (typeof auth === 'string' && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  return '';
}

function verifySameOriginAndHeader(req: Request, res: Response, next: NextFunction): void {
  if (req.headers['x-requested-with'] !== 'XMLHttpRequest') {
    res.status(403).json({ok: false, error: 'Yêu cầu không hợp lệ.'});
    return;
  }
  const origin = req.headers.origin;
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      const expectedHost =
        (typeof req.headers['x-forwarded-host'] === 'string'
          ? req.headers['x-forwarded-host'].split(',')[0].trim()
          : '') || (req.headers.host || '');
      if (expectedHost && originHost !== expectedHost) {
        res.status(403).json({ok: false, error: 'Nguồn truy cập không được phép.'});
        return;
      }
    } catch {
      res.status(403).json({ok: false, error: 'Nguồn truy cập không hợp lệ.'});
      return;
    }
  }
  next();
}

async function callUpstream(payload: Record<string, unknown>): Promise<Record<string, unknown>> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), 55000);
  try {
    const r = await fetch(UPSTREAM_URL, {
      method: 'POST',
      headers: {'Content-Type': 'text/plain;charset=utf-8'},
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: ac.signal,
    });
    const text = await r.text();
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return {
      ok: false,
      error: 'Không kết nối được máy chủ. Kiểm tra mạng và thử lại.',
      net: true,
    };
  } finally {
    clearTimeout(timer);
  }
}

async function verifyAdminToken(token: string): Promise<boolean> {
  if (!token) {
    return false;
  }
  const now = Date.now();
  const cached = adminAuthCache.get(token);
  if (cached && now - cached.checkedAt < 60_000) {
    return cached.valid;
  }
  const r = await callUpstream({action: 'admin.health', token});
  const valid = Boolean(r && r.ok === true);
  if (!r.net) {
    if (adminAuthCache.size > 2000) {
      adminAuthCache.clear();
    }
    adminAuthCache.set(token, {valid, expiresAt: now + 8 * 3600_000, checkedAt: now});
  }
  return valid;
}

async function verifyMemberToken(token: string): Promise<boolean> {
  if (!token) {
    return false;
  }
  const now = Date.now();
  const cached = userAuthCache.get(token);
  if (cached && now - cached.checkedAt < 60_000) {
    return cached.valid && cached.expiresAt > now;
  }
  const r = await callUpstream({action: 'me', token});
  if (r.net) {
    return Boolean(cached && cached.valid && cached.expiresAt > now);
  }
  const user = r.user as {expireAt?: number} | undefined;
  const serverNow = typeof r.now === 'number' ? r.now : now;
  const expireAt = typeof user?.expireAt === 'number' ? user.expireAt : 0;
  const valid = Boolean(r.ok === true && !r.mustChange && expireAt > serverNow);
  if (userAuthCache.size > 5000) {
    userAuthCache.clear();
  }
  userAuthCache.set(token, {valid, expiresAt: expireAt, checkedAt: now});
  return valid;
}

function getHardenedToolBuffer(key: string): Buffer | null {
  if (!ALLOWED_TOOLS.has(key)) {
    return null;
  }
  const existing = hardenedToolCache.get(key);
  if (existing) {
    return existing;
  }
  const resolved = path.resolve(TOOLS_DIR, `${key}.html`);
  if (!resolved.startsWith(TOOLS_DIR + path.sep) || !fs.existsSync(resolved)) {
    return null;
  }
  const rawHtml = fs.readFileSync(resolved, 'utf8');
  const hardened = Buffer.from(hardenToolHtml(rawHtml), 'utf8');
  hardenedToolCache.set(key, hardened);
  return hardened;
}

function encryptToolPayload(plainBuf: Buffer): {
  iv: string;
  k1: string;
  k2: string;
  data: string;
} {
  const key = crypto.randomBytes(32);
  const k1 = crypto.randomBytes(32);
  const k2 = Buffer.alloc(32);
  for (let i = 0; i < 32; i++) {
    k2[i] = key[i] ^ k1[i];
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainBuf), cipher.final()]);
  const authTag = cipher.getAuthTag();
  // Web Crypto AES-GCM expects ciphertext || authTag concatenated
  const combined = Buffer.concat([encrypted, authTag]);
  return {
    iv: iv.toString('base64'),
    k1: k1.toString('base64'),
    k2: k2.toString('base64'),
    data: combined.toString('base64'),
  };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Security headers on all responses
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    const p = req.path.toLowerCase();
    if (
      p.startsWith('/private') ||
      p.startsWith('/.env') ||
      p.startsWith('/.git') ||
      p.startsWith('/scripts') ||
      p.startsWith('/server') ||
      p.startsWith('/src') ||
      p === '/package.json' ||
      p === '/package-lock.json' ||
      p === '/bun.lock' ||
      p === '/tsconfig.json' ||
      p === '/metadata.json' ||
      p.startsWith('/vite.config') ||
      p.endsWith('.map')
    ) {
      res.status(404).end();
      return;
    }
    next();
  });

  app.use('/api', express.json({limit: '300kb'}));

  // Protected API proxy for Google Apps Script actions + HttpOnly session management
  app.post('/api/km', verifySameOriginAndHeader, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');

    const ip = getClientIp(req);
    if (!checkRateLimit('km_all', ip, 180, 60_000)) {
      res.status(429).json({ok: false, error: 'Thao tác quá nhanh. Vui lòng thử lại sau ít phút.'});
      return;
    }

    const body = (req.body && typeof req.body === 'object' ? req.body : {}) as Record<
      string,
      unknown
    >;
    const action = typeof body.action === 'string' ? body.action : '';
    if (!ALLOWED_ACTIONS.has(action)) {
      res.status(400).json({ok: false, error: 'Yêu cầu không hợp lệ.'});
      return;
    }

    if (AUTH_SENSITIVE_ACTIONS.has(action) && !checkRateLimit('km_auth', ip, 25, 300_000)) {
      res.status(429).json({ok: false, error: 'Thử quá nhiều lần. Vui lòng đợi vài phút.'});
      return;
    }

    const cookies = parseCookies(req);
    const bearer = getBearerToken(req);
    const userToken = cookies.km_u || bearer;
    const adminToken = cookies.km_a || bearer;

    // Session restore without exposing raw tokens to JS/localStorage
    if (action === 'session.restore') {
      let userData: Record<string, unknown> | null = null;
      let notices: unknown[] = [];
      let serverNow = Date.now();
      let isAdmin = false;

      if (cookies.km_u) {
        const meRes = await callUpstream({action: 'me', token: cookies.km_u});
        if (meRes.ok === true && meRes.user) {
          userData = meRes.user as Record<string, unknown>;
          notices = Array.isArray(meRes.notices) ? meRes.notices : [];
          if (typeof meRes.now === 'number') {
            serverNow = meRes.now;
          }
          const expireAt = typeof userData.expireAt === 'number' ? userData.expireAt : 0;
          userAuthCache.set(cookies.km_u, {
            valid: expireAt > serverNow,
            expiresAt: expireAt,
            checkedAt: Date.now(),
          });
        } else if (!meRes.net) {
          userAuthCache.delete(cookies.km_u);
          clearCookie(res, req, 'km_u');
        }
      }

      if (cookies.km_a) {
        const okAdmin = await verifyAdminToken(cookies.km_a);
        if (okAdmin) {
          isAdmin = true;
        } else {
          adminAuthCache.delete(cookies.km_a);
          clearCookie(res, req, 'km_a');
        }
      }

      res.json({ok: true, user: userData, notices, admin: isAdmin, now: serverNow});
      return;
    }

    // Handle logout cleanly on server + clear HttpOnly cookies
    if (action === 'logout') {
      const role = body.role === 'admin' ? 'admin' : 'user';
      const tok = role === 'admin' ? cookies.km_a : cookies.km_u;
      if (tok) {
        if (role === 'admin') {
          adminAuthCache.delete(tok);
        } else {
          userAuthCache.delete(tok);
        }
        await callUpstream({action: 'logout', token: tok});
      }
      clearCookie(res, req, role === 'admin' ? 'km_a' : 'km_u');
      res.json({ok: true});
      return;
    }

    const forward: Record<string, unknown> = {...body, action};
    delete forward.role_cookie;
    delete forward.toolKey;

    const isAdminAction = action.startsWith('admin.') && action !== 'admin.login';
    if (isAdminAction) {
      if (!adminToken) {
        res.status(401).json({ok: false, error: 'Phiên quản trị đã hết hạn, vui lòng đăng nhập lại.'});
        return;
      }
      forward.token = adminToken;
    } else if (action === 'me' || action === 'act.log') {
      if (!userToken) {
        res.status(401).json({ok: false, error: 'Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.'});
        return;
      }
      forward.token = userToken;
    } else if (
      (action === 'pwd.start' && body.mode === 'first') ||
      (action === 'pwd.verify' && body.role !== 'admin')
    ) {
      if (userToken) {
        forward.token = userToken;
      }
    }

    const upstream = await callUpstream(forward);

    if (action === 'lead.save') {
      const toolKey = resolveLeadToolKey(body);
      if (toolKey && hasValidLeadFields(body) && (upstream.ok === true || upstream.net === true)) {
        const subject = cookies.km_u || ip;
        grantToolGate(subject, toolKey);
      }
    }

    if (action === 'login' && upstream.ok === true && typeof upstream.token === 'string') {
      appendCookie(res, req, 'km_u', upstream.token, 12 * 3600);
      const u = upstream.user as {expireAt?: number} | undefined;
      const expireAt = typeof u?.expireAt === 'number' ? u.expireAt : 0;
      const sNow = typeof upstream.now === 'number' ? upstream.now : Date.now();
      if (!upstream.mustChange) {
        userAuthCache.set(upstream.token, {
          valid: expireAt > sNow,
          expiresAt: expireAt,
          checkedAt: Date.now(),
        });
      }
      const safeResp = {...upstream};
      delete safeResp.token;
      res.json(safeResp);
      return;
    }

    if (action === 'admin.login' && upstream.ok === true && typeof upstream.token === 'string') {
      appendCookie(res, req, 'km_a', upstream.token, 8 * 3600);
      adminAuthCache.set(upstream.token, {
        valid: true,
        expiresAt: Date.now() + 8 * 3600_000,
        checkedAt: Date.now(),
      });
      const safeResp = {...upstream};
      delete safeResp.token;
      res.json(safeResp);
      return;
    }

    if (action === 'me') {
      if (upstream.ok === true && userToken && upstream.user) {
        const u = upstream.user as {expireAt?: number};
        const expireAt = typeof u.expireAt === 'number' ? u.expireAt : 0;
        const sNow = typeof upstream.now === 'number' ? upstream.now : Date.now();
        userAuthCache.set(userToken, {
          valid: expireAt > sNow,
          expiresAt: expireAt,
          checkedAt: Date.now(),
        });
      } else if (!upstream.ok && !upstream.net && userToken) {
        userAuthCache.delete(userToken);
        clearCookie(res, req, 'km_u');
      }
    }

    if (isAdminAction && !upstream.ok && !upstream.net && adminToken) {
      const errMsg = String(upstream.error || '');
      if (errMsg.includes('hết hạn')) {
        adminAuthCache.delete(adminToken);
        clearCookie(res, req, 'km_a');
      }
    }

    if (action === 'pwd.verify' && upstream.ok === true) {
      if (body.role === 'admin') {
        if (cookies.km_a) adminAuthCache.delete(cookies.km_a);
        clearCookie(res, req, 'km_a');
      } else {
        if (cookies.km_u) userAuthCache.delete(cookies.km_u);
        clearCookie(res, req, 'km_u');
      }
    }

    res.json(upstream);
  });

  // Server-gated, AES-256-GCM encrypted delivery for the 7 protected tools
  app.post('/api/tool/:key', verifySameOriginAndHeader, async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');

    const ip = getClientIp(req);
    if (!checkRateLimit('km_tool', ip, 60, 300_000)) {
      res.status(429).json({ok: false, error: 'Tải công cụ quá nhanh. Vui lòng thử lại sau.'});
      return;
    }

    const key = String(req.params.key || '').trim();
    if (!ALLOWED_TOOLS.has(key)) {
      res.status(404).json({ok: false, error: 'Công cụ không tồn tại.'});
      return;
    }

    const cookies = parseCookies(req);
    const isAdmin = Boolean(cookies.km_a && (await verifyAdminToken(cookies.km_a)));
    const isMember = !isAdmin && Boolean(cookies.km_u && (await verifyMemberToken(cookies.km_u)));

    if (!isAdmin && !isMember) {
      res.status(403).json({
        ok: false,
        error: 'Tài khoản chưa đăng nhập, chưa được cấp gói hoặc đã hết hạn.',
      });
      return;
    }

    if (!isAdmin) {
      const subject = cookies.km_u || ip;
      if (!hasToolGateGrant(subject, key)) {
        res.status(403).json({
          ok: false,
          requireGate: true,
          error: 'Vui lòng nhập đầy đủ thông tin khách hàng trước khi mở chương trình này.',
        });
        return;
      }
    }

    const toolBuf = getHardenedToolBuffer(key);
    if (!toolBuf) {
      res.status(404).json({ok: false, error: 'Không tìm thấy nội dung công cụ.'});
      return;
    }

    const encrypted = encryptToolPayload(toolBuf);
    res.json({ok: true, v: 1, ...encrypted});
  });

  // Serve hardened, obfuscated SPA shell at / and /index.html
  app.get(['/', '/index.html'], (_req, res) => {
    const html = getShellHtml();
    res.status(200);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.send(html);
  });

  if (IS_PROD) {
    app.use(
      express.static(DIST_DIR, {
        index: false,
        setHeaders(res) {
          res.setHeader('Cache-Control', 'public, max-age=3600');
        },
      }),
    );
  } else {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'custom',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Khai Minh protected server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
