'use strict';

const store = require('./store');

/* ------------------------------------------------------------------ utils */

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];

function faNum(value) {
  return String(value == null ? '' : value).replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)]);
}

function faDigitsToLatin(value) {
  return String(value == null ? '' : value).replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)));
}

/* --------------------------------------------------------- jalali calendar */

function div(a, b) {
  return ~~(a / b);
}

function mod(a, b) {
  return a - ~~(a / b) * b;
}

function jalCal(jy, withoutLeap) {
  const breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210, 1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
  const bl = breaks.length;
  const gy = jy + 621;
  let leapJ = -14;
  let jp = breaks[0];
  let jump = 0;
  for (let i = 1; i < bl; i += 1) {
    const jm = breaks[i];
    jump = jm - jp;
    if (jy < jm) break;
    leapJ = leapJ + div(jump, 33) * 8 + div(jump % 33, 4);
    jp = jm;
  }
  let n = jy - jp;
  leapJ = leapJ + div(n, 33) * 8 + div((n % 33) + 3, 4);
  if (jump % 33 === 4 && jump - n === 4) leapJ += 1;
  const leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
  const march = 20 + leapJ - leapG;
  let leap = 0;
  if (!withoutLeap) {
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
  }
  return { leap, gy, march };
}

function g2d(gy, gm, gd) {
  const d =
    div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
    div(153 * ((gm + 9) % 12) + 2, 5) +
    gd -
    34840408;
  return d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
}

function d2g(jdn) {
  let j = 4 * jdn + 139361631;
  j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
  const i = div((j % 1461), 4) * 5 + 308;
  const gd = div((i % 153), 5) + 1;
  const gm = (div(i, 153) % 12) + 1;
  const gy = div(j, 1461) - 100100 + div(8 - gm, 6);
  return { gy, gm, gd };
}

function toJalali(gy, gm, gd) {
  return jdnToJalali(g2d(gy, gm, gd));
}

function jdnToJalali(jdn) {
  const { gy } = d2g(jdn);
  let jy = gy - 621;
  const r = jalCal(jy, false);
  const jdn1f = g2d(gy, 3, r.march);
  let k = jdn - jdn1f;
  let jm;
  let jd;
  if (k >= 0) {
    if (k <= 185) {
      jm = 1 + div(k, 31);
      jd = mod(k, 31) + 1;
      return { jy, jm, jd };
    }
    k -= 186;
  } else {
    jy -= 1;
    k += 179;
    if (r.leap === 1) k += 1;
  }
  jm = 7 + div(k, 30);
  jd = mod(k, 30) + 1;
  return { jy, jm, jd };
}

function j2d(jy, jm, jd) {
  const r = jalCal(jy, true);
  return g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
}

const JALALI_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

