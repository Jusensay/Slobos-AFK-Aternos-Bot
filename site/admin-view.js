'use strict';

const ui = require('./ui');
const auth = require('./auth');

const { esc, icon } = ui;

const MENU = [
  { key: 'overview', label: 'پیشخوان مدیریت', icon: 'grid' },
  { group: 'محتوا' },
  { key: 'news', label: 'مدیریت اخبار', icon: 'file' },
  { key: 'announcements', label: 'مدیریت اطلاعیه‌ها', icon: 'mail' },
  { key: 'slides', label: 'مدیریت اسلایدر', icon: 'image' },
  { key: 'gallery', label: 'مدیریت گالری تصاویر', icon: 'image' },
  { key: 'achievements', label: 'مدیریت افتخارات', icon: 'medal' },
  { key: 'staff', label: 'مدیریت کادر آموزشی', icon: 'users' },
  { key: 'facilities', label: 'مدیریت امکانات مدرسه', icon: 'layers' },
  { key: 'exams', label: 'مدیریت برنامه امتحانات', icon: 'calendar' },
  { key: 'weekly', label: 'مدیریت برنامه هفتگی', icon: 'calendar' },
  { key: 'resources', label: 'مدیریت منابع آموزشی', icon: 'book' },
  { key: 'library', label: 'مدیریت کتابخانه', icon: 'book' },
  { key: 'events', label: 'مدیریت رویدادها', icon: 'star' },
  { key: 'tour', label: 'مدیریت فایل‌های سه‌بعدی', icon: 'layers' },
  { group: 'ارتباطات' },
  { key: 'messages', label: 'مدیریت پیام‌های دریافتی', icon: 'send' },
  { group: 'تنظیمات' },
  { key: 'pages', label: 'مدیریت صفحات', icon: 'edit' },
  { key: 'stats', label: 'مدیریت آمار مدرسه', icon: 'star' },
  { key: 'appearance', label: 'تنظیمات ظاهر سایت', icon: 'sun' },
  { key: 'animations', label: 'تنظیمات انیمیشن‌ها', icon: 'play' },
  { key: 'contact', label: 'تنظیمات اطلاعات تماس', icon: 'phone' },
  { key: 'seo', label: 'تنظیمات سئو', icon: 'search' },
  { key: 'users', label: 'مدیریت کاربران و دسترسی‌ها', icon: 'shield' },
];

function loginPage({ settings, error = '' }) {
  const body = `<div class="admin-login">
  <div class="admin-login__card">
    <span class="brand-mark brand-mark--login" aria-hidden="true"></span>
    <h1>ورود به پیشخوان مدیریت</h1>
    <p class="admin-login__sub">${esc(settings.schoolName)}</p>
    <form data-login-form method="post" action="/admin/login">
      <div class="field">
        <label for="username">نام کاربری</label>
        <input id="username" name="username" type="text" autocomplete="username" required>
      </div>
      <div class="field">
        <label for="password">گذرواژه</label>
        <input id="password" name="password" type="password" autocomplete="current-password" required>
      </div>
      <button class="btn btn--gold btn--block" type="submit"><span>ورود</span>${icon('arrow-left')}</button>
      <p class="form-status" data-login-status role="status" aria-live="polite">${esc(error)}</p>
    </form>
    ${
      auth.isDefaultPassword()
        ? `<p class="admin-login__warn">${icon('shield')}<span>گذرواژه توسعه فعال است. برای محیط واقعی، متغیر محیطی <code>ADMIN_PASSWORD</code> را تنظیم کنید.</span></p>`
        : ''
    }
    <a class="link-quiet" href="/">بازگشت به وب‌سایت</a>
  </div>
</div>`;

  return ui.layout({
    settings,
    active: '/admin',
    title: 'ورود مدیریت',
    noindex: true,
    body,
    bodyClass: 'admin admin-login-page',
  });
}

function dashboardPage({ settings, user }) {
  const body = `<div class="admin-shell">
  <aside class="admin-side">
    <div class="admin-side__brand">
      <span class="brand-mark brand-mark--side" aria-hidden="true"></span>
      <div><strong>${esc(settings.shortName || settings.schoolName)}</strong><span>پیشخوان مدیریت</span></div>
    </div>
    <nav class="admin-menu" aria-label="منوی مدیریت">
      ${MENU.map((item) =>
        item.group
          ? `<p class="admin-menu__group">${esc(item.group)}</p>`
          : `<a class="admin-menu__link" href="#${esc(item.key)}" data-admin-link="${esc(item.key)}">
              ${icon(item.icon)}<span>${esc(item.label)}</span>
            </a>`
      ).join('')}
    </nav>
    <div class="admin-side__foot">
      <a class="admin-menu__link" href="/" target="_blank" rel="noopener">${icon('external')}<span>مشاهده وب‌سایت</span></a>
      <button class="admin-menu__link" type="button" data-logout>${icon('logout')}<span>خروج از حساب</span></button>
    </div>
  </aside>
  <div class="admin-main">
    <header class="admin-top">
      <button class="icon-btn only-mobile" data-admin-menu aria-label="منوی مدیریت">${icon('menu')}</button>
      <div>
        <h1 data-admin-title>پیشخوان مدیریت</h1>
        <p data-admin-sub>مدیریت محتوا و تنظیمات وب‌سایت مدرسه</p>
      </div>
      <div class="admin-top__user">
        <span class="admin-top__name">${esc(user.name)}</span>
        <span class="admin-top__role">${user.role === 'admin' ? 'مدیر کل' : 'ویرایشگر'}</span>
      </div>
    </header>
    <div class="admin-body" data-admin-body>
      <p class="admin-loading">در حال بارگذاری…</p>
    </div>
  </div>
</div>`;

  return ui.layout({
    settings,
    user,
    active: '/admin',
    title: 'پیشخوان مدیریت',
    noindex: true,
    body,
    bodyClass: 'admin admin-dashboard',
  });
}

module.exports = { loginPage, dashboardPage, MENU };
