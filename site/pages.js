'use strict';

const store = require('./store');
const ui = require('./ui');
const { newsCard, featuredNewsCard } = require('./home');

const { esc, faNum, icon, sectionHead, emptyState, pageHero, breadcrumbs, jalaliDate, jalaliYear } = ui;

const NEWS_CATEGORIES = [
  'اخبار مدرسه',
  'اطلاعیه‌های آموزشی',
  'برنامه امتحانات',
  'رویدادهای علمی',
  'فعالیت‌های فرهنگی',
  'اطلاعیه‌های اولیا',
  'افتخارات دانش‌آموزان',
];

const ACHIEVEMENT_CATEGORIES = [
  'المپیادهای علمی',
  'جشنواره‌های پژوهشی',
  'مسابقات علمی',
  'افتخارات تحصیلی',
  'افتخارات فرهنگی',
  'افتخارات ورزشی',
];

const GALLERY_CATEGORIES = [
  'ساختمان مدرسه',
  'فضای آموزشی',
  'کتابخانه',
  'آزمایشگاه‌ها',
  'مراسم مدرسه',
  'فعالیت‌های علمی',
  'فعالیت‌های فرهنگی',
  'فعالیت‌های ورزشی',
];

const STAFF_ROLES = ['مدیریت مدرسه', 'معاونان', 'دبیران', 'مشاوران', 'کادر اجرایی'];

const RESOURCE_TYPES = ['جزوه آموزشی', 'نمونه سؤال', 'منبع مطالعاتی', 'فایل PDF', 'برنامه هفتگی', 'اطلاعیه درسی'];

function filterBar({ items, allLabel = 'همه', target, extra = '' }) {
  return `<div class="filter-bar" data-filter-group="${esc(target)}" role="group" aria-label="فیلتر">
  <button type="button" class="chip is-active" data-filter="all">${esc(allLabel)}</button>
  ${items.map((item) => `<button type="button" class="chip" data-filter="${esc(item)}">${esc(item)}</button>`).join('')}
  ${extra}
</div>`;
}

function lightboxMarkup() {
  return `<div class="lightbox" data-lightbox-modal hidden role="dialog" aria-modal="true" aria-label="نمایش تصویر">
  <button class="lightbox__close" data-lightbox-close aria-label="بستن">${icon('close')}</button>
  <button class="lightbox__nav lightbox__nav--prev" data-lightbox-prev aria-label="تصویر قبلی">${icon('chevron-right')}</button>
  <figure class="lightbox__figure">
    <img data-lightbox-img alt="">
    <figcaption data-lightbox-caption></figcaption>
  </figure>
  <button class="lightbox__nav lightbox__nav--next" data-lightbox-next aria-label="تصویر بعدی">${icon('chevron-left')}</button>
</div>`;
}

/* ------------------------------------------------------------------ about */

function aboutPage({ settings, user }) {
  const page = store.page('about');
  const blocks = [
    ['mission', 'رسالت آموزشی', 'shield'],
    ['values', 'ارزش‌ها', 'star'],
    ['vision', 'اهداف و چشم‌انداز', 'globe'],
    ['history', 'تاریخچه مدرسه', 'clock'],
  ].filter(([key]) => String(page[key] || '').trim());
  const facilities = store.published('facilities').slice(0, 3);

  const body = `
${pageHero({
    eyebrow: 'درباره مدرسه',
    title: 'درباره دبیرستان سمپاد شهید بهشتی بهشهر',
    text: 'هویت، رسالت و مسیر آموزشی مدرسه',
    image: '/assets/img/hero-building.webp',
  })}
${breadcrumbs([{ label: 'درباره مدرسه' }])}
<section class="split-section">
  <div class="container split-section__grid">
    <div class="split-section__media" data-reveal>
      <img src="/assets/img/hero-building.webp" alt="نمای ساختمان دبیرستان سمپاد شهید بهشتی بهشهر" loading="lazy" decoding="async">
      <span class="split-section__frame" aria-hidden="true"></span>
    </div>
    <div class="split-section__content">
      <p class="eyebrow" data-reveal>معرفی مدرسه</p>
      <h2 class="section-title section-title--start" data-reveal>${esc(settings.schoolName)}</h2>
      <span class="section-rule section-rule--start" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
      <p class="editorial" data-reveal>${esc(page.intro || settings.welcomeText)}</p>
      ${page.organization ? `<p class="editorial" data-reveal>${esc(page.organization)}</p>` : ''}
    </div>
  </div>
</section>
${
    blocks.length
      ? `<section class="value-blocks"><div class="container value-blocks__grid">${blocks
          .map(
            ([key, label, ico]) => `<article class="value-card" data-reveal>
        <span class="value-card__icon" aria-hidden="true">${icon(ico)}</span>
        <h3>${esc(label)}</h3>
        <p>${esc(page[key])}</p>
      </article>`
          )
          .join('')}</div></section>`
      : ''
  }
${
    page.principalText
      ? `<section class="principal"><div class="container principal__inner">
    ${page.principalPhoto ? `<img class="principal__photo" src="${esc(page.principalPhoto)}" alt="تصویر ${esc(settings.principalName || 'مدیر مدرسه')}" loading="lazy">` : `<span class="principal__quote" aria-hidden="true">${icon('quote')}</span>`}
    <blockquote>
      <p>${esc(page.principalText)}</p>
      <footer><strong>${esc(settings.principalName || 'مدیر مدرسه')}</strong><span>${esc(settings.principalRole || '')}</span></footer>
    </blockquote>
  </div></section>`
      : ''
  }
${
    facilities.length
      ? `<section class="section"><div class="container">${sectionHead({
          eyebrow: 'امکانات',
          title: 'امکانات مدرسه',
        })}<div class="card-grid">${facilities
          .map(
            (item) => `<article class="plain-card" data-reveal>
        ${item.image ? `<img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy">` : ''}
        <h3>${esc(item.title)}</h3><p>${esc(item.description || '')}</p>
      </article>`
          )
          .join('')}</div></div></section>`
      : ''
  }
<section class="cta-band">
  <div class="container cta-band__inner">
    <div><h2>آشنایی با مسیر آموزشی مدرسه</h2><p>منابع آموزشی، برنامه‌های درسی و افتخارات دانش‌آموزان.</p></div>
    <div class="cta-band__actions">
      <a class="btn btn--gold" href="/education"><span>آموزش و منابع</span>${icon('arrow-left')}</a>
      <a class="btn btn--outline-gold" href="/achievements"><span>تالار افتخارات</span>${icon('arrow-left')}</a>
    </div>
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/about',
    title: 'درباره مدرسه',
    description: page.intro || settings.seoDescription,
    body,
    bodyClass: 'page-about',
  });
}

