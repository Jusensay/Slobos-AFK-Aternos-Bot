'use strict';

const store = require('./store');
const ui = require('./ui');

const { esc, faNum, icon, sectionHead, emptyState, jalaliDate } = ui;

/* --------------------------------------------------------------- helpers */

function verifiedStats() {
  return store
    .all('stats')
    .filter((item) => item.verified && String(item.value || '').trim() !== '')
    .sort(store.sortItems);
}

function newsCard(article) {
  return `<article class="news-card" data-reveal data-tilt>
  <a class="news-card__link" href="/news/${esc(article.slug)}" aria-label="${esc(article.title)}">
    <div class="news-card__media">
      ${
        article.cover
          ? `<img src="${esc(article.cover)}" alt="${esc(article.coverAlt || article.title)}" loading="lazy" decoding="async">`
          : `<span class="news-card__placeholder">${icon('file')}</span>`
      }
      ${article.category ? `<span class="news-card__cat">${esc(article.category)}</span>` : ''}
    </div>
    <div class="news-card__body">
      <p class="news-card__meta">${icon('calendar')}<span>${jalaliDate(article.publishAt || article.createdAt)}</span></p>
      <h3 class="news-card__title">${esc(article.title)}</h3>
      <p class="news-card__text">${esc(article.summary || '')}</p>
      <span class="link-more">ادامه مطلب ${icon('arrow-left')}</span>
    </div>
  </a>
</article>`;
}

function featuredNewsCard(article) {
  return `<article class="featured-news" data-reveal>
  <a class="featured-news__link" href="/news/${esc(article.slug)}">
    <div class="featured-news__media">
      ${
        article.cover
          ? `<img src="${esc(article.cover)}" alt="${esc(article.coverAlt || article.title)}" loading="lazy" decoding="async">`
          : `<span class="news-card__placeholder">${icon('file')}</span>`
      }
    </div>
    <div class="featured-news__body">
      <p class="news-card__meta">${article.category ? `<span class="pill">${esc(article.category)}</span>` : ''}${icon('calendar')}<span>${jalaliDate(article.publishAt || article.createdAt)}</span></p>
      <h3>${esc(article.title)}</h3>
      <p>${esc(article.summary || '')}</p>
      <span class="link-more">مطالعه خبر ${icon('arrow-left')}</span>
    </div>
  </a>
</article>`;
}

/* -------------------------------------------------------------- sections */

function heroSection(settings, slides) {
  const dots =
    slides.length > 1
      ? `<div class="hero__dots" role="tablist" aria-label="تصاویر مدرسه">${slides
          .map(
            (slide, i) =>
              `<button role="tab" class="hero__dot${i === 0 ? ' is-active' : ''}" data-slide="${i}" data-image="${esc(
                slide.image
              )}" aria-label="تصویر ${faNum(i + 1)}"></button>`
          )
          .join('')}</div>`
      : '';
  return `<section class="hero" data-hero id="hero">
  <div class="hero__stage" data-hero-stage aria-hidden="true">
    <div class="hero__layer hero__sky" data-depth="2"></div>
    <div class="hero__layer hero__photo" data-depth="8"></div>
    <div class="hero__layer hero__foreground" data-depth="16"></div>
    <div class="hero__glow"></div>
    <div class="hero__scrim"></div>
    <div class="hero__vignette"></div>
  </div>
  <div class="container hero__inner">
    <div class="hero__content">
      <p class="hero__label" data-hero-line style="--d:0">${esc(settings.heroLabel)}</p>
      <h1 class="hero__title" data-hero-line style="--d:1">${esc(settings.heroTitle).replace(/\n/g, '<br>')}</h1>
      <p class="hero__subtitle" data-hero-line style="--d:2">${esc(settings.heroSubtitle)}</p>
      <p class="hero__text" data-hero-line style="--d:3">${esc(settings.heroText)}</p>
      <div class="hero__actions" data-hero-line style="--d:4">
        <a class="btn btn--outline-gold" href="${esc(settings.heroSecondaryHref || '/news')}">
          ${icon('calendar')}<span>${esc(settings.heroSecondaryLabel)}</span>
        </a>
        <a class="btn btn--gold" href="${esc(settings.heroPrimaryHref || '/about')}" data-magnetic>
          ${icon('book')}<span>${esc(settings.heroPrimaryLabel)}</span>
        </a>
      </div>
      ${dots}
    </div>
  </div>
  <a class="hero__scroll" href="#welcome" aria-label="رفتن به بخش بعدی">
    <span class="hero__scroll-line" aria-hidden="true"></span>
    <span class="hero__scroll-text">اسکرول کنید</span>
  </a>