function jalaliDate(input, options = {}) {
  if (!input) return '';
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return '';
  const { jy, jm, jd } = toJalali(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
  if (options.numeric) return faNum(`${jy}/${String(jm).padStart(2, '0')}/${String(jd).padStart(2, '0')}`);
  return faNum(`${jd} ${JALALI_MONTHS[jm - 1]} ${jy}`);
}

function jalaliYear(input) {
  const date = input ? new Date(input) : new Date();
  return faNum(toJalali(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate()).jy);
}

/* ---------------------------------------------------------------- icons */

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  sun: '<circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M19.1 4.9l-1.7 1.7M6.6 17.4l-1.7 1.7"/>',
  moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H19v3H6.5A2.5 2.5 0 0 1 4 20.5z"/>',
  graduation: '<path d="m3 9 9-4 9 4-9 4z"/><path d="M7 11.2V16c0 1.7 2.2 3 5 3s5-1.3 5-3v-4.8"/><path d="M21 9v5"/>',
  flask: '<path d="M9 3h6M10 3v5.2L5.4 17A2.4 2.4 0 0 0 7.5 21h9a2.4 2.4 0 0 0 2.1-4L14 8.2V3"/><path d="M7.4 15h9.2"/>',
  trophy: '<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 5.5H5.5A2.5 2.5 0 0 0 8 10M16 5.5h2.5A2.5 2.5 0 0 1 16 10"/><path d="M12 13v3.5M9 20h6M10 20l.5-3.5h3l.5 3.5"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19.5c.6-3 2.8-4.6 5.5-4.6s4.9 1.6 5.5 4.6"/><path d="M16 5.4a3.2 3.2 0 0 1 0 6M17.6 15.2c2 .5 3.2 2.1 3.6 4.3"/>',
  teacher: '<circle cx="12" cy="7" r="3.4"/><path d="M5 20c.7-3.4 3.5-5.2 7-5.2s6.3 1.8 7 5.2"/><path d="M4 4.5h3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3.5V6M16 3.5V6"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m14 6-6 6 6 6"/>',
  'chevron-right': '<path d="m10 6 6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  'arrow-up': '<path d="M12 19V5M6 11l6-6 6 6"/>',
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>',
  phone: '<path d="M6.2 3.5h3l1.4 4-2 1.4a11 11 0 0 0 5.5 5.5l1.4-2 4 1.4v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.2 5.7a2 2 0 0 1 2-2.2z"/>',
  pin: '<path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/>',
  download: '<path d="M12 4v10M8 10.5l4 4 4-4"/><path d="M4.5 19.5h15"/>',
  file: '<path d="M13.5 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9z"/><path d="M13.5 3.5V9H19"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m4 17 5-4.5 4.5 4 3-2.5 3.5 3"/>',
  medal: '<circle cx="12" cy="14.5" r="5"/><path d="M12 12.4l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/><path d="M8 4h8l-1.6 4.6M8 4l1.6 4.6"/>',
  star: '<path d="m12 3.5 2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.9l6-.8z"/>',
  quote: '<path d="M9.5 6.5C6.5 8 5 10.4 5 13.5c0 2.4 1.3 4 3.3 4 1.8 0 3-1.2 3-2.9 0-1.6-1-2.7-2.5-2.7-.3 0-.6 0-.8.1.3-1.5 1.4-2.8 3-3.7z"/><path d="M19.5 6.5C16.5 8 15 10.4 15 13.5c0 2.4 1.3 4 3.3 4 1.8 0 3-1.2 3-2.9 0-1.6-1-2.7-2.5-2.7-.3 0-.6 0-.8.1.3-1.5 1.4-2.8 3-3.7z"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3.5 12.5 8.5 4.7 8.5-4.7"/><path d="m3.5 16.8 8.5 4.7 8.5-4.7"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  edit: '<path d="M4 20h4L19 9a2.1 2.1 0 0 0-3-3L5 17z"/><path d="M14.5 6.5 17.5 9.5"/>',
  trash: '<path d="M4.5 7h15M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/><path d="M10.5 10.5v6M13.5 10.5v6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  logout: '<path d="M14 5.5H6.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2H14"/><path d="M17 8.5 20.5 12 17 15.5M10 12h10"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14.5v4a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.4 3.8 5.3 3.8 8.5s-1.3 6.1-3.8 8.5c-2.5-2.4-3.8-5.3-3.8-8.5S9.5 5.9 12 3.5z"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.4"/><rect x="13" y="4" width="7" height="7" rx="1.4"/><rect x="4" y="13" width="7" height="7" rx="1.4"/><rect x="13" y="13" width="7" height="7" rx="1.4"/>',
  filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
  play: '<path d="M9 6.5v11l9-5.5z"/>',
  send: '<path d="m4 12 16-8-6 16-3.2-6.4z"/><path d="M10.8 13.6 20 4"/>',
  shield: '<path d="M12 3.5 5 6v6c0 4.3 2.9 7.6 7 8.5 4.1-.9 7-4.2 7-8.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-3.6-3.6M8.5 11h5M11 8.5v5"/>',
};