/* -------------------------------------------------------------- education */

function educationPage({ settings, user }) {
  const resources = store.published('resources');
  const exams = store.published('exams');
  const grades = [...new Set(resources.map((r) => r.grade).filter(Boolean))];
  const subjects = [...new Set(resources.map((r) => r.subject).filter(Boolean))];
  const years = [...new Set(resources.map((r) => r.year).filter(Boolean))];

  const body = `
${pageHero({
    eyebrow: 'آموزش',
    title: 'آموزش، منابع و برنامه‌های درسی',
    text: 'دسترسی به جزوات، نمونه سؤال‌ها، برنامه هفتگی و تقویم امتحانات مدرسه',
    image: '/assets/img/card-classroom.webp',
  })}
${breadcrumbs([{ label: 'آموزش' }])}
<section class="section">
  <div class="container">
    ${sectionHead({ eyebrow: 'منابع آموزشی', title: 'منابع، جزوات و نمونه سؤال‌ها', text: 'فایل‌ها پس از تأیید کادر آموزشی منتشر می‌شوند.' })}
    ${
      resources.length
        ? `<div class="filter-panel" data-resource-filters>
      <label class="filter-select"><span>پایه تحصیلی</span><select data-filter-select="grade"><option value="all">همه</option>${grades
        .map((g) => `<option value="${esc(g)}">${esc(g)}</option>`)
        .join('')}</select></label>
      <label class="filter-select"><span>درس</span><select data-filter-select="subject"><option value="all">همه</option>${subjects
        .map((g) => `<option value="${esc(g)}">${esc(g)}</option>`)
        .join('')}</select></label>
      <label class="filter-select"><span>سال تحصیلی</span><select data-filter-select="year"><option value="all">همه</option>${years
        .map((g) => `<option value="${esc(g)}">${esc(g)}</option>`)
        .join('')}</select></label>
      <label class="filter-select"><span>نوع فایل</span><select data-filter-select="type"><option value="all">همه</option>${RESOURCE_TYPES.map(
        (g) => `<option value="${esc(g)}">${esc(g)}</option>`
      ).join('')}</select></label>
      <label class="filter-search">${icon('search')}<input type="search" placeholder="جستجوی عنوان…" data-filter-search aria-label="جستجوی منابع"></label>
    </div>
    <ul class="resource-table" data-resource-list>
      ${resources
        .map(
          (item) => `<li class="resource-row" data-reveal
        data-grade="${esc(item.grade || '')}" data-subject="${esc(item.subject || '')}"
        data-year="${esc(item.year || '')}" data-type="${esc(item.type || '')}">
        <span class="resource-row__icon">${icon('file')}</span>
        <div class="resource-row__main">
          <strong>${esc(item.title)}</strong>
          <span class="resource-row__meta">${esc([item.type, item.grade, item.subject, item.year].filter(Boolean).join(' · '))}</span>
          ${item.description ? `<p>${esc(item.description)}</p>` : ''}
        </div>
        <div class="resource-row__actions">
          ${item.fileUrl ? `<a class="btn btn--sm btn--ghost" href="${esc(item.fileUrl)}" target="_blank" rel="noopener">${icon('download')}<span>دریافت</span></a>` : ''}
          ${item.externalUrl ? `<a class="btn btn--sm btn--ghost" href="${esc(item.externalUrl)}" target="_blank" rel="noopener">${icon('external')}<span>مشاهده</span></a>` : ''}
        </div>
      </li>`
        )
        .join('')}
    </ul>
    <p class="muted-note" data-resource-empty hidden>موردی با این فیلترها یافت نشد.</p>`
        : emptyState({
            title: 'منابع آموزشی هنوز منتشر نشده است',
            text: 'جزوات، نمونه سؤال‌ها و برنامه‌های هفتگی پس از بارگذاری توسط کادر آموزشی در این بخش قرار می‌گیرد.',
            actionLabel: 'کتابخانه مدرسه',
            actionHref: '/library',
          })
    }
  </div>
</section>
<section class="section section--tint" id="exams">
  <div class="container">
    ${sectionHead({ eyebrow: 'تقویم آموزشی', title: 'برنامه امتحانات', text: 'تاریخ‌ها به تقویم هجری شمسی و پس از اعلام رسمی مدرسه منتشر می‌شود.' })}
    ${
      exams.length
        ? `<ul class="exam-timeline">${exams
            .map(
              (exam) => `<li data-reveal>
        <span class="exam-timeline__date">${jalaliDate(exam.date)}</span>
        <span class="exam-timeline__dot" aria-hidden="true"></span>
        <div class="exam-timeline__body">
          <strong>${esc(exam.title)}</strong>
          <span>${esc([exam.grade, exam.subject, exam.time].filter(Boolean).join(' · '))}</span>
        </div>
      </li>`
            )
            .join('')}</ul>`
        : `<div class="empty-inline" data-reveal>${icon('calendar')}<p>برنامه امتحانات پس از اعلام رسمی مدرسه در این بخش منتشر می‌شود.</p></div>`
    }
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/education',
    title: 'آموزش و منابع آموزشی',
    description: 'منابع آموزشی، جزوات، نمونه سؤال‌ها، برنامه هفتگی و تقویم امتحانات دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-education',
  });
}

/* --------------------------------------------------------------- research */

function researchPage({ settings, user }) {
  const body = `
${pageHero({
    eyebrow: 'پژوهش و نوآوری',
    title: 'پژوهش و فعالیت‌های علمی',
    text: 'حمایت از ایده‌های پژوهشی و تقویت روحیه تحقیق و نوآوری',
    image: '/assets/img/card-lab.webp',
  })}
${breadcrumbs([{ label: 'پژوهش و نوآوری' }])}
<section class="section">
  <div class="container research__grid">
    <div>
      <p class="eyebrow" data-reveal>رویکرد ما</p>
      <h2 class="section-title section-title--start" data-reveal>از پرسش تا پژوهش</h2>
      <span class="section-rule section-rule--start" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
      <p class="editorial" data-reveal>پژوهش در دبیرستان سمپاد شهید بهشتی بهشهر، بخشی از تجربه روزمره یادگیری است: از طرح پرسش‌های علمی و کار در آزمایشگاه‌ها تا شرکت در جشنواره‌های پژوهشی و المپیادها. گزارش‌ها و دستاوردهای تأییدشده در تالار افتخارات منتشر می‌شود.</p>
      <div class="pillar-list" data-reveal>
        <div class="pillar">${icon('flask')}<div><strong>آزمایشگاه و کار عملی</strong><span>پیوند آموخته‌های نظری با تجربه عملی</span></div></div>
        <div class="pillar">${icon('layers')}<div><strong>طرح‌های پژوهشی</strong><span>هدایت ایده‌ها تا رسیدن به نتیجه</span></div></div>
        <div class="pillar">${icon('medal')}<div><strong>جشنواره‌ها و المپیادها</strong><span>سنجش توان علمی در سطح استانی و کشوری</span></div></div>
      </div>
    </div>
    <div class="research__aside" data-reveal>
      <div class="quote-card">
        ${icon('quote')}
        <p>کنجکاوی، نقطه آغاز هر پژوهش است.</p>
      </div>
      <a class="btn btn--navy btn--block" href="/achievements"><span>دستاوردهای پژوهشی</span>${icon('arrow-left')}</a>
    </div>
  </div>
</section>
<section class="section section--tint">
  <div class="container">${sectionHead({ eyebrow: 'مسیرها', title: 'حوزه‌های فعالیت علمی' })}
    <div class="card-grid card-grid--3">
      ${[
        ['علوم پایه', 'ریاضیات، فیزیک، شیمی و زیست‌شناسی'],
        ['پژوهش دانش‌آموزی', 'طرح‌های تحقیقاتی و گزارش‌های علمی'],
        ['فناوری و رباتیک', 'مهارت‌های ساخت، برنامه‌نویسی و حل مسئله'],
      ]
        .map(
          ([title, text], i) => `<article class="plain-card" data-reveal style="--i:${i}">
        <span class="plain-card__icon">${icon('flask')}</span><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`
        )
        .join('')}
    </div>
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/research',
    title: 'پژوهش و نوآوری',
    description: 'پژوهش، آزمایشگاه و فعالیت‌های علمی دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-research',
  });
}