</section>`;
}

function welcomeSection(settings) {
  return `<section class="welcome" id="welcome">
  <div class="welcome__ornament welcome__ornament--start" aria-hidden="true"></div>
  <div class="container welcome__inner">
    <span class="welcome__mark" data-reveal aria-hidden="true">
      <span class="welcome__book">${icon('book')}</span>
      <span class="welcome__laurel welcome__laurel--l"></span>
      <span class="welcome__laurel welcome__laurel--r"></span>
    </span>
    <h2 class="welcome__title" data-reveal>${esc(settings.welcomeTitle)}</h2>
    <span class="section-rule" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
    <p class="welcome__text" data-reveal>${esc(settings.welcomeText)}</p>
    <div class="welcome__actions" data-reveal>
      <a class="btn btn--navy" href="/about"><span>بیشتر درباره مدرسه</span>${icon('arrow-left')}</a>
      <a class="link-quiet" href="/contact">ارتباط با مدیریت مدرسه</a>
    </div>
  </div>
</section>`;
}

function cardsSection() {
  const cards = store.published('cards');
  if (!cards.length) return '';
  return `<section class="edu" id="education">
  <div class="container">
    <div class="edu__head" data-reveal>
      <div>
        <p class="eyebrow">مسیر یادگیری</p>
        <h2 class="section-title section-title--start">آموزش، پژوهش و نوآوری</h2>
      </div>
      <p class="edu__lead">چهار ستون اصلی تجربه آموزشی در دبیرستان سمپاد شهید بهشتی بهشهر.</p>
    </div>
    <div class="edu__grid">
      ${cards
        .map(
          (card, i) => `<article class="edu-card" data-tilt data-reveal style="--i:${i}">
        <a class="edu-card__link" href="${esc(card.href || '/education')}">
          <div class="edu-card__media">
            ${card.image ? `<img src="${esc(card.image)}" alt="${esc(card.title)}" loading="lazy" decoding="async">` : ''}
            <span class="edu-card__glow" aria-hidden="true"></span>
          </div>
          <span class="edu-card__badge" aria-hidden="true">${icon(card.icon || 'star')}</span>
          <div class="edu-card__body">
            <h3>${esc(card.title)}</h3>
            <p>${esc(card.text)}</p>
            <span class="link-more">مشاهده جزئیات ${icon('arrow-left')}</span>
          </div>
        </a>
      </article>`
        )
        .join('')}
    </div>
  </div>
</section>`;
}

function statsSection() {
  const stats = store.all('stats').sort(store.sortItems);
  const verified = verifiedStats();
  if (!stats.length) return '';
  const items = verified.length ? verified : stats.slice(0, 4);
  return `<section class="stats" id="stats">
  <div class="container">
    <ul class="stats__grid">
      ${items
        .map((stat, i) => {
          const value = verified.length ? `${faNum(stat.value)}${esc(stat.suffix || '')}` : '—';
          return `<li class="stat" data-reveal style="--i:${i}">
        <span class="stat__icon" aria-hidden="true">${icon(stat.icon || 'star')}</span>
        <span class="stat__value${verified.length ? '' : ' stat__value--pending'}"${verified.length ? ` data-counter="${esc(String(stat.value).replace(/[^0-9]/g, ''))}"` : ''}>${value}</span>
        <span class="stat__label">${esc(stat.label)}</span>
      </li>`;
        })
        .join('')}
    </ul>
    ${verified.length ? '' : '<p class="stats__note">آمار رسمی مدرسه پس از تأیید مدیریت منتشر می‌شود.</p>'}
  </div>
