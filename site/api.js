'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const store = require('./store');
const auth = require('./auth');
const search = require('./search');

const UPLOAD_DIR = path.join(__dirname, '..', 'public', 'uploads');
const ALLOWED_MIME = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'application/pdf': 'pdf',
};
const MAX_UPLOAD_BYTES = 6 * 1024 * 1024;

const FIELDS = {
  slides: ['image', 'alt', 'caption', 'status', 'order'],
  stats: ['label', 'value', 'suffix', 'icon', 'verified', 'order'],
  cards: ['title', 'text', 'image', 'icon', 'href', 'illustrative', 'status', 'order'],
  news: [
    'title', 'summary', 'content', 'cover', 'coverAlt', 'category', 'author',
    'status', 'pinned', 'publishAt', 'attachments', 'order',
  ],
  achievements: ['title', 'category', 'academicYear', 'studentName', 'description', 'image', 'status', 'order'],
  gallery: ['title', 'caption', 'category', 'image', 'illustrative', 'status', 'order'],
  staff: ['name', 'role', 'subject', 'bio', 'photo', 'status', 'order'],
  resources: ['title', 'type', 'grade', 'subject', 'year', 'description', 'fileUrl', 'externalUrl', 'status', 'order'],
  exams: ['title', 'date', 'time', 'grade', 'subject', 'description', 'status', 'order'],
  facilities: ['title', 'description', 'image', 'status', 'order'],
  events: ['title', 'date', 'description', 'status', 'order'],
  messages: ['status'],
  users: ['username', 'name', 'role', 'active', 'password'],
};

function pick(collection, payload) {
  const allowed = FIELDS[collection] || [];
  const out = {};
  allowed.forEach((field) => {
    if (payload[field] !== undefined) out[field] = payload[field];
  });
  if (typeof out.order !== 'undefined') out.order = Number(out.order) || 0;
  if (typeof out.verified !== 'undefined') out.verified = Boolean(out.verified);
  if (typeof out.pinned !== 'undefined') out.pinned = Boolean(out.pinned);
  if (typeof out.illustrative !== 'undefined') out.illustrative = Boolean(out.illustrative);
  if (typeof out.active !== 'undefined') out.active = Boolean(out.active);
  return out;
}

function text(value, max = 4000) {
  return String(value == null ? '' : value).slice(0, max).trim();
}

/* ------------------------------------------------------------ public API */

function contactRoute(req, res) {
  const body = req.body || {};
  if (text(body.website)) {
    res.status(200).json({ ok: true });
    return;
  }
  const name = text(body.name, 120);
  const contact = text(body.contact, 160);
  const subject = text(body.subject, 160);
  const message = text(body.message, 4000);
  const errors = [];
  if (name.length < 3) errors.push('نام و نام خانوادگی را کامل وارد کنید.');
  if (contact.length < 5) errors.push('یک راه ارتباطی معتبر وارد کنید.');
  if (subject.length < 3) errors.push('موضوع پیام را وارد کنید.');
  if (message.length < 10) errors.push('متن پیام باید حداقل ۱۰ نویسه باشد.');
  if (errors.length) {
    res.status(400).json({ error: errors[0], errors });
    return;
  }
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '');
  if (!auth.throttle(`contact:${ip}`, 5, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'تعداد پیام‌های ارسالی زیاد است. لطفاً کمی بعد تلاش کنید.' });
    return;
  }
  store.create('messages', {
    name,
    contact,
    subject,
    message,
    status: 'new',
    ip: ip.split(',')[0].trim().slice(0, 60),
  });
  res.json({ ok: true, message: 'پیام شما با موفقیت ثبت شد. با شما تماس گرفته می‌شود.' });
}

/* ------------------------------------------------------------- auth API */

function loginRoute(req, res) {
  const body = req.body || {};
  const username = text(body.username, 80);
  const password = String(body.password || '');
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '');
  if (!auth.throttle(`login:${ip}`, 10, 10 * 60 * 1000)) {
    res.status(429).json({ error: 'تلاش‌های ناموفق زیاد است. کمی بعد دوباره تلاش کنید.' });
    return;
  }
  const user = store.all('users').find((item) => item.username === username && item.active !== false);
  if (!user || !auth.verifyPassword(password, user.passwordHash)) {
    res.status(401).json({ error: 'نام کاربری یا گذرواژه نادرست است.' });
    return;
  }
  auth.clearThrottle(`login:${ip}`);
  auth.setCookie(res, user);
  res.json({ ok: true, user: { name: user.name, role: user.role } });
}

/* ------------------------------------------------------------ admin API */

function requireAdmin(req, res, next) {
  if (!req.user) {
    res.status(401).json({ error: 'برای انجام این عملیات باید وارد شوید.' });
    return;
  }
  next();
}

function listRoute(req, res) {
  const name = req.params.name;
  if (!FIELDS[name]) {
    res.status(404).json({ error: 'مجموعه یافت نشد.' });
    return;
  }
  const items = store.all(name).map((item) => {
    if (name === 'users') {
      const { passwordHash, ...rest } = item;
      return rest;
    }
    return item;
  });
  res.json({ items: items.sort(store.sortItems) });
}

function createRoute(req, res) {
  const name = req.params.name;
  if (!FIELDS[name] || name === 'users') {
    res.status(400).json({ error: 'این عملیات برای این مجموعه مجاز نیست.' });
    return;
  }
  const data = pick(name, req.body || {});
  if (!data.title && !data.name && !data.label && !data.image) {
    res.status(400).json({ error: 'عنوان را وارد کنید.' });
    return;
  }
  if (name === 'news') data.slug = store.uniqueSlug('news', data.title || 'خبر');
  if (name === 'news' && !data.status) data.status = 'draft';
  const item = store.create(name, data);
  res.json({ item });
}