/* ----------------------------------------------------------- achievements */

function achievementsPage({ settings, user }) {
  const items = store.published('achievements');
  const years = [...new Set(items.map((i) => i.academicYear).filter(Boolean))];
  const grouped = years.length
    ? years.map((year) => ({ year, items: items.filter((i) => i.academicYear === year) }))
    : [];

  const body = `
${pageHero({
    eyebrow: 'تالار افتخارات',
    title: 'تالار افتخارات سمپاد بهشهر',
    text: 'دستاوردهای تأییدشده دانش‌آموزان در المپیادها، جشنواره‌ها و مسابقات',
    image: '/assets/img/card-trophy.webp',
  })}
${breadcrumbs([{ label: 'افتخارات' }])}
<section class="section">
  <div class="container">
    ${filterBar({ items: ACHIEVEMENT_CATEGORIES, target: 'achievements' })}
    ${
      items.length
        ? `<div class="honor-timeline" data-filter-list="achievements">
      ${(grouped.length ? grouped : [{ year: 'دستاوردها', items }])
        .map(
          (group) => `<div class="honor-year" data-reveal>
        <h3 class="honor-year__title">${esc(group.year)}</h3>
        <ul>
          ${group.items
            .map(
              (item) => `<li class="honor-item" data-cat="${esc(item.category || '')}">
            <span class="honor-item__medal" aria-hidden="true">${icon('medal')}</span>
            <div class="honor-item__body">
              <span class="honor-item__cat">${esc(item.category || '')}</span>
              <h4>${esc(item.title)}</h4>
              ${item.studentName ? `<p class="honor-item__student">${esc(item.studentName)}</p>` : ''}
              ${item.description ? `<p>${esc(item.description)}</p>` : ''}
              ${item.image ? `<img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy">` : ''}
            </div>
          </li>`
            )
            .join('')}
        </ul>
      </div>`
        )
        .join('')}
    </div>`
        : emptyState({
            title: 'تالار افتخارات در انتظار تأیید',
            text: 'تنها دستاوردهای تأییدشده منتشر می‌شود. نتایج المپیادها، جشنواره‌ها و مسابقات پس از ثبت توسط مدیریت مدرسه در این بخش نمایش داده می‌شود.',
            actionLabel: 'بازگشت به صفحه اصلی',
            actionHref: '/',
          })
    }
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/achievements',
    title: 'تالار افتخارات',
    description: 'افتخارات و دستاوردهای دانش‌آموزان دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-achievements',
  });
}

/* ------------------------------------------------------------------- news */

function newsPage({ settings, user, query }) {
  const all = store.published('news');
  const category = query.cat || '';
  const search = String(query.q || '').trim();
  const perPage = 6;
  const filtered = all
    .filter((item) => !category || item.category === category)
    .filter((item) => !search || `${item.title} ${item.summary || ''}`.includes(search));
  const page = Math.max(1, Number(query.page) || 1);
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = filtered.slice((page - 1) * perPage, page * perPage);

  const body = `
${pageHero({
    eyebrow: 'اخبار و اطلاعیه‌ها',
    title: 'آخرین اخبار و اطلاعیه‌های مدرسه',
    text: 'رویدادها، اطلاعیه‌های آموزشی و برنامه‌های مدرسه',
    image: '/assets/img/hero-building.webp',
  })}
${breadcrumbs([{ label: 'اخبار و اطلاعیه‌ها' }])}
<section class="section">
  <div class="container">
    <div class="news-toolbar" data-reveal>
      <form class="inline-search" action="/news" method="get" role="search">
        ${icon('search')}
        <input type="search" name="q" value="${esc(search)}" placeholder="جستجو در اخبار…" aria-label="جستجو در اخبار">
        ${category ? `<input type="hidden" name="cat" value="${esc(category)}">` : ''}
        <button class="btn btn--sm btn--navy" type="submit"><span>جستجو</span></button>
      </form>
      <a class="link-quiet" href="/news">حذف فیلترها</a>
    </div>
    ${filterBar({
      items: NEWS_CATEGORIES,
      target: 'news',
      extra: '',
    }).replace(
      /<button type="button" class="chip" data-filter="([^"]+)">([^<]+)<\/button>/g,
      (match, value, label) =>
        `<a class="chip${category === value ? ' is-active' : ''}" href="/news?cat=${encodeURIComponent(value)}">${label}</a>`
    ).replace('<button type="button" class="chip is-active" data-filter="all">همه</button>', `<a class="chip${category ? '' : ' is-active'}" href="/news">همه</a>`)}
    ${
      current.length
        ? `<div class="news-page__grid">
      ${featuredNewsCard(current[0])}
      <div class="news-page__side">${current
        .slice(1)
        .map((item) => newsCard(item))
        .join('')}</div>
    </div>
    ${
      pages > 1
        ? `<nav class="pagination" aria-label="صفحه‌بندی">${Array.from({ length: pages }, (_, i) => i + 1)
            .map(
              (n) =>
                `<a class="pagination__link${n === page ? ' is-active' : ''}" href="/news?page=${n}${
                  category ? `&cat=${encodeURIComponent(category)}` : ''
                }${search ? `&q=${encodeURIComponent(search)}` : ''}">${faNum(n)}</a>`
            )
            .join('')}</nav>`
        : ''
    }`
        : emptyState({
            title: search || category ? 'نتیجه‌ای یافت نشد' : 'هنوز خبری منتشر نشده است',
            text: search || category
              ? 'عبارت جستجو یا دسته‌بندی دیگری را امتحان کنید.'
              : 'اخبار و اطلاعیه‌های رسمی مدرسه پس از انتشار توسط مدیریت، در همین صفحه نمایش داده می‌شود.',
            actionLabel: 'صفحه اصلی',
            actionHref: '/',
          })
    }
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/news',
    title: 'اخبار و اطلاعیه‌ها',
    description: 'اخبار، اطلاعیه‌ها و رویدادهای دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-news',
  });
}