</section>`;
}

function storySection(settings) {
  const about = store.page('about');
  return `<section class="story" id="story">
  <div class="story__media" data-parallax-media aria-hidden="true">
    <img src="/assets/img/hero-building.webp" alt="" loading="lazy" decoding="async">
    <span class="story__frame"></span>
  </div>
  <div class="container story__inner">
    <div class="story__content">
      <p class="eyebrow" data-reveal>معرفی مدرسه</p>
      <h2 class="section-title section-title--start" data-reveal>خانه‌ای برای استعدادهای درخشان</h2>
      <span class="section-rule section-rule--start" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
      <p class="story__text" data-reveal>${esc(about.organization || settings.welcomeText)}</p>
      <ul class="story__links" data-reveal>
        <li><a href="/about">${icon('book')}<span>درباره مدرسه</span>${icon('arrow-left')}</a></li>
        <li><a href="/research">${icon('flask')}<span>پژوهش و نوآوری</span>${icon('arrow-left')}</a></li>
        <li><a href="/facilities">${icon('layers')}<span>امکانات مدرسه</span>${icon('arrow-left')}</a></li>
        <li><a href="/staff">${icon('users')}<span>کادر آموزشی و اجرایی</span>${icon('arrow-left')}</a></li>
      </ul>
    </div>
  </div>
</section>`;
}

function tourSection() {
  const images = store.published('gallery').slice(0, 6);
  if (!images.length) return '';
  return `<section class="tour" id="tour">
  <div class="container">
    ${sectionHead({
      eyebrow: 'گشتی در دبیرستان',
      title: 'گشتی در دبیرستان',
      text: 'نمایش تعاملی تصاویر مدرسه. مدل سه‌بعدی معماری و تصاویر پانوراما پس از تأیید مدیریت منتشر می‌شود.',
    })}
    <div class="tour__stage" data-tour>
      <div class="tour__rail" data-tour-rail>
        ${images
          .map(
            (img, i) => `<figure class="tour__item" data-tour-item style="--i:${i}">
          <img src="${esc(img.image)}" alt="${esc(img.caption || img.title)}" loading="lazy" decoding="async">
          <figcaption>
            <span class="tour__caption">${esc(img.title)}</span>
            ${img.illustrative ? '<span class="badge-soft">تصویر نمونه</span>' : ''}
          </figcaption>
        </figure>`
          )
          .join('')}
      </div>
      <div class="tour__controls">
        <button class="round-btn" data-tour-prev aria-label="تصویر قبلی">${icon('chevron-right')}</button>
        <span class="tour__hint">با کشیدن یا کلیدهای جهت‌دار جابه‌جا شوید</span>
        <button class="round-btn" data-tour-next aria-label="تصویر بعدی">${icon('chevron-left')}</button>
      </div>
    </div>
  </div>
</section>`;
}

function newsSection() {
  const items = store.published('news').slice(0, 4);
  return `<section class="news-home" id="news">
  <div class="container">
    <div class="section-head section-head--split" data-reveal>
      <div>
        <p class="eyebrow">اتاق خبر مدرسه</p>
        <h2 class="section-title section-title--start">آخرین اخبار و اطلاعیه‌های مدرسه</h2>
      </div>
      <a class="btn btn--ghost" href="/news"><span>همه اخبار</span>${icon('arrow-left')}</a>
    </div>
    ${
      items.length
        ? `<div class="news-home__grid">${featuredNewsCard(items[0])}<div class="news-home__side">${items
            .slice(1, 4)
            .map((item) => newsCard(item))
            .join('')}</div></div>`
        : emptyState({
            title: 'هنوز خبری منتشر نشده است',
            text: 'اخبار و اطلاعیه‌های رسمی مدرسه پس از انتشار توسط مدیریت، در همین بخش نمایش داده می‌شود.',
            actionLabel: 'صفحه اخبار',
            actionHref: '/news',
          })
    }
  </div>
</section>`;
}

function achievementsTeaser() {
  const items = store.published('achievements').slice(0, 3);
  return `<section class="honors-home" id="achievements">
  <div class="container">
    ${sectionHead({
      eyebrow: 'تالار افتخارات',
      title: 'افتخارآفرینان سمپاد بهشهر',
      text: 'دستاوردهای علمی، پژوهشی، فرهنگی و ورزشی دانش‌آموزان؛ تنها موارد تأییدشده منتشر می‌شود.',
      light: true,
    })}
    ${
      items.length
        ? `<ul class="honor-strip">${items
            .map(
              (item, i) => `<li class="honor-strip__item" data-reveal style="--i:${i}">
          <span class="honor-strip__medal" aria-hidden="true">${icon('medal')}</span>
          <span class="honor-strip__year">${esc(item.academicYear || '')}</span>
          <h3>${esc(item.title)}</h3>
          <p>${esc(item.category || '')}</p>
        </li>`
            )
            .join('')}</ul>`
        : `<p class="honors-home__note" data-reveal>فهرست افتخارات پس از تأیید و ثبت توسط مدیریت مدرسه در این بخش منتشر می‌شود.</p>`
    }
    <div class="honors-home__actions" data-reveal>
      <a class="btn btn--outline-gold" href="/achievements"><span>مشاهده تالار افتخارات</span>${icon('arrow-left')}</a>
    </div>
  </div>
