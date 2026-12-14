'use strict';

/**
 * Cookie based administrator authentication.
 * - passwords are stored as scrypt hashes
 * - sessions are HMAC-signed tokens (no server-side session store needed)
 * - the session secret comes from SESSION_SECRET, or is generated once and
 *   kept in site/data/session.key (git-ignored)
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const store = require('./store');

const COOKIE_NAME = 'sampad_session';
const MAX_AGE_SECONDS = 60 * 60 * 8;
const KEY_FILE = path.join(__dirname, 'data', 'session.key');

let cachedSecret = null;

function sessionSecret() {
  if (cachedSecret) return cachedSecret;
  if (process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16) {
    cachedSecret = process.env.SESSION_SECRET;
    return cachedSecret;
  }
  try {
    cachedSecret = fs.readFileSync(KEY_FILE, 'utf8').trim();
    if (cachedSecret.length >= 16) return cachedSecret;
  } catch {
    /* first boot */
  }
  cachedSecret = crypto.randomBytes(32).toString('hex');
  fs.mkdirSync(path.dirname(KEY_FILE), { recursive: true });
  fs.writeFileSync(KEY_FILE, cachedSecret, { mode: 0o600 });
  return cachedSecret;
}

function hashPassword(password, salt) {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), useSalt, 64).toString('hex');
  return `${useSalt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || typeof stored !== 'string' || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const candidate = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, 'hex');
  if (expected.length !== candidate.length) return false;
  return crypto.timingSafeEqual(expected, candidate);
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const mac = crypto.createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  return `${body}.${mac}`;
}

function unsign(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [body, mac] = token.split('.');
  const expected = crypto.createHmac('sha256', sessionSecret()).update(body).digest('base64url');
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

function parseCookies(header) {
  const out = {};
  String(header || '')
    .split(';')
    .forEach((part) => {
      const idx = part.indexOf('=');
      if (idx === -1) return;
      const key = part.slice(0, idx).trim();
      if (!key) return;
      out[key] = decodeURIComponent(part.slice(idx + 1).trim());
    });
  return out;
}

function currentUser(req) {
  const token = parseCookies(req.headers.cookie)[COOKIE_NAME];
  const payload = unsign(token);
  if (!payload) return null;
  const user = store.find('users', payload.sub);
  if (!user || user.active === false) return null;
  return { id: user.id, username: user.username, name: user.name || user.username, role: user.role || 'admin' };
}

function setCookie(res, user) {
  const token = sign({ sub: user.id, role: user.role, exp: Date.now() + MAX_AGE_SECONDS * 1000 });
  const secure = String(process.env.BASE44_PREVIEW_MODE) === '1' ? '' : '; Secure';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE_SECONDS}${secure}`
  );
}

function clearCookie(res) {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
}

/** Ensures at least one administrator exists, seeded from the environment. */
function ensureAdminUser() {
  const users = store.all('users');
  if (users.some((user) => user.role === 'admin')) return;
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'sampad-admin';
  store.create('users', {
    username,
    name: 'مدیر سامانه',
    role: 'admin',
    passwordHash: hashPassword(password),
    active: true,
    seeded: true,
  });
  if (!process.env.ADMIN_PASSWORD) {
    console.warn(
      '[auth] ADMIN_PASSWORD is not set — the development administrator "%s" uses the default password. ' +
        'Set ADMIN_PASSWORD in the environment before exposing this site.',
      username
    );
  }
}

function isDefaultPassword() {
  return !process.env.ADMIN_PASSWORD;
}

function requireAuth(req, res, next) {
  const user = currentUser(req);
  if (!user) {
    if (req.path.startsWith('/api/')) {
      res.status(401).json({ error: 'برای دسترسی به این بخش باید وارد شوید.' });
      return;
    }
    res.redirect('/admin/login');
    return;
  }
  req.user = user;
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'ابتدا وارد شوید.' });
    if (req.user.role !== role) {
      return res.status(403).json({ error: 'دسترسی لازم برای این عملیات وجود ندارد.' });
    }
    next();
  };
}

/** Very small in-memory brute force guard for the login endpoint. */
const attempts = new Map();

function throttle(key, limit = 8, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const entry = attempts.get(key) || { count: 0, reset: now + windowMs };
  if (now > entry.reset) {
    entry.count = 0;
    entry.reset = now + windowMs;
  }
  entry.count += 1;
  attempts.set(key, entry);
  return entry.count <= limit;
}

function clearThrottle(key) {
  attempts.delete(key);
}

module.exports = {
  COOKIE_NAME,
  hashPassword,
  verifyPassword,
  currentUser,
  setCookie,
  clearCookie,
  ensureAdminUser,
  isDefaultPassword,
  requireAuth,
  requireRole,
  throttle,
  clearThrottle,
};