function newsDetailPage({ settings, user, article }) {
  const related = store
    .published('news')
    .filter((item) => item.id !== article.id && item.category === article.category)
    .slice(0, 3);
  const body = `
${breadcrumbs([{ label: 'اخبار', href: '/news' }, { label: article.title }])}
<article class="article">
  <header class="article__head">
    <div class="container article__head-inner">
      ${article.category ? `<span class="pill pill--gold">${esc(article.category)}</span>` : ''}
      <h1>${esc(article.title)}</h1>
      <p class="article__meta">
        <span>${icon('calendar')}${jalaliDate(article.publishAt || article.createdAt)}</span>
        ${article.author ? `<span>${icon('users')}${esc(article.author)}</span>` : ''}
      </p>
    </div>
  </header>
  ${article.cover ? `<div class="container article__cover"><img src="${esc(article.cover)}" alt="${esc(article.coverAlt || article.title)}"></div>` : ''}
  <div class="container article__body">
    ${article.summary ? `<p class="article__summary">${esc(article.summary)}</p>` : ''}
    <div class="article__content">${String(article.content || '')
      .split(/\n{2,}/)
      .map((p) => `<p>${esc(p)}</p>`)
      .join('')}</div>
    ${
      Array.isArray(article.attachments) && article.attachments.length
        ? `<ul class="attachment-list">${article.attachments
            .map(
              (file) =>
                `<li><a href="${esc(file.url)}" target="_blank" rel="noopener">${icon('download')}<span>${esc(file.label || 'فایل پیوست')}</span></a></li>`
            )
            .join('')}</ul>`
        : ''
    }
    <div class="article__share">
      <span>اشتراک‌گذاری:</span>
      <a class="round-btn round-btn--sm" href="https://t.me/share/url?url=${encodeURIComponent('/news/' + article.slug)}" target="_blank" rel="noopener" aria-label="اشتراک در تلگرام">${icon('send')}</a>
      <button class="round-btn round-btn--sm" type="button" data-copy-link="${esc('/news/' + article.slug)}" aria-label="کپی نشانی">${icon('layers')}</button>
    </div>
    <a class="link-quiet" href="/news">${icon('arrow-right')} بازگشت به فهرست اخبار</a>
  </div>
</article>
${
    related.length
      ? `<section class="section section--tint"><div class="container">${sectionHead({
          eyebrow: 'مطالب مرتبط',
          title: 'اخبار مرتبط',
        })}<div class="card-grid card-grid--3">${related.map((item) => newsCard(item)).join('')}</div></div></section>`
      : ''
  }`;

  return ui.layout({
    settings,
    user,
    active: '/news',
    title: article.title,
    description: article.summary || settings.seoDescription,
    canonical: `/news/${article.slug}`,
    body,
    bodyClass: 'page-article',
  });
}