</section>`;
}

function resourcesSection() {
  const resources = store.published('resources').slice(0, 3);
  const exams = store.published('exams').slice(0, 3);
  return `<section class="resources-home" id="resources">
  <div class="container resources-home__grid">
    <div class="resources-home__col">
      <p class="eyebrow" data-reveal>منابع آموزشی</p>
      <h2 class="section-title section-title--start" data-reveal>منابع، جزوات و برنامه‌های درسی</h2>
      <span class="section-rule section-rule--start" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
      ${
        resources.length
          ? `<ul class="resource-list">${resources
              .map(
                (item) => `<li data-reveal>
            <span class="resource-list__icon">${icon('file')}</span>
            <span class="resource-list__body">
              <strong>${esc(item.title)}</strong>
              <span>${esc([item.grade, item.subject, item.type].filter(Boolean).join(' · '))}</span>
            </span>
            ${item.fileUrl ? `<a class="round-btn round-btn--sm" href="${esc(item.fileUrl)}" target="_blank" rel="noopener" aria-label="دریافت فایل">${icon('download')}</a>` : ''}
          </li>`
              )
              .join('')}</ul>`
          : `<p class="muted-note" data-reveal>منابع آموزشی و جزوات پس از بارگذاری توسط کادر آموزشی در این بخش قرار می‌گیرد.</p>`
      }
      <a class="link-quiet" href="/education">همه منابع آموزشی ${icon('arrow-left')}</a>
    </div>
    <div class="resources-home__col resources-home__col--calendar">
      <div class="calendar-card" data-reveal>
        <div class="calendar-card__head">${icon('calendar')}<h3>برنامه امتحانات</h3></div>
        ${
          exams.length
            ? `<ul class="exam-list">${exams
                .map(
                  (exam) => `<li>
              <span class="exam-list__date">${jalaliDate(exam.date)}</span>
              <span class="exam-list__title">${esc(exam.title)}</span>
              <span class="exam-list__meta">${esc([exam.grade, exam.subject].filter(Boolean).join(' · '))}</span>
            </li>`
                )
                .join('')}</ul>`
            : `<p class="muted-note">برنامه امتحانات پس از اعلام رسمی مدرسه در این بخش منتشر می‌شود.</p>`
        }
        <a class="link-more" href="/education#exams">تقویم آموزشی کامل ${icon('arrow-left')}</a>
      </div>
    </div>
  </div>
</section>`;
}

function librarySection(settings) {
  const library = store.page('library');
  return `<section class="library-home" id="library">
  <div class="container library-home__inner">
    <div class="library-home__content">
      <p class="eyebrow" data-reveal>کتابخانه مدرسه</p>
      <h2 class="section-title section-title--start" data-reveal>کتابخانه دبیرستان سمپاد شهید بهشتی بهشهر</h2>
      <span class="section-rule section-rule--start" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
      <p class="library-home__text" data-reveal>${esc(library.intro)}</p>
      <div class="library-home__actions" data-reveal>
        ${
          settings.libraryUrl
            ? `<a class="btn btn--gold" href="${esc(settings.libraryUrl)}" target="_blank" rel="noopener">${icon('globe')}<span>ورود به سامانه کتابخانه</span></a>`
            : `<span class="btn btn--gold is-disabled" aria-disabled="true">${icon('globe')}<span>ورود به سامانه کتابخانه</span></span>
               <p class="muted-note">نشانی سامانه کتابخانه هنوز تنظیم نشده است.</p>`
        }
        <a class="btn btn--outline-navy" href="/library"><span>معرفی کتابخانه</span>${icon('arrow-left')}</a>
      </div>
    </div>
    <div class="library-home__visual" data-reveal aria-hidden="true">
      <img src="/assets/img/card-library.webp" alt="" loading="lazy" decoding="async">
      <span class="library-home__glow"></span>
    </div>
  </div>