function icon(name, className = '') {
  const path = ICONS[name] || ICONS.star;
  return `<svg class="ico ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${path}</svg>`;
}

/* ------------------------------------------------------------- navigation */

const NAV = [
  { label: 'صفحه اصلی', href: '/' },
  {
    label: 'درباره مدرسه',
    href: '/about',
    children: [
      { label: 'معرفی مدرسه', href: '/about' },
      { label: 'امکانات مدرسه', href: '/facilities' },
      { label: 'کادر آموزشی', href: '/staff' },
      { label: 'پذیرش و ثبت‌نام', href: '/admissions' },
    ],
  },
  {
    label: 'آموزش',
    href: '/education',
    children: [
      { label: 'منابع آموزشی', href: '/education' },
      { label: 'برنامه امتحانات', href: '/education#exams' },
      { label: 'کتابخانه', href: '/library' },
    ],
  },
  { label: 'پژوهش و نوآوری', href: '/research' },
  { label: 'افتخارات', href: '/achievements' },
  { label: 'اخبار و اطلاعیه‌ها', href: '/news' },
  { label: 'گالری تصاویر', href: '/gallery' },
  { label: 'ارتباط با ما', href: '/contact' },
];

function navLink(item, active) {
  const isActive = active === item.href || (item.href !== '/' && active && active.startsWith(item.href));
  if (!item.children) {
    return `<li class="nav-item"><a class="nav-link${isActive ? ' is-active' : ''}" href="${esc(item.href)}"${
      isActive ? ' aria-current="page"' : ''
    }>${esc(item.label)}</a></li>`;
  }
  return `<li class="nav-item has-menu">
    <a class="nav-link${isActive ? ' is-active' : ''}" href="${esc(item.href)}"${
      isActive ? ' aria-current="page"' : ''
    }>${esc(item.label)}${icon('chevron', 'nav-caret')}</a>
    <ul class="nav-sub">${item.children
      .map((child) => `<li><a href="${esc(child.href)}">${esc(child.label)}</a></li>`)
      .join('')}</ul>
  </li>`;
}

function header({ settings, active, user }) {
  const right = NAV.slice(0, 4);
  const left = NAV.slice(4);
  return `<header class="site-header" data-header>
  <div class="header-bar">
    <button class="icon-btn only-mobile" data-menu-open aria-label="باز کردن منو" aria-expanded="false">
      ${icon('menu')}
    </button>
    <nav class="nav nav--start" aria-label="ناوبری اصلی">
      <ul>${right.map((item) => navLink(item, active)).join('')}</ul>
    </nav>
    <a class="brand" href="/" aria-label="${esc(settings.schoolName)} — صفحه اصلی">
      <span class="brand-mark" role="img" aria-hidden="true"></span>
      <span class="brand-text">
        <span class="brand-title">${esc(settings.shortName || settings.schoolName)}</span>
        <span class="brand-sub">${esc(settings.org)}</span>
      </span>
    </a>
    <nav class="nav nav--end" aria-label="ناوبری تکمیلی">
      <ul>${left.map((item) => navLink(item, active)).join('')}</ul>
    </nav>
    <div class="header-actions">
      <button class="icon-btn theme-toggle" data-theme-toggle aria-label="تغییر پوسته روشن و تاریک">
        <span class="theme-icon theme-icon--sun">${icon('sun')}</span>
        <span class="theme-icon theme-icon--moon">${icon('moon')}</span>
      </button>
      <button class="icon-btn" data-search-open aria-label="جستجو در سایت">${icon('search')}</button>
      ${
        user
          ? `<a class="icon-btn" href="/admin" aria-label="پیشخوان مدیریت">${icon('grid')}</a>`
          : ''
      }
    </div>
  </div>
</header>
<div class="mobile-menu" data-mobile-menu hidden>
  <div class="mobile-menu__head">
    <span class="mobile-menu__title">${esc(settings.shortName || settings.schoolName)}</span>
    <button class="icon-btn" data-menu-close aria-label="بستن منو">${icon('close')}</button>
  </div>
  <nav aria-label="ناوبری موبایل">
    <ul class="mobile-menu__list">
      ${NAV.map(
        (item, i) => `<li style="--i:${i}">
          <a href="${esc(item.href)}">${esc(item.label)}${icon('arrow-left', 'mobile-menu__arrow')}</a>
          ${
            item.children
              ? `<ul class="mobile-menu__sub">${item.children
                  .map((child) => `<li><a href="${esc(child.href)}">${esc(child.label)}</a></li>`)
                  .join('')}</ul>`
              : ''
          }
        </li>`
      ).join('')}
    </ul>
  </nav>
  <div class="mobile-menu__foot">
    <a class="btn btn--gold" href="/contact">${icon('mail')}<span>ارتباط با ما</span></a>
  </div>
</div>`;
}