/* ---------------------------------------------------------------- gallery */

function galleryPage({ settings, user }) {
  const images = store.published('gallery');
  const categories = [...new Set(images.map((i) => i.category).filter(Boolean))];
  const body = `
${pageHero({
    eyebrow: 'گالری تصاویر',
    title: 'روایت تصویری مدرسه',
    text: 'تصاویر تأییدشده از ساختمان، فضاهای آموزشی و رویدادهای مدرسه',
    image: '/assets/img/hero-building.webp',
  })}
${breadcrumbs([{ label: 'گالری تصاویر' }])}
<section class="section">
  <div class="container">
    ${filterBar({ items: categories.length ? categories : GALLERY_CATEGORIES, target: 'gallery' })}
    ${
      images.length
        ? `<div class="masonry" data-filter-list="gallery">
      ${images
        .map(
          (img, i) => `<figure class="masonry__item" data-cat="${esc(img.category || '')}" data-reveal style="--i:${i}">
        <button type="button" class="masonry__button" data-lightbox-open="${esc(img.image)}" data-lightbox-caption="${esc(img.caption || img.title)}">
          <img src="${esc(img.image)}" alt="${esc(img.caption || img.title)}" loading="lazy" decoding="async">
          <span class="masonry__overlay"><span>${esc(img.title)}</span>${img.illustrative ? '<em class="badge-soft">تصویر نمونه</em>' : ''}</span>
        </button>
      </figure>`
        )
        .join('')}
    </div>`
        : emptyState({
            title: 'تصویری منتشر نشده است',
            text: 'تصاویر تأییدشده مدرسه پس از بارگذاری توسط مدیریت در این بخش نمایش داده می‌شود.',
            actionLabel: 'صفحه اصلی',
            actionHref: '/',
          })
    }
  </div>
</section>
${lightboxMarkup()}`;

  return ui.layout({
    settings,
    user,
    active: '/gallery',
    title: 'گالری تصاویر',
    description: 'گالری تصاویر دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-gallery',
  });
}