</section>`;
}

function gallerySection() {
  const images = store.published('gallery').slice(0, 6);
  if (!images.length) return '';
  return `<section class="gallery-home" id="gallery">
  <div class="container">
    <div class="section-head section-head--split" data-reveal>
      <div>
        <p class="eyebrow">روایت تصویری</p>
        <h2 class="section-title section-title--start">روایت تصویری مدرسه</h2>
      </div>
      <a class="btn btn--ghost" href="/gallery"><span>گالری کامل</span>${icon('arrow-left')}</a>
    </div>
    <div class="masonry masonry--home">
      ${images
        .map(
          (img, i) => `<figure class="masonry__item" data-lightbox data-reveal style="--i:${i}">
        <button type="button" class="masonry__button" data-lightbox-open="${esc(img.image)}" data-lightbox-caption="${esc(img.caption || img.title)}">
          <img src="${esc(img.image)}" alt="${esc(img.caption || img.title)}" loading="lazy" decoding="async">
          <span class="masonry__overlay"><span>${esc(img.title)}</span></span>
        </button>
      </figure>`
        )
        .join('')}
    </div>
  </div>
</section>`;
}

function contactSection(settings) {
  const contact = settings.contact || {};
  return `<section class="contact-home" id="contact">
  <div class="container contact-home__grid">
    <div class="contact-home__intro">
      <p class="eyebrow eyebrow--gold" data-reveal>ارتباط با ما</p>
      <h2 class="section-title section-title--start section-title--light" data-reveal>با مدرسه در تماس باشید</h2>
      <span class="section-rule section-rule--start" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
      <p class="contact-home__text" data-reveal>پرسش، پیشنهاد یا درخواست خود را از طریق فرم روبه‌رو ارسال کنید. پیام شما به‌صورت امن در اختیار مدیریت مدرسه قرار می‌گیرد.</p>
      <ul class="contact-home__facts" data-reveal>
        ${
          contact.address
            ? `<li>${icon('pin')}<span>${esc(contact.address)}</span></li>`
            : `<li>${icon('pin')}<span>نشانی رسمی مدرسه در حال تأیید است.</span></li>`
        }
        ${
          contact.hours
            ? `<li>${icon('clock')}<span>${esc(contact.hours)}</span></li>`
            : `<li>${icon('clock')}<span>ساعات پاسخ‌گویی پس از تأیید اعلام می‌شود.</span></li>`
        }
        <li>${icon('shield')}<span>اطلاعات شما فقط برای پاسخ‌گویی استفاده می‌شود.</span></li>
      </ul>
    </div>
    <form class="contact-form" data-contact-form novalidate data-reveal>
      <div class="field">
        <label for="c-name">نام و نام خانوادگی</label>
        <input id="c-name" name="name" type="text" required autocomplete="name" placeholder="نام کامل شما">
      </div>
      <div class="field">
        <label for="c-contact">راه ارتباطی (تلفن یا رایانامه)</label>
        <input id="c-contact" name="contact" type="text" required autocomplete="email" placeholder="برای پاسخ‌گویی">
      </div>
      <div class="field">
        <label for="c-subject">موضوع پیام</label>
        <input id="c-subject" name="subject" type="text" required placeholder="موضوع پیام">
      </div>
      <div class="field">
        <label for="c-message">متن پیام</label>
        <textarea id="c-message" name="message" rows="5" required placeholder="متن پیام خود را بنویسید…"></textarea>
      </div>
      <input class="honeypot" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn btn--gold btn--block" type="submit"><span>ارسال پیام</span>${icon('send')}</button>
      <p class="form-status" data-form-status role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`;
}

/* ------------------------------------------------------------------ page */

function homePage({ settings, user }) {
  const slides = store.published('slides');
  const body = [
    heroSection(settings, slides),
    welcomeSection(settings),
    cardsSection(),
    statsSection(),
    storySection(settings),
    tourSection(),
    newsSection(),
    achievementsTeaser(),
    resourcesSection(),
    librarySection(settings),
    gallerySection(),
    contactSection(settings),
  ].join('');

  return ui.layout({
    settings,
    user,
    active: '/',
    body,
    bodyClass: 'page-home',
    intro: Boolean(settings.introEnabled),
  });
}

module.exports = { homePage, newsCard, featuredNewsCard, verifiedStats };