function searchOverlay() {
  return `<div class="search-overlay" data-search-overlay hidden>
  <div class="search-overlay__inner">
    <div class="search-overlay__head">
      <span class="search-overlay__label">جستجو در وب‌سایت مدرسه</span>
      <button class="icon-btn" data-search-close aria-label="بستن جستجو">${icon('close')}</button>
    </div>
    <form class="search-form" role="search" data-search-form action="/search" method="get">
      ${icon('search', 'search-form__icon')}
      <input type="search" name="q" placeholder="جستجو در اخبار، اطلاعیه‌ها، منابع و افتخارات…" autocomplete="off" aria-label="عبارت جستجو" data-search-input>
    </form>
    <div class="search-results" data-search-results aria-live="polite"></div>
    <div class="search-overlay__hint">با کلید <kbd>Esc</kbd> ببندید · با <kbd>↑</kbd> و <kbd>↓</kbd> جابه‌جا شوید</div>
  </div>
</div>`;
}

function footer({ settings, user }) {
  const year = jalaliYear();
  const contact = settings.contact || {};
  const hasContact = Boolean(contact.address || contact.phone || contact.email);
  const social = Array.isArray(settings.social) ? settings.social.filter((item) => item && item.url) : [];
  return `<footer class="site-footer">
  <div class="footer-ornament" aria-hidden="true"></div>
  <div class="container footer-grid">
    <div class="footer-brand">
      <span class="brand-mark brand-mark--footer" aria-hidden="true"></span>
      <h2 class="footer-title">${esc(settings.schoolName)}</h2>
      <p class="footer-org">${esc(settings.org)}</p>
      <p class="footer-slogan">«${esc(settings.slogan)}»</p>
    </div>
    <nav class="footer-col" aria-label="دسترسی سریع">
      <h3>دسترسی سریع</h3>
      <ul>
        <li><a href="/">صفحه اصلی</a></li>
        <li><a href="/about">درباره مدرسه</a></li>
        <li><a href="/achievements">تالار افتخارات</a></li>
        <li><a href="/news">اخبار و اطلاعیه‌ها</a></li>
        <li><a href="/gallery">گالری تصاویر</a></li>
      </ul>
    </nav>
    <nav class="footer-col" aria-label="منابع آموزشی">
      <h3>آموزش و پژوهش</h3>
      <ul>
        <li><a href="/education">منابع آموزشی</a></li>
        <li><a href="/education#exams">برنامه امتحانات</a></li>
        <li><a href="/library">کتابخانه مدرسه</a></li>
        <li><a href="/research">پژوهش و نوآوری</a></li>
        <li><a href="/admissions">پذیرش و ثبت‌نام</a></li>
      </ul>
    </nav>
    <div class="footer-col footer-contact">
      <h3>ارتباط با مدرسه</h3>
      ${
        hasContact
          ? `<ul>
              ${contact.address ? `<li>${icon('pin')}<span>${esc(contact.address)}</span></li>` : ''}
              ${contact.phone ? `<li>${icon('phone')}<a href="tel:${esc(faDigitsToLatin(contact.phone).replace(/\s/g, ''))}">${esc(faNum(contact.phone))}</a></li>` : ''}
              ${contact.email ? `<li>${icon('mail')}<a href="mailto:${esc(contact.email)}">${esc(contact.email)}</a></li>` : ''}
              ${contact.hours ? `<li>${icon('clock')}<span>${esc(contact.hours)}</span></li>` : ''}
            </ul>`
          : `<p class="footer-note">اطلاعات تماس رسمی مدرسه در حال تأیید است و پس از ثبت در بخش مدیریت، در اینجا نمایش داده می‌شود.</p>`
      }
      <a class="footer-link-more" href="/contact">ارسال پیام به مدرسه ${icon('arrow-left')}</a>
      ${
        social.length
          ? `<ul class="footer-social">${social
              .map(
                (item) =>
                  `<li><a href="${esc(item.url)}" rel="noopener noreferrer" target="_blank">${esc(item.label || item.url)}</a></li>`
              )
              .join('')}</ul>`
          : ''
      }
    </div>
  </div>
  <div class="container footer-bottom">
    <p>تمامی حقوق این وب‌سایت متعلق به ${esc(settings.schoolName)} است.</p>
    <p class="footer-year">سال تحصیلی ${year} · ${esc(settings.slogan)}</p>
    <a class="footer-admin" href="${user ? '/admin' : '/admin/login'}">${user ? 'پیشخوان مدیریت' : 'ورود مدیریت'}</a>
  </div>
  <button class="back-to-top" data-back-to-top aria-label="بازگشت به بالای صفحه">${icon('arrow-up')}</button>
</footer>`;
}