/* ---------------------------------------------------------------- library */

function libraryPage({ settings, user }) {
  const page = store.page('library');
  const books = Array.isArray(page.books) ? page.books.filter((b) => b && b.title) : [];
  const body = `
${pageHero({
    eyebrow: 'کتابخانه',
    title: 'کتابخانه دبیرستان سمپاد شهید بهشتی بهشهر',
    text: 'فضایی برای مطالعه، پژوهش و دسترسی به منابع علمی و فرهنگی',
    image: '/assets/img/card-library.webp',
  })}
${breadcrumbs([{ label: 'کتابخانه' }])}
<section class="section">
  <div class="container library-page__grid">
    <div>
      <p class="eyebrow" data-reveal>معرفی کتابخانه</p>
      <h2 class="section-title section-title--start" data-reveal>منابعی برای هر پرسش</h2>
      <span class="section-rule section-rule--start" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
      <p class="editorial" data-reveal>${esc(page.intro)}</p>
      <div class="library-cta" data-reveal>
        ${
          settings.libraryUrl
            ? `<a class="btn btn--gold" href="${esc(settings.libraryUrl)}" target="_blank" rel="noopener">${icon('globe')}<span>ورود به سامانه کتابخانه</span></a>`
            : `<span class="btn btn--gold is-disabled" aria-disabled="true">${icon('globe')}<span>ورود به سامانه کتابخانه</span></span>
               <p class="muted-note">اتصال به سامانه کتابخانه هنوز فعال نشده است. پس از ثبت نشانی سامانه توسط مدیریت، این دکمه فعال می‌شود.</p>`
        }
      </div>
    </div>
    <aside class="library-side" data-reveal>
      <h3>تازه‌های کتابخانه</h3>
      ${
        books.length
          ? `<ul class="book-list">${books
              .map(
                (book) => `<li><span class="book-list__cover">${icon('book')}</span>
          <div><strong>${esc(book.title)}</strong><span>${esc(book.author || '')}</span></div></li>`
              )
              .join('')}</ul>`
          : `<p class="muted-note">فهرست کتاب‌های جدید پس از ثبت توسط کتابدار در این بخش قرار می‌گیرد.</p>`
      }
    </aside>
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/library',
    title: 'کتابخانه مدرسه',
    description: 'کتابخانه دبیرستان سمپاد شهید بهشتی بهشهر و دسترسی به سامانه کتابخانه',
    body,
    bodyClass: 'page-library',
  });
}

/* ------------------------------------------------------------------ staff */

function staffPage({ settings, user }) {
  const staff = store.published('staff');
  const body = `
${pageHero({
    eyebrow: 'کادر مدرسه',
    title: 'کادر آموزشی و اجرایی',
    text: 'مدیریت، دبیران، مشاوران و کادر اجرایی مدرسه',
    image: '/assets/img/hero-building.webp',
  })}
${breadcrumbs([{ label: 'کادر آموزشی' }])}
<section class="section">
  <div class="container">
    ${filterBar({ items: STAFF_ROLES, target: 'staff' })}
    ${
      staff.length
        ? `<div class="staff-grid" data-filter-list="staff">${staff
            .map(
              (person, i) => `<article class="staff-card" data-cat="${esc(person.role || '')}" data-reveal style="--i:${i}" data-tilt>
        <div class="staff-card__media">${
          person.photo
            ? `<img src="${esc(person.photo)}" alt="${esc(person.name)}" loading="lazy">`
            : `<span class="staff-card__initials">${esc((person.name || '').trim().charAt(0))}</span>`
        }</div>
        <div class="staff-card__body">
          <h3>${esc(person.name)}</h3>
          <span class="staff-card__role">${esc(person.role || '')}</span>
          ${person.subject ? `<span class="staff-card__subject">${esc(person.subject)}</span>` : ''}
          ${person.bio ? `<p>${esc(person.bio)}</p>` : ''}
        </div>
      </article>`
            )
            .join('')}</div>`
        : emptyState({
            title: 'فهرست کادر آموزشی در حال تکمیل است',
            text: 'اطلاعات کادر آموزشی و اجرایی تنها با تأیید و اجازه انتشار ثبت می‌شود.',
            actionLabel: 'ارتباط با مدرسه',
            actionHref: '/contact',
          })
    }
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/staff',
    title: 'کادر آموزشی و اجرایی',
    description: 'کادر آموزشی و اجرایی دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-staff',
  });
}

/* ------------------------------------------------------------- admissions */

