'use strict';

const express = require('express');
const path = require('path');
const fs = require('fs');

const store = require('./site/store');
const auth = require('./site/auth');
const api = require('./site/api');
const ui = require('./site/ui');
const pages = require('./site/pages');
const { homePage } = require('./site/home');
const adminView = require('./site/admin-view');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

app.disable('x-powered-by');
app.set('trust proxy', true);

app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  next();
});

app.use(
  '/assets',
  express.static(path.join(PUBLIC_DIR, 'assets'), {
    maxAge: process.env.NODE_ENV === 'production' ? '30d' : 0,
    etag: true,
  })
);
app.use(
  '/uploads',
  express.static(api.UPLOAD_DIR, { maxAge: '7d', fallthrough: true })
);

app.use((req, res, next) => {
  req.user = auth.currentUser(req);
  req.settings = store.settings();
  next();
});

/* ------------------------------------------------------------------ API */

app.post('/api/contact', api.contactRoute);
app.post('/api/admin/login', api.loginRoute);
app.post('/api/admin/logout', (req, res) => {
  auth.clearCookie(res);
  res.json({ ok: true });
});
app.get('/api/search', api.searchRoute);

app.use('/api/admin', api.requireAdmin);
app.get('/api/admin/me', (req, res) => res.json({ user: req.user }));
app.get('/api/admin/collection/:name', api.listRoute);
app.post('/api/admin/collection/:name', api.createRoute);
app.put('/api/admin/collection/:name/:id', api.updateRoute);
app.delete('/api/admin/collection/:name/:id', api.deleteRoute);
app.get('/api/admin/settings', (req, res) => res.json({ settings: store.settings(), pages: { about: store.page('about'), admissions: store.page('admissions'), library: store.page('library') } }));
app.put('/api/admin/settings', api.settingsRoute);
app.put('/api/admin/page/:key', api.pageRoute);
app.post('/api/admin/upload', api.uploadRoute);

/* ----------------------------------------------------------------- pages */

function view(fn, opts) {
  return (req, res, next) => {
    try {
      res.type('html').send(fn({ settings: req.settings, user: req.user, ...opts(req) }));
    } catch (error) {
      next(error);
    }
  };
}

app.get('/', view(homePage, () => ({})));

app.get('/about', view(pages.aboutPage, () => ({})));
app.get('/education', view(pages.educationPage, () => ({})));
app.get('/research', view(pages.researchPage, () => ({})));
app.get('/achievements', view(pages.achievementsPage, () => ({})));
app.get('/gallery', view(pages.galleryPage, () => ({})));
app.get('/library', view(pages.libraryPage, () => ({})));
app.get('/staff', view(pages.staffPage, () => ({})));
app.get('/admissions', view(pages.admissionsPage, () => ({})));
app.get('/facilities', view(pages.facilitiesPage, () => ({})));
app.get('/contact', view(pages.contactPage, () => ({})));
app.get('/search', view(pages.searchPage, (req) => ({ query: req.query })));

app.get('/news', view(pages.newsPage, (req) => ({ query: req.query })));
app.get('/news/:slug', (req, res, next) => {
  const article = store.published('news').find((item) => item.slug === req.params.slug);
  if (!article) {
    next();
    return;
  }
  try {
    res.type('html').send(pages.newsDetailPage({ settings: req.settings, user: req.user, article }));
  } catch (error) {
    next(error);
  }
});

/* ----------------------------------------------------------------- admin */

app.get('/admin/login', (req, res) => {
  if (req.user) {
    res.redirect('/admin');
    return;
  }
  res.type('html').send(adminView.loginPage({ settings: req.settings }));
});

/* No-JS form posts never carry the password in the URL. */
app.post('/admin/login', (req, res) => res.redirect(303, '/admin/login'));

app.get('/admin', auth.requireAuth, (req, res) => {
  res.type('html').send(adminView.dashboardPage({ settings: req.settings, user: req.user }));
});

/* ------------------------------------------------------------------- seo */

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send('User-agent: *\nDisallow: /admin\nDisallow: /api\nAllow: /\nSitemap: /sitemap.xml\n');
});

app.get('/sitemap.xml', (req, res) => {
  const base = `${req.protocol}://${req.get('host')}`;
  const staticPaths = ['/', '/about', '/education', '/research', '/achievements', '/news', '/gallery', '/library', '/staff', '/admissions', '/facilities', '/contact'];
  const newsPaths = store.published('news').map((item) => `/news/${item.slug}`);
  const urls = [...staticPaths, ...newsPaths]
    .map((p) => `<url><loc>${base}${p}</loc></url>`)
    .join('');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`);
});

/* --------------------------------------------------------------- 404/500 */

app.use((req, res) => {
  res.status(404).type('html').send(pages.notFoundPage({ settings: req.settings, user: req.user }));
});

app.use((error, req, res, next) => {
  console.error('[server]', error);
  if (res.headersSent) {
    next(error);
    return;
  }
  res.status(500).type('html').send(
    ui.layout({
      settings: req.settings || store.settings(),
      user: req.user,
      title: 'خطای سرور',
      noindex: true,
      body: `<section class="section not-found"><div class="container"><p class="eyebrow">خطای ۵۰۰</p><h1 class="section-title">خطایی رخ داد</h1><p class="section-text">در پردازش درخواست شما مشکلی پیش آمد. لطفاً دوباره تلاش کنید.</p><div class="not-found__actions"><a class="btn btn--gold" href="/"><span>بازگشت به صفحه اصلی</span></a></div></div></section>`,
      bodyClass: 'page-500',
    })
  );
});

/* ----------------------------------------------------------------- boot */

store.settings();
auth.ensureAdminUser();
fs.mkdirSync(api.UPLOAD_DIR, { recursive: true });

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[sampad] school website listening on http://0.0.0.0:${PORT}`);
});

module.exports = app;