/* ----------------------------------------------------------------- layout */

function layout({
  settings,
  active = '/',
  user = null,
  title,
  description,
  canonical = '',
  body,
  bodyClass = '',
  intro = false,
  noindex = false,
}) {
  const pageTitle = title ? `${title} | ${settings.schoolName}` : settings.seoTitle || settings.schoolName;
  const pageDescription = description || settings.seoDescription || '';
  const isAdmin = String(bodyClass).indexOf('admin') === 0;
  const solidHeader = isAdmin || ['/search', '/404', '/500'].includes(active);
  const themeScript = `(function(){try{var s=localStorage.getItem('sampad-theme');var d=document.documentElement;var t=s||(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');d.setAttribute('data-theme',t);}catch(e){}})();`;
  return `<!doctype html>
<html lang="fa" dir="rtl" data-theme="${esc(settings.defaultTheme || 'light')}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(pageDescription)}">
${settings.seoKeywords ? `<meta name="keywords" content="${esc(settings.seoKeywords)}">` : ''}
<meta name="robots" content="${noindex ? 'noindex, nofollow' : 'index, follow'}">
${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${esc(settings.schoolName)}">
<meta property="og:title" content="${esc(pageTitle)}">
<meta property="og:description" content="${esc(pageDescription)}">
<meta property="og:image" content="/assets/img/hero-building.webp">
<meta property="og:locale" content="fa_IR">
<meta name="theme-color" content="#101C2C">
<link rel="icon" href="/assets/img/emblem.png" type="image/png">
<link rel="preload" href="/assets/fonts/Vazirmatn-Regular.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/Vazirmatn-Bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/main.css">
<script>${themeScript}</script>
<script type="application/ld+json">${JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'HighSchool',
    name: settings.schoolName,
    alternateName: 'Shahid Beheshti SAMPAD High School',
    description: pageDescription,
    address: settings.contact && settings.contact.address ? { '@type': 'PostalAddress', streetAddress: settings.contact.address, addressCountry: 'IR' } : undefined,
    telephone: settings.contact && settings.contact.phone ? settings.contact.phone : undefined,
  })}</script>
</head>
<body class="${esc(bodyClass)}" data-page="${esc(active)}"${solidHeader ? ' data-header-solid="true"' : ''}>
<div class="page-veil" data-page-veil aria-hidden="true"></div>
${
  intro
    ? `<div class="intro" data-intro aria-hidden="true">
  <div class="intro__glow"></div>
  <div class="intro__mark"><span class="brand-mark brand-mark--intro"></span><span class="intro__sweep"></span></div>
  <p class="intro__title">${esc(settings.schoolName)}</p>
  <p class="intro__slogan">${esc(settings.slogan)}</p>
  <button class="intro__skip" type="button" data-intro-skip>ورود به وب‌سایت</button>
</div>`
    : ''
}
${isAdmin ? '' : '<div class="scroll-progress" data-scroll-progress aria-hidden="true"></div>'}
${isAdmin ? '' : header({ settings, active, user })}
<main id="main">${body}</main>
${isAdmin ? '' : footer({ settings, user })}
${isAdmin ? '' : searchOverlay()}
<script src="/assets/js/site.js" defer></script>
${active === '/' ? '<script src="/assets/js/hero-scrub.js" defer></script>' : ''}
${isAdmin ? '<script src="/assets/js/admin.js" defer></script>' : ''}
</body>
</html>`;
}