function admissionsPage({ settings, user }) {
  const page = store.page('admissions');
  const blocks = [
    ['conditions', 'شرایط ورود', 'shield'],
    ['schedule', 'زمان‌بندی آزمون‌ها', 'calendar'],
    ['guide', 'راهنمای ثبت‌نام', 'book'],
    ['faq', 'پرسش‌های متداول', 'quote'],
  ].filter(([key]) => String(page[key] || '').trim());

  const body = `
${pageHero({
    eyebrow: 'پذیرش',
    title: 'پذیرش و ثبت‌نام',
    text: 'مسیر ورود به دبیرستان سمپاد شهید بهشتی بهشهر',
    image: '/assets/img/hero-building.webp',
  })}
${breadcrumbs([{ label: 'پذیرش و ثبت‌نام' }])}
<section class="section">
  <div class="container">
    <div class="admissions__lead">
      <p class="editorial" data-reveal>${esc(page.intro)}</p>
      <div class="admissions__cta" data-reveal>
        ${
          settings.admissionUrl
            ? `<a class="btn btn--gold" href="${esc(settings.admissionUrl)}" target="_blank" rel="noopener">${icon('external')}<span>سامانه رسمی ثبت‌نام</span></a>`
            : `<span class="btn btn--gold is-disabled" aria-disabled="true">${icon('external')}<span>سامانه رسمی ثبت‌نام</span></span>
               <p class="muted-note">نشانی سامانه ثبت‌نام پس از تأیید مدیریت در همین بخش قرار می‌گیرد.</p>`
        }
      </div>
    </div>
    ${
      blocks.length
        ? `<div class="admissions__blocks">${blocks
            .map(
              ([key, label, ico]) => `<article class="value-card" data-reveal>
        <span class="value-card__icon">${icon(ico)}</span><h3>${esc(label)}</h3>
        <p>${esc(page[key])}</p></article>`
            )
            .join('')}</div>`
        : `<div class="empty-inline" data-reveal>${icon('shield')}<p>شرایط، زمان‌بندی و مراحل ثبت‌نام هر سال از سوی سازمان اعلام و در همین صفحه به‌روزرسانی می‌شود.</p></div>`
    }
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/admissions',
    title: 'پذیرش و ثبت‌نام',
    description: 'فرایند پذیرش و ثبت‌نام دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-admissions',
  });
}

/* ------------------------------------------------------------ facilities */

function facilitiesPage({ settings, user }) {
  const items = store.published('facilities');
  const body = `
${pageHero({
    eyebrow: 'امکانات',
    title: 'امکانات مدرسه',
    text: 'فضاهای آموزشی، پژوهشی و ورزشی مدرسه',
    image: '/assets/img/card-lab.webp',
  })}
${breadcrumbs([{ label: 'امکانات مدرسه' }])}
<section class="section">
  <div class="container">
    ${
      items.length
        ? `<div class="facility-grid">${items
            .map(
              (item, i) => `<article class="facility-card" data-reveal style="--i:${i}" data-tilt>
        ${item.image ? `<div class="facility-card__media"><img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy"></div>` : ''}
        <div class="facility-card__body"><h3>${esc(item.title)}</h3><p>${esc(item.description || '')}</p></div>
      </article>`
            )
            .join('')}</div>`
        : emptyState({
            title: 'امکانات مدرسه در حال تأیید است',
            text: 'فهرست امکانات و تصاویر هر بخش، پس از تأیید مدیریت مدرسه منتشر می‌شود.',
            actionLabel: 'گالری تصاویر',
            actionHref: '/gallery',
          })
    }
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/facilities',
    title: 'امکانات مدرسه',
    description: 'امکانات و فضاهای دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-facilities',
  });
}

/* --------------------------------------------------------------- contact */