function updateRoute(req, res) {
  const name = req.params.name;
  const id = req.params.id;
  if (!FIELDS[name]) {
    res.status(400).json({ error: 'این عملیات مجاز نیست.' });
    return;
  }
  const existing = store.find(name, id);
  if (!existing) {
    res.status(404).json({ error: 'مورد یافت نشد.' });
    return;
  }
  const data = pick(name, req.body || {});
  if (name === 'users') {
    if (data.password) {
      if (String(data.password).length < 8) {
        res.status(400).json({ error: 'گذرواژه باید حداقل ۸ نویسه باشد.' });
        return;
      }
      data.passwordHash = auth.hashPassword(data.password);
    }
    delete data.password;
    if (existing.role === 'admin' && data.role && data.role !== 'admin') {
      const admins = store.all('users').filter((u) => u.role === 'admin');
      if (admins.length <= 1) {
        res.status(400).json({ error: 'حداقل یک مدیر باید باقی بماند.' });
        return;
      }
    }
  }
  if (name === 'news' && data.title && data.title !== existing.title) {
    data.slug = store.uniqueSlug('news', data.title, id);
  }
  const item = store.update(name, id, data);
  res.json({ item: name === 'users' ? { ...item, passwordHash: undefined } : item });
}

function deleteRoute(req, res) {
  const name = req.params.name;
  const id = req.params.id;
  if (!FIELDS[name]) {
    res.status(400).json({ error: 'این عملیات مجاز نیست.' });
    return;
  }
  if (name === 'users') {
    const user = store.find(name, id);
    if (user && user.role === 'admin' && store.all('users').filter((u) => u.role === 'admin').length <= 1) {
      res.status(400).json({ error: 'حداقل یک مدیر باید باقی بماند.' });
      return;
    }
    if (user && user.id === req.user.id) {
      res.status(400).json({ error: 'حساب کاربری خودتان را نمی‌توانید حذف کنید.' });
      return;
    }
  }
  const ok = store.remove(name, id);
  if (!ok) {
    res.status(404).json({ error: 'مورد یافت نشد.' });
    return;
  }
  res.json({ ok: true });
}

function settingsRoute(req, res) {
  const body = req.body || {};
  const current = store.settings();
  const next = { ...current };
  const simpleKeys = [
    'schoolName', 'shortName', 'org', 'slogan', 'heroLabel', 'heroTitle', 'heroSubtitle', 'heroText',
    'heroPrimaryLabel', 'heroPrimaryHref', 'heroSecondaryLabel', 'heroSecondaryHref',
    'welcomeTitle', 'welcomeText', 'principalName', 'principalRole', 'principalText', 'principalPhoto',
    'libraryUrl', 'admissionUrl', 'seoTitle', 'seoDescription', 'seoKeywords', 'defaultTheme',
  ];
  simpleKeys.forEach((key) => {
    if (body[key] !== undefined) next[key] = text(body[key], 4000);
  });
  if (body.introEnabled !== undefined) next.introEnabled = Boolean(body.introEnabled);
  if (body.contact && typeof body.contact === 'object') {
    next.contact = { ...(current.contact || {}) };
    ['address', 'phone', 'email', 'hours', 'mapEmbed', 'mapUrl'].forEach((key) => {
      if (body.contact[key] !== undefined) next.contact[key] = text(body.contact[key], 600);
    });
  }
  if (Array.isArray(body.social)) {
    next.social = body.social
      .filter((item) => item && text(item.url))
      .map((item) => ({ label: text(item.label, 80), url: text(item.url, 400) }));
  }
  store.updateSettings(next);
  res.json({ settings: store.settings() });
}

function pageRoute(req, res) {
  const key = req.params.key;
  const allowed = ['about', 'admissions', 'library'];
  if (!allowed.includes(key)) {
    res.status(400).json({ error: 'صفحه مجاز نیست.' });
    return;
  }
  const patch = {};
  Object.keys(req.body || {}).forEach((field) => {
    if (['intro', 'organization', 'history', 'mission', 'values', 'vision', 'conditions', 'schedule', 'guide', 'faq', 'books'].includes(field)) {
      patch[field] = field === 'books' ? req.body[field] : text(req.body[field], 8000);
    }
  });
  const page = store.updatePage(key, patch);
  res.json({ page });
}

function uploadRoute(req, res) {
  const { name, data } = req.body || {};
  const match = String(data || '').match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    res.status(400).json({ error: 'فایل نامعتبر است.' });
    return;
  }
  const mime = match[1];
  const ext = ALLOWED_MIME[mime];
  if (!ext) {
    res.status(400).json({ error: 'تنها تصویر (JPG، PNG، WebP) و فایل PDF مجاز است.' });
    return;
  }
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > MAX_UPLOAD_BYTES) {
    res.status(400).json({ error: 'حجم فایل باید کمتر از ۶ مگابایت باشد.' });
    return;
  }
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const base = store.slugify(String(name || 'file').replace(/\.[^.]+$/, '')) || 'file';
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}-${base}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, filename), buffer);
  res.json({ url: `/uploads/${filename}` });
}

function searchRoute(req, res) {
  const q = String(req.query.q || '');
  res.json({ results: search.searchAll(q, 12) });
}

module.exports = {
  contactRoute,
  loginRoute,
  requireAdmin,
  listRoute,
  createRoute,
  updateRoute,
  deleteRoute,
  settingsRoute,
  pageRoute,
  uploadRoute,
  searchRoute,
  UPLOAD_DIR,
};