/* ------------------------------------------------------------ components */

function sectionHead({ eyebrow, title, text, align = 'center', light = false }) {
  return `<div class="section-head section-head--${align}${light ? ' section-head--light' : ''}" data-reveal>
  ${eyebrow ? `<p class="eyebrow">${esc(eyebrow)}</p>` : ''}
  <h2 class="section-title">${esc(title)}</h2>
  <span class="section-rule" aria-hidden="true"><i></i><b></b><i></i></span>
  ${text ? `<p class="section-text">${esc(text)}</p>` : ''}
</div>`;
}

function emptyState({ title, text, actionLabel, actionHref }) {
  return `<div class="empty-state" data-reveal>
  <span class="empty-state__mark" aria-hidden="true">${icon('layers')}</span>
  <h3>${esc(title)}</h3>
  <p>${esc(text)}</p>
  ${actionHref ? `<a class="btn btn--ghost" href="${esc(actionHref)}"><span>${esc(actionLabel)}</span>${icon('arrow-left')}</a>` : ''}
</div>`;
}

function pageHero({ eyebrow, title, text, image }) {
  return `<section class="page-hero">
  ${image ? `<div class="page-hero__media" style="background-image:url('${esc(image)}')" aria-hidden="true"></div>` : ''}
  <div class="page-hero__scrim" aria-hidden="true"></div>
  <div class="container page-hero__inner">
    ${eyebrow ? `<p class="eyebrow eyebrow--gold">${esc(eyebrow)}</p>` : ''}
    <h1 class="page-hero__title">${esc(title)}</h1>
    <span class="section-rule section-rule--start" aria-hidden="true"><i></i><b></b><i></i></span>
    ${text ? `<p class="page-hero__text">${esc(text)}</p>` : ''}
  </div>
</section>`;
}

function breadcrumbs(items) {
  return `<nav class="breadcrumbs" aria-label="مسیر صفحه"><div class="container"><ol>
  <li><a href="/">صفحه اصلی</a></li>
  ${items.map((item, i) => (i === items.length - 1 ? `<li aria-current="page">${esc(item.label)}</li>` : `<li><a href="${esc(item.href)}">${esc(item.label)}</a></li>`)).join('')}
</ol></div></nav>`;
}

module.exports = {
  esc,
  faNum,
  faDigitsToLatin,
  jalaliDate,
  jalaliYear,
  toJalali,
  icon,
  layout,
  header,
  footer,
  searchOverlay,
  sectionHead,
  emptyState,
  pageHero,
  breadcrumbs,
  NAV,
};