function contactPage({ settings, user }) {
  const contact = settings.contact || {};
  const rows = [
    contact.address ? ['pin', 'نشانی', contact.address] : null,
    contact.phone ? ['phone', 'شماره تماس', faNum(contact.phone)] : null,
    contact.email ? ['mail', 'رایانامه', contact.email] : null,
    contact.hours ? ['clock', 'ساعات پاسخ‌گویی', contact.hours] : null,
  ].filter(Boolean);

  const body = `
${pageHero({
    eyebrow: 'ارتباط با ما',
    title: 'ارتباط با ما',
    text: 'پرسش، پیشنهاد یا درخواست خود را با مدیریت مدرسه در میان بگذارید',
    image: '/assets/img/hero-building.webp',
  })}
${breadcrumbs([{ label: 'ارتباط با ما' }])}
<section class="section">
  <div class="container contact-page__grid">
    <div class="contact-page__info">
      <h2 class="section-title section-title--start" data-reveal>راه‌های ارتباطی رسمی</h2>
      <span class="section-rule section-rule--start" data-reveal aria-hidden="true"><i></i><b></b><i></i></span>
      ${
        rows.length
          ? `<ul class="contact-rows" data-reveal>${rows
              .map(
                ([ico, label, value]) => `<li>${icon(ico)}<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div></li>`
              )
              .join('')}</ul>`
          : `<div class="empty-inline" data-reveal>${icon('pin')}<p>اطلاعات تماس رسمی مدرسه (نشانی، شماره تماس و ساعات پاسخ‌گویی) در حال تأیید است و پس از ثبت توسط مدیریت در همین صفحه نمایش داده می‌شود.</p></div>`
      }
      ${
        contact.mapEmbed
          ? `<div class="map-embed" data-reveal><iframe src="${esc(contact.mapEmbed)}" title="موقعیت مدرسه روی نقشه" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`
          : ''
      }
      ${
        contact.mapUrl
          ? `<a class="btn btn--ghost" href="${esc(contact.mapUrl)}" target="_blank" rel="noopener">${icon('pin')}<span>مشاهده موقعیت مدرسه</span></a>`
          : ''
      }
    </div>
    <form class="contact-form contact-form--page" data-contact-form novalidate data-reveal>
      <h3>فرم ارسال پیام</h3>
      <div class="field"><label for="p-name">نام و نام خانوادگی</label><input id="p-name" name="name" type="text" required autocomplete="name" placeholder="نام کامل شما"></div>
      <div class="field"><label for="p-contact">راه ارتباطی (تلفن یا رایانامه)</label><input id="p-contact" name="contact" type="text" required placeholder="برای پاسخ‌گویی"></div>
      <div class="field"><label for="p-subject">موضوع پیام</label><input id="p-subject" name="subject" type="text" required placeholder="موضوع پیام"></div>
      <div class="field"><label for="p-message">متن پیام</label><textarea id="p-message" name="message" rows="6" required placeholder="متن پیام خود را بنویسید…"></textarea></div>
      <input class="honeypot" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <button class="btn btn--gold btn--block" type="submit"><span>ارسال پیام</span>${icon('send')}</button>
      <p class="form-status" data-form-status role="status" aria-live="polite"></p>
    </form>
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/contact',
    title: 'ارتباط با ما',
    description: 'راه‌های ارتباطی و فرم ارسال پیام دبیرستان سمپاد شهید بهشتی بهشهر',
    body,
    bodyClass: 'page-contact',
  });
}

/* ---------------------------------------------------------------- search */

function searchPage({ settings, user, query }) {
  const q = String(query.q || '').trim();
  const results = q ? require('./search').searchAll(q) : [];
  const groups = results.reduce((acc, item) => {
    (acc[item.group] = acc[item.group] || []).push(item);
    return acc;
  }, {});
  const body = `
${pageHero({ eyebrow: 'جستجو', title: q ? `نتایج جستجو برای «${q}»` : 'جستجو در وب‌سایت', text: q ? `${faNum(results.length)} نتیجه یافت شد` : '' })}
<section class="section">
  <div class="container search-page">
    <form class="inline-search inline-search--large" action="/search" method="get" role="search">
      ${icon('search')}
      <input type="search" name="q" value="${esc(q)}" placeholder="جستجو در اخبار، اطلاعیه‌ها، منابع و افتخارات…" aria-label="عبارت جستجو">
      <button class="btn btn--navy" type="submit"><span>جستجو</span></button>
    </form>
    ${
      q && results.length
        ? Object.entries(groups)
            .map(
              ([group, items]) => `<section class="search-group" data-reveal>
        <h2>${esc(group)}</h2>
        <ul>${items
          .map(
            (item) => `<li><a href="${esc(item.url)}">
          <span class="search-group__title">${esc(item.title)}</span>
          <span class="search-group__text">${esc(item.text || '')}</span>
        </a></li>`
          )
          .join('')}</ul>
      </section>`
            )
            .join('')
        : q
        ? emptyState({ title: 'نتیجه‌ای یافت نشد', text: 'عبارت دیگری را امتحان کنید یا از فهرست اخبار و منابع آموزشی استفاده کنید.', actionLabel: 'اخبار مدرسه', actionHref: '/news' })
        : emptyState({ title: 'عبارت جستجو را وارد کنید', text: 'در اخبار، اطلاعیه‌ها، منابع آموزشی، افتخارات و صفحات مدرسه جستجو کنید.', actionLabel: 'صفحه اصلی', actionHref: '/' })
    }
  </div>
</section>`;

  return ui.layout({
    settings,
    user,
    active: '/search',
    title: 'جستجو',
    noindex: true,
    body,
    bodyClass: 'page-search',
  });
}

/* -------------------------------------------------------------- not found */

function notFoundPage({ settings, user }) {
  const body = `<section class="section not-found">
  <div class="container">
    <p class="eyebrow">خطای ۴۰۴</p>
    <h1 class="section-title">این صفحه یافت نشد</h1>
    <p class="section-text">نشانی وارد شده وجود ندارد یا صفحه جابه‌جا شده است.</p>
    <div class="not-found__actions">
      <a class="btn btn--gold" href="/">${icon('arrow-left')}<span>بازگشت به صفحه اصلی</span></a>
      <a class="btn btn--ghost" href="/search">${icon('search')}<span>جستجو در سایت</span></a>
    </div>
  </div>
</section>`;
  return ui.layout({ settings, user, active: '/404', title: 'صفحه یافت نشد', noindex: true, body, bodyClass: 'page-404' });
}

module.exports = {
  aboutPage,
  educationPage,
  researchPage,
  achievementsPage,
  newsPage,
  newsDetailPage,
  galleryPage,
  libraryPage,
  staffPage,
  admissionsPage,
  facilitiesPage,
  contactPage,
  searchPage,
  notFoundPage,
  NEWS_CATEGORIES,
  ACHIEVEMENT_CATEGORIES,
  GALLERY_CATEGORIES,
  STAFF_ROLES,
  RESOURCE_TYPES,
};
