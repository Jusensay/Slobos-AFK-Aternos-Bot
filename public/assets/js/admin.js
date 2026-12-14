/* پیشخوان مدیریت — دبیرستان سمپاد شهید بهشتی بهشهر */
(function () {
  'use strict';

  var loginForm = document.querySelector('[data-login-form]');
  if (loginForm) {
    var loginStatus = document.querySelector('[data-login-status]');
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var payload = {
        username: loginForm.querySelector('[name="username"]').value,
        password: loginForm.querySelector('[name="password"]').value,
      };
      if (loginStatus) { loginStatus.textContent = 'در حال بررسی…'; loginStatus.className = 'form-status'; }
      fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
        .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, data: d }; }); })
        .then(function (res) {
          if (res.ok) {
            window.location.href = '/admin';
          } else if (loginStatus) {
            loginStatus.textContent = res.data.error || 'ورود انجام نشد.';
            loginStatus.className = 'form-status is-error';
          }
        })
        .catch(function () {
          if (loginStatus) { loginStatus.textContent = 'ارتباط با سرور برقرار نشد.'; loginStatus.className = 'form-status is-error'; }
        });
    });
    return;
  }

  var body = document.querySelector('[data-admin-body]');
  if (!body) return;

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(v) {
    return String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fa(n) {
    return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[Number(d)]; });
  }

  var NEWS_CATEGORIES = ['اخبار مدرسه', 'اطلاعیه‌های آموزشی', 'برنامه امتحانات', 'رویدادهای علمی', 'فعالیت‌های فرهنگی', 'اطلاعیه‌های اولیا', 'افتخارات دانش‌آموزان'];
  var ACH_CATEGORIES = ['المپیادهای علمی', 'جشنواره‌های پژوهشی', 'مسابقات علمی', 'افتخارات تحصیلی', 'افتخارات فرهنگی', 'افتخارات ورزشی'];
  var GALLERY_CATEGORIES = ['ساختمان مدرسه', 'فضای آموزشی', 'کتابخانه', 'آزمایشگاه‌ها', 'مراسم مدرسه', 'فعالیت‌های علمی', 'فعالیت‌های فرهنگی', 'فعالیت‌های ورزشی'];
  var STAFF_ROLES = ['مدیریت مدرسه', 'معاونان', 'دبیران', 'مشاوران', 'کادر اجرایی'];
  var RESOURCE_TYPES = ['جزوه آموزشی', 'نمونه سؤال', 'منبع مطالعاتی', 'فایل PDF', 'برنامه هفتگی', 'اطلاعیه درسی'];
  var STATUS = { draft: 'پیش‌نویس', published: 'منتشرشده' };

  var ICON_CHOICES = ['book', 'graduation', 'flask', 'trophy', 'users', 'teacher', 'clock', 'medal', 'star', 'layers', 'shield', 'globe'];

  var SCHEMAS = {
    news: {
      api: 'news',
      title: 'مدیریت اخبار',
      sub: 'انتشار، ویرایش و پیش‌نویس اخبار مدرسه',
      columns: [
        { key: 'title', label: 'عنوان' },
        { key: 'category', label: 'دسته' },
        { key: 'status', label: 'وضعیت', type: 'status' },
        { key: 'publishAt', label: 'انتشار', type: 'date' },
      ],
      fields: [
        { key: 'title', label: 'عنوان خبر', type: 'text', required: true, full: true },
        { key: 'category', label: 'دسته‌بندی', type: 'select', options: NEWS_CATEGORIES },
        { key: 'author', label: 'نویسنده', type: 'text' },
        { key: 'summary', label: 'خلاصه خبر', type: 'textarea', rows: 3, full: true },
        { key: 'content', label: 'متن کامل خبر', type: 'textarea', rows: 10, full: true },
        { key: 'cover', label: 'تصویر شاخص', type: 'image', full: true },
        { key: 'coverAlt', label: 'متن جایگزین تصویر', type: 'text' },
        { key: 'publishAt', label: 'تاریخ انتشار', type: 'date' },
        { key: 'status', label: 'وضعیت انتشار', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'pinned', label: 'سنجاق در ابتدای فهرست', type: 'check' },
        { key: 'order', label: 'ترتیب نمایش', type: 'number' },
      ],
    },
    slides: {
      api: 'slides',
      title: 'مدیریت اسلایدر',
      sub: 'تصاویر بخش معرفی (هیرو) صفحه اصلی',
      columns: [{ key: 'caption', label: 'عنوان' }, { key: 'status', label: 'وضعیت', type: 'status' }],
      fields: [
        { key: 'image', label: 'تصویر اسلاید', type: 'image', full: true },
        { key: 'caption', label: 'عنوان تصویر', type: 'text' },
        { key: 'alt', label: 'متن جایگزین', type: 'text' },
        { key: 'status', label: 'وضعیت', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    gallery: {
      api: 'gallery',
      title: 'مدیریت گالری تصاویر',
      sub: 'تصاویر تأییدشده مدرسه',
      columns: [{ key: 'title', label: 'عنوان' }, { key: 'category', label: 'دسته' }, { key: 'status', label: 'وضعیت', type: 'status' }],
      fields: [
        { key: 'image', label: 'تصویر', type: 'image', full: true },
        { key: 'title', label: 'عنوان', type: 'text', required: true },
        { key: 'category', label: 'دسته‌بندی', type: 'select', options: GALLERY_CATEGORIES },
        { key: 'caption', label: 'توضیح تصویر', type: 'textarea', rows: 2, full: true },
        { key: 'illustrative', label: 'تصویر نمونه (نه تصویر واقعی مدرسه)', type: 'check' },
        { key: 'status', label: 'وضعیت', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    achievements: {
      api: 'achievements',
      title: 'مدیریت افتخارات',
      sub: 'تنها دستاوردهای تأییدشده را ثبت کنید',
      columns: [
        { key: 'title', label: 'عنوان' },
        { key: 'category', label: 'دسته' },
        { key: 'academicYear', label: 'سال تحصیلی' },
        { key: 'status', label: 'وضعیت', type: 'status' },
      ],
      fields: [
        { key: 'title', label: 'عنوان دستاورد', type: 'text', required: true, full: true },
        { key: 'category', label: 'دسته‌بندی', type: 'select', options: ACH_CATEGORIES },
        { key: 'academicYear', label: 'سال تحصیلی', type: 'text', placeholder: '۱۴۰۳–۱۴۰۴' },
        { key: 'studentName', label: 'نام دانش‌آموز (با اجازه انتشار)', type: 'text' },
        { key: 'description', label: 'توضیحات', type: 'textarea', rows: 3, full: true },
        { key: 'image', label: 'تصویر گواهی یا مدال', type: 'image', full: true },
        { key: 'status', label: 'وضعیت', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    staff: {
      api: 'staff',
      title: 'مدیریت کادر آموزشی',
      sub: 'اطلاعات کادر تنها با اجازه انتشار ثبت شود',
      columns: [{ key: 'name', label: 'نام' }, { key: 'role', label: 'نقش' }, { key: 'subject', label: 'درس' }, { key: 'status', label: 'وضعیت', type: 'status' }],
      fields: [
        { key: 'name', label: 'نام و نام خانوادگی', type: 'text', required: true },
        { key: 'role', label: 'نقش', type: 'select', options: STAFF_ROLES },
        { key: 'subject', label: 'درس / تخصص', type: 'text' },
        { key: 'photo', label: 'تصویر', type: 'image', full: true },
        { key: 'bio', label: 'معرفی کوتاه', type: 'textarea', rows: 3, full: true },
        { key: 'status', label: 'وضعیت', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    facilities: {
      api: 'facilities',
      title: 'مدیریت امکانات مدرسه',
      sub: 'امکانات پس از تأیید نمایش داده می‌شوند',
      columns: [{ key: 'title', label: 'عنوان' }, { key: 'status', label: 'وضعیت', type: 'status' }],
      fields: [
        { key: 'title', label: 'عنوان', type: 'text', required: true },
        { key: 'image', label: 'تصویر', type: 'image', full: true },
        { key: 'description', label: 'توضیحات', type: 'textarea', rows: 4, full: true },
        { key: 'status', label: 'وضعیت', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    exams: {
      api: 'exams',
      title: 'مدیریت برنامه امتحانات',
      sub: 'تاریخ‌ها پس از اعلام رسمی ثبت شود',
      columns: [{ key: 'title', label: 'عنوان' }, { key: 'date', label: 'تاریخ', type: 'date' }, { key: 'grade', label: 'پایه' }],
      fields: [
        { key: 'title', label: 'عنوان', type: 'text', required: true, full: true },
        { key: 'date', label: 'تاریخ', type: 'date' },
        { key: 'time', label: 'ساعت', type: 'text', placeholder: '۰۸:۳۰' },
        { key: 'grade', label: 'پایه تحصیلی', type: 'text' },
        { key: 'subject', label: 'درس', type: 'text' },
        { key: 'description', label: 'توضیحات', type: 'textarea', rows: 2, full: true },
        { key: 'status', label: 'وضعیت', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    resources: {
      api: 'resources',
      title: 'مدیریت منابع آموزشی',
      sub: 'جزوات، نمونه سؤال‌ها و برنامه‌های درسی',
      columns: [{ key: 'title', label: 'عنوان' }, { key: 'type', label: 'نوع' }, { key: 'grade', label: 'پایه' }, { key: 'status', label: 'وضعیت', type: 'status' }],
      fields: [
        { key: 'title', label: 'عنوان', type: 'text', required: true, full: true },
        { key: 'type', label: 'نوع فایل', type: 'select', options: RESOURCE_TYPES },
        { key: 'grade', label: 'پایه تحصیلی', type: 'text', placeholder: 'دهم' },
        { key: 'subject', label: 'درس', type: 'text' },
        { key: 'year', label: 'سال تحصیلی', type: 'text', placeholder: '۱۴۰۳–۱۴۰۴' },
        { key: 'description', label: 'توضیحات', type: 'textarea', rows: 3, full: true },
        { key: 'fileUrl', label: 'فایل (PDF)', type: 'file', full: true },
        { key: 'externalUrl', label: 'نشانی بیرونی', type: 'url', full: true },
        { key: 'status', label: 'وضعیت', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    events: {
      api: 'events',
      title: 'مدیریت رویدادها',
      sub: 'رویدادهای علمی و فرهنگی مدرسه',
      columns: [{ key: 'title', label: 'عنوان' }, { key: 'date', label: 'تاریخ', type: 'date' }, { key: 'status', label: 'وضعیت', type: 'status' }],
      fields: [
        { key: 'title', label: 'عنوان رویداد', type: 'text', required: true, full: true },
        { key: 'date', label: 'تاریخ', type: 'date' },
        { key: 'description', label: 'توضیحات', type: 'textarea', rows: 4, full: true },
        { key: 'status', label: 'وضعیت', type: 'select', options: ['draft', 'published'], labels: STATUS },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    stats: {
      api: 'stats',
      title: 'مدیریت آمار مدرسه',
      sub: 'آمار تنها پس از تأیید شما در سایت نمایش داده می‌شود',
      columns: [{ key: 'label', label: 'عنوان' }, { key: 'value', label: 'مقدار' }, { key: 'verified', label: 'تأیید', type: 'bool' }],
      fields: [
        { key: 'label', label: 'عنوان آمار', type: 'text', required: true },
        { key: 'value', label: 'مقدار (فقط عدد)', type: 'text' },
        { key: 'suffix', label: 'پسوند (مثلاً +)', type: 'text' },
        { key: 'icon', label: 'نشان', type: 'select', options: ICON_CHOICES },
        { key: 'verified', label: 'آمار تأیید شده است (در سایت نمایش داده شود)', type: 'check', full: true },
        { key: 'order', label: 'ترتیب', type: 'number' },
      ],
    },
    users: {
      api: 'users',
      title: 'مدیریت کاربران و دسترسی‌ها',
      sub: 'حساب‌های مدیریتی مدرسه',
      columns: [{ key: 'name', label: 'نام' }, { key: 'username', label: 'نام کاربری' }, { key: 'role', label: 'نقش' }],
      fields: [
        { key: 'name', label: 'نام نمایشی', type: 'text', required: true },
        { key: 'username', label: 'نام کاربری', type: 'text', required: true },
        { key: 'role', label: 'نقش', type: 'select', options: ['admin', 'editor'], labels: { admin: 'مدیر کل', editor: 'ویرایشگر' } },
        { key: 'password', label: 'گذرواژه جدید (برای تغییر پر کنید)', type: 'password', full: true },
        { key: 'active', label: 'حساب فعال است', type: 'check' },
      ],
    },
  };

  var PAGES_SCHEMA = {
    about: {
      title: 'صفحه درباره مدرسه',
      fields: [
        { key: 'intro', label: 'معرفی مدرسه', type: 'textarea', rows: 4, full: true },
        { key: 'organization', label: 'معرفی سازمان سمپاد', type: 'textarea', rows: 3, full: true },
        { key: 'history', label: 'تاریخچه', type: 'textarea', rows: 3, full: true },
        { key: 'mission', label: 'رسالت آموزشی', type: 'textarea', rows: 3, full: true },
        { key: 'values', label: 'ارزش‌ها', type: 'textarea', rows: 3, full: true },
        { key: 'vision', label: 'اهداف و چشم‌انداز', type: 'textarea', rows: 3, full: true },
      ],
    },
    admissions: {
      title: 'صفحه پذیرش و ثبت‌نام',
      fields: [
        { key: 'intro', label: 'معرفی فرایند پذیرش', type: 'textarea', rows: 4, full: true },
        { key: 'conditions', label: 'شرایط ورود', type: 'textarea', rows: 3, full: true },
        { key: 'schedule', label: 'زمان‌بندی آزمون‌ها', type: 'textarea', rows: 3, full: true },
        { key: 'guide', label: 'راهنمای ثبت‌نام', type: 'textarea', rows: 3, full: true },
        { key: 'faq', label: 'پرسش‌های متداول', type: 'textarea', rows: 3, full: true },
      ],
    },
    library: {
      title: 'صفحه کتابخانه',
      fields: [{ key: 'intro', label: 'معرفی کتابخانه', type: 'textarea', rows: 5, full: true }],
    },
  };

  var SETTINGS_FIELDS = {
    appearance: {
      title: 'تنظیمات ظاهر سایت',
      sub: 'هویت بصری و محتوای بخش معرفی',
      fields: [
        { key: 'schoolName', label: 'نام کامل مدرسه', type: 'text', full: true },
        { key: 'shortName', label: 'نام کوتاه', type: 'text' },
        { key: 'org', label: 'سازمان', type: 'text' },
        { key: 'slogan', label: 'شعار', type: 'text', full: true },
        { key: 'defaultTheme', label: 'پوسته پیش‌فرض', type: 'select', options: ['light', 'dark'], labels: { light: 'روشن', dark: 'تاریک' } },
        { key: 'heroLabel', label: 'برچسب بالای عنوان', type: 'text', full: true },
        { key: 'heroTitle', label: 'عنوان اصلی (شکستن خط با Enter)', type: 'textarea', rows: 2, full: true },
        { key: 'heroSubtitle', label: 'عنوان طلایی دوم', type: 'text', full: true },
        { key: 'heroText', label: 'متن توضیح', type: 'textarea', rows: 2, full: true },
        { key: 'heroPrimaryLabel', label: 'دکمه اصلی — متن', type: 'text' },
        { key: 'heroPrimaryHref', label: 'دکمه اصلی — نشانی', type: 'text' },
        { key: 'heroSecondaryLabel', label: 'دکمه دوم — متن', type: 'text' },
        { key: 'heroSecondaryHref', label: 'دکمه دوم — نشانی', type: 'text' },
        { key: 'welcomeTitle', label: 'عنوان خوش‌آمدگویی', type: 'text', full: true },
        { key: 'welcomeText', label: 'متن خوش‌آمدگویی', type: 'textarea', rows: 4, full: true },
        { key: 'principalName', label: 'نام مدیر مدرسه', type: 'text' },
        { key: 'principalRole', label: 'عنوان مدیر', type: 'text' },
        { key: 'principalText', label: 'پیام مدیریت', type: 'textarea', rows: 3, full: true },
        { key: 'principalPhoto', label: 'تصویر مدیر', type: 'image', full: true },
      ],
    },
    animations: {
      title: 'تنظیمات انیمیشن‌ها',
      sub: 'پویانمایی ورودی و حرکت‌های سایت',
      fields: [{ key: 'introEnabled', label: 'پخش انیمیشن معرفی در اولین بازدید', type: 'check', full: true }],
      note: 'انیمیشن‌های سنگین برای کاربرانی که «کاهش حرکت» را در سیستم فعال کرده‌اند به‌طور خودکار غیرفعال می‌شود.',
    },
    contact: {
      title: 'تنظیمات اطلاعات تماس',
      sub: 'تنها اطلاعات تأییدشده را وارد کنید',
      fields: [
        { key: 'contact.address', label: 'نشانی', type: 'text', full: true },
        { key: 'contact.phone', label: 'شماره تماس', type: 'text' },
        { key: 'contact.email', label: 'رایانامه', type: 'text' },
        { key: 'contact.hours', label: 'ساعات پاسخ‌گویی', type: 'text', full: true },
        { key: 'contact.mapEmbed', label: 'نشانی جاسازی نقشه (iframe src)', type: 'text', full: true },
        { key: 'contact.mapUrl', label: 'نشانی موقعیت روی نقشه', type: 'text', full: true },
        { key: 'libraryUrl', label: 'نشانی سامانه کتابخانه', type: 'text', full: true },
        { key: 'admissionUrl', label: 'نشانی سامانه ثبت‌نام', type: 'text', full: true },
      ],
    },
    seo: {
      title: 'تنظیمات سئو',
      sub: 'عنوان و توضیح صفحات در نتایج جستجو',
      fields: [
        { key: 'seoTitle', label: 'عنوان صفحه اصلی', type: 'text', full: true },
        { key: 'seoDescription', label: 'توضیح متا', type: 'textarea', rows: 3, full: true },
        { key: 'seoKeywords', label: 'کلیدواژه‌ها', type: 'textarea', rows: 2, full: true },
      ],
    },
  };

  var state = { data: {}, settings: null, pages: null, route: 'overview', editing: null, query: '' };

  /* -------------------------------------------------------------- utils */

  function toast(message, isError) {
    var el = document.createElement('div');
    el.className = 'admin-toast' + (isError ? ' is-error' : '');
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }

  function api(path, options) {
    return fetch(path, Object.assign({ headers: { 'Content-Type': 'application/json' } }, options || {}))
      .then(function (r) {
        return r.json().then(function (data) {
          if (!r.ok) throw new Error(data.error || 'خطا در عملیات');
          return data;
        });
      });
  }

  function get(obj, path) {
    return path.split('.').reduce(function (acc, key) {
      return acc && typeof acc === 'object' ? acc[key] : undefined;
    }, obj);
  }

  function set(obj, path, value) {
    var parts = path.split('.');
    var last = parts.pop();
    var target = parts.reduce(function (acc, key) {
      if (!acc[key] || typeof acc[key] !== 'object') acc[key] = {};
      return acc[key];
    }, obj);
    target[last] = value;
    return obj;
  }

  function dateValue(value) {
    if (!value) return '';
    var d = new Date(value);
    return isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
  }

  function faDate(value) {
    if (!value) return '—';
    var d = new Date(value);
    if (isNaN(d.getTime())) return '—';
    try {
      return new Intl.DateTimeFormat('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
    } catch (e) {
      return d.toISOString().slice(0, 10);
    }
  }

  /* ------------------------------------------------------------- fields */

  function fieldMarkup(field, value) {
    var id = 'f-' + field.key.replace(/\./g, '-');
    var label = '<label for="' + id + '">' + esc(field.label) + (field.required ? ' *' : '') + '</label>';
    var input;
    if (field.type === 'textarea') {
      input = '<textarea id="' + id + '" name="' + field.key + '" rows="' + (field.rows || 4) + '">' + esc(value) + '</textarea>';
    } else if (field.type === 'select') {
      var options = (field.options || []).map(function (opt) {
        var text = field.labels && field.labels[opt] ? field.labels[opt] : opt;
        return '<option value="' + esc(opt) + '"' + (String(value) === String(opt) ? ' selected' : '') + '>' + esc(text) + '</option>';
      }).join('');
      input = '<select id="' + id + '" name="' + field.key + '">' + options + '</select>';
    } else if (field.type === 'check') {
      return '<label class="admin-check" style="grid-column:1/-1"><input type="checkbox" id="' + id + '" name="' + field.key + '"' +
        (value ? ' checked' : '') + '><span>' + esc(field.label) + '</span></label>';
    } else if (field.type === 'image' || field.type === 'file') {
      var accept = field.type === 'image' ? 'image/jpeg,image/png,image/webp,image/avif' : 'application/pdf,image/jpeg,image/png,image/webp';
      input = '<div class="admin-upload">' +
        '<input id="' + id + '" name="' + field.key + '" type="text" value="' + esc(value) + '" placeholder="/uploads/…">' +
        '<label class="btn btn--sm btn--ghost" style="cursor:pointer">انتخاب فایل<input type="file" accept="' + accept + '" data-upload-for="' + field.key + '" hidden></label>' +
        (value && field.type === 'image' ? '<img class="admin-upload__preview" src="' + esc(value) + '" alt="">' : '') +
        '</div>';
    } else if (field.type === 'date') {
      input = '<input id="' + id + '" name="' + field.key + '" type="date" value="' + dateValue(value) + '">';
    } else if (field.type === 'number') {
      input = '<input id="' + id + '" name="' + field.key + '" type="number" value="' + esc(value == null ? '' : value) + '">';
    } else if (field.type === 'password') {
      input = '<input id="' + id + '" name="' + field.key + '" type="password" value="" autocomplete="new-password">';
    } else {
      input = '<input id="' + id + '" name="' + field.key + '" type="text" value="' + esc(value == null ? '' : value) + '"' +
        (field.placeholder ? ' placeholder="' + esc(field.placeholder) + '"' : '') + '>';
    }
    return '<div class="field"' + (field.full ? ' style="grid-column:1/-1"' : '') + '>' + label + input + '</div>';
  }

  function formMarkup(schema, item, submitLabel) {
    var fields = schema.fields.map(function (field) {
      return fieldMarkup(field, item ? get(item, field.key) : (field.type === 'check' ? false : ''));
    }).join('');
    return '<form class="admin-form" data-entity-form>' +
      '<div class="admin-form__grid">' + fields + '</div>' +
      '<div class="admin-form__foot">' +
      '<button class="btn btn--navy" type="submit"><span>' + esc(submitLabel) + '</span></button>' +
      '<button class="btn btn--ghost" type="button" data-cancel>انصراف</button>' +
      '</div></form>';
  }

  /* ------------------------------------------------------------ uploads */

  function bindUploads(root) {
    $$('[data-upload-for]', root).forEach(function (input) {
      input.addEventListener('change', function () {
        var file = input.files && input.files[0];
        if (!file) return;
        if (file.size > 6 * 1024 * 1024) { toast('حجم فایل باید کمتر از ۶ مگابایت باشد.', true); return; }
        var reader = new FileReader();
        reader.onload = function () {
          api('/api/admin/upload', { method: 'POST', body: JSON.stringify({ name: file.name, data: reader.result }) })
            .then(function (res) {
              var target = $('[name="' + input.getAttribute('data-upload-for') + '"]', root);
              if (target) target.value = res.url;
              toast('فایل بارگذاری شد.');
            })
            .catch(function (err) { toast(err.message, true); });
        };
        reader.readAsDataURL(file);
      });
    });
  }

  function collectForm(form, schema) {
    var payload = {};
    schema.fields.forEach(function (field) {
      var el = $('[name="' + field.key + '"]', form);
      if (!el) return;
      var value;
      if (field.type === 'check') value = el.checked;
      else if (field.type === 'number') value = Number(el.value) || 0;
      else if (field.type === 'date') value = el.value ? new Date(el.value + 'T09:00:00Z').toISOString() : '';
      else value = el.value;
      if (field.type === 'password' && !value) return;
      set(payload, field.key, value);
    });
    return payload;
  }

  /* -------------------------------------------------------------- views */

  function setHeader(title, sub) {
    var t = $('[data-admin-title]');
    var s = $('[data-admin-sub]');
    if (t) t.textContent = title;
    if (s) s.textContent = sub || '';
    $$('.admin-menu__link').forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-admin-link') === state.route);
    });
  }

  function renderOverview() {
    var counts = [
      ['news', 'خبر و اطلاعیه', 'file'],
      ['gallery', 'تصویر گالری', 'image'],
      ['achievements', 'افتخار ثبت‌شده', 'medal'],
      ['staff', 'عضو کادر', 'users'],
      ['resources', 'منبع آموزشی', 'book'],
      ['messages', 'پیام دریافتی', 'send'],
    ];
    var cards = counts.map(function (c) {
      var list = state.data[c[0]] || [];
      return '<a class="admin-stat" href="#' + c[0] + '"><span class="ico-wrap">' + c[2] + '</span><strong>' + fa(list.length) + '</strong><span>' + c[1] + '</span></a>';
    }).join('');

    var drafts = (state.data.news || []).filter(function (n) { return n.status === 'draft'; }).length;
    var unverified = (state.data.stats || []).filter(function (s) { return !s.verified; }).length;

    body.innerHTML = '<div class="admin-pane">' +
      '<div class="admin-cards">' + cards + '</div>' +
      '<div class="admin-note">' +
      '<strong>یادآوری انتشار:</strong> آمار مدرسه، افتخارات و اطلاعات تماس تنها پس از تأیید شما در وب‌سایت نمایش داده می‌شود. ' +
      'در حال حاضر ' + fa(drafts) + ' خبر پیش‌نویس و ' + fa(unverified) + ' آمار تأییدنشده وجود دارد.' +
      '</div>' +
      '<div class="admin-note">برای انتشار محتوا از منوی کنار استفاده کنید. همه تغییرات بلافاصله در وب‌سایت اعمال می‌شود.</div>' +
      '</div>';
  }

  function renderCollection(key) {
    var schema = SCHEMAS[key];
    if (!schema) return;
    setHeader(schema.title, schema.sub);
    var items = state.data[key] || [];
    var q = state.query.trim();
    var filtered = q ? items.filter(function (item) { return JSON.stringify(item).indexOf(q) !== -1; }) : items;

    var rows = filtered.map(function (item) {
      var cells = schema.columns.map(function (col) {
        var value = get(item, col.key);
        if (col.type === 'status') {
          var isPub = (value || 'draft') === 'published';
          return '<td><span class="admin-badge ' + (isPub ? 'admin-badge--ok' : 'admin-badge--draft') + '">' + (isPub ? 'منتشرشده' : 'پیش‌نویس') + '</span></td>';
        }
        if (col.type === 'date') return '<td>' + faDate(value) + '</td>';
        if (col.type === 'bool') return '<td>' + (value ? '✓' : '—') + '</td>';
        return '<td>' + esc(value || '—') + '</td>';
      }).join('');
      return '<tr><td>' + (item.image || item.cover || item.photo ? '<img src="' + esc(item.image || item.cover || item.photo) + '" alt="">' : '—') + '</td>' +
        cells +
        '<td><div class="admin-table__actions">' +
        '<button class="round-btn round-btn--sm" data-edit="' + esc(item.id) + '" aria-label="ویرایش">✎</button>' +
        '<button class="round-btn round-btn--sm" data-delete="' + esc(item.id) + '" aria-label="حذف">🗑</button>' +
        '</div></td></tr>';
    }).join('');

    body.innerHTML = '<div class="admin-pane">' +
      '<div class="admin-toolbar">' +
      '<div class="admin-toolbar__actions">' +
      '<button class="btn btn--navy btn--sm" data-new><span>افزودن مورد جدید</span></button>' +
      '<div class="admin-search"><input type="search" placeholder="جستجو…" data-admin-query value="' + esc(state.query) + '"></div>' +
      '</div>' +
      '<span class="admin-hint">' + fa(filtered.length) + ' مورد</span>' +
      '</div>' +
      (filtered.length
        ? '<table class="admin-table"><thead><tr><th></th>' +
          schema.columns.map(function (c) { return '<th>' + esc(c.label) + '</th>'; }).join('') +
          '<th>عملیات</th></tr></thead><tbody>' + rows + '</tbody></table>'
        : '<div class="admin-empty">هنوز موردی ثبت نشده است. با دکمه «افزودن مورد جدید» شروع کنید.</div>') +
      '<div data-form-slot></div>' +
      '</div>';

    var queryInput = $('[data-admin-query]', body);
    if (queryInput) {
      queryInput.addEventListener('input', function () {
        state.query = queryInput.value;
        renderCollection(key);
      });
    }
    $('[data-new]', body).addEventListener('click', function () { openForm(key, null); });
    $$('[data-edit]', body).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var item = items.find(function (i) { return i.id === btn.getAttribute('data-edit'); });
        openForm(key, item);
      });
    });
    $$('[data-delete]', body).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!window.confirm('این مورد حذف شود؟ این عملیات قابل بازگشت نیست.')) return;
        api('/api/admin/collection/' + schema.api + '/' + btn.getAttribute('data-delete'), { method: 'DELETE' })
          .then(function () {
            toast('مورد حذف شد.');
            return loadCollection(key);
          })
          .then(function () { renderCollection(key); })
          .catch(function (err) { toast(err.message, true); });
      });
    });
  }

  function openForm(key, item) {
    var schema = SCHEMAS[key];
    var slot = $('[data-form-slot]', body);
    if (!slot) return;
    slot.innerHTML = '<div style="margin-top:20px">' + formMarkup(schema, item, item ? 'ذخیره تغییرات' : 'ثبت') + '</div>';
    var form = $('[data-entity-form]', slot);
    bindUploads(slot);
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('[data-cancel]', form).addEventListener('click', function () { slot.innerHTML = ''; });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var payload = collectForm(form, schema);
      var url = '/api/admin/collection/' + schema.api + (item ? '/' + item.id : '');
      api(url, { method: item ? 'PUT' : 'POST', body: JSON.stringify(payload) })
        .then(function () {
          toast(item ? 'تغییرات ذخیره شد.' : 'مورد جدید ثبت شد.');
          return loadCollection(key);
        })
        .then(function () { renderCollection(key); })
        .catch(function (err) { toast(err.message, true); });
    });
  }

  function renderSettings(key) {
    var config = SETTINGS_FIELDS[key];
    if (!config) return;
    setHeader(config.title, config.sub);
    var settings = state.settings || {};
    var fields = config.fields.map(function (field) {
      return fieldMarkup(field, get(settings, field.key));
    }).join('');
    body.innerHTML = '<div class="admin-pane">' +
      (config.note ? '<div class="admin-note">' + esc(config.note) + '</div>' : '') +
      '<form class="admin-form" data-settings-form><div class="admin-form__grid">' + fields + '</div>' +
      '<div class="admin-form__foot"><button class="btn btn--navy" type="submit"><span>ذخیره تنظیمات</span></button></div></form>' +
      '</div>';
    var form = $('[data-settings-form]', body);
    bindUploads(body);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var payload = {};
      config.fields.forEach(function (field) {
        var el = $('[name="' + field.key + '"]', form);
        if (!el) return;
        var value = field.type === 'check' ? el.checked : el.value;
        set(payload, field.key, value);
      });
      api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) })
        .then(function (res) {
          state.settings = res.settings;
          toast('تنظیمات ذخیره شد.');
        })
        .catch(function (err) { toast(err.message, true); });
    });
  }

  function renderPages() {
    setHeader('مدیریت صفحات', 'متن صفحات ثابت وب‌سایت');
    var keys = Object.keys(PAGES_SCHEMA);
    var forms = keys.map(function (key) {
      var config = PAGES_SCHEMA[key];
      var page = (state.pages && state.pages[key]) || {};
      var fields = config.fields.map(function (field) { return fieldMarkup(field, page[field.key]); }).join('');
      return '<form class="admin-form" data-page-form="' + key + '"><h2>' + esc(config.title) + '</h2>' +
        '<div class="admin-form__grid">' + fields + '</div>' +
        '<div class="admin-form__foot"><button class="btn btn--navy" type="submit"><span>ذخیره</span></button></div></form>';
    }).join('');
    body.innerHTML = '<div class="admin-pane">' + forms + '</div>';
    $$('[data-page-form]', body).forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var key = form.getAttribute('data-page-form');
        var payload = {};
        PAGES_SCHEMA[key].fields.forEach(function (field) {
          var el = $('[name="' + field.key + '"]', form);
          if (el) payload[field.key] = el.value;
        });
        api('/api/admin/page/' + key, { method: 'PUT', body: JSON.stringify(payload) })
          .then(function (res) {
            state.pages[key] = res.page;
            toast('صفحه ذخیره شد.');
          })
          .catch(function (err) { toast(err.message, true); });
      });
    });
  }

  function renderMessages() {
    setHeader('مدیریت پیام‌های دریافتی', 'پیام‌های ارسال‌شده از فرم تماس');
    var items = state.data.messages || [];
    if (!items.length) {
      body.innerHTML = '<div class="admin-empty">پیامی دریافت نشده است.</div>';
      return;
    }
    body.innerHTML = '<div class="admin-pane">' + items.map(function (msg) {
      return '<article class="admin-form" style="max-width:none">' +
        '<div class="admin-toolbar" style="margin:0">' +
        '<div><strong>' + esc(msg.subject) + '</strong><p class="admin-hint">' + esc(msg.name) + ' · ' + esc(msg.contact) + ' · ' + faDate(msg.createdAt) + '</p></div>' +
        '<div class="admin-table__actions">' +
        (msg.status === 'new' ? '<button class="btn btn--sm btn--ghost" data-read="' + esc(msg.id) + '"><span>علامت خوانده‌شده</span></button>' : '<span class="admin-badge admin-badge--ok">خوانده‌شده</span>') +
        '<button class="round-btn round-btn--sm" data-delete-msg="' + esc(msg.id) + '" aria-label="حذف">🗑</button>' +
        '</div></div>' +
        '<p style="white-space:pre-line;color:var(--ink-soft);font-size:.9rem">' + esc(msg.message) + '</p>' +
        '</article>';
    }).join('') + '</div>';

    $$('[data-read]', body).forEach(function (btn) {
      btn.addEventListener('click', function () {
        api('/api/admin/collection/messages/' + btn.getAttribute('data-read'), { method: 'PUT', body: JSON.stringify({ status: 'read' }) })
          .then(function () { return loadCollection('messages'); })
          .then(renderMessages)
          .catch(function (err) { toast(err.message, true); });
      });
    });
    $$('[data-delete-msg]', body).forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (!window.confirm('این پیام حذف شود؟')) return;
        api('/api/admin/collection/messages/' + btn.getAttribute('data-delete-msg'), { method: 'DELETE' })
          .then(function () { return loadCollection('messages'); })
          .then(renderMessages)
          .catch(function (err) { toast(err.message, true); });
      });
    });
  }

  function renderTour() {
    setHeader('مدیریت فایل‌های سه‌بعدی', 'مدل معماری و تصاویر پانوراما');
    body.innerHTML = '<div class="admin-pane">' +
      '<div class="admin-note">بارگذاری مدل سه‌بعدی (GLB/GLTF) و تصاویر پانوراما برای نسخه فعلی فعال نشده است. ' +
      'تا زمان تأیید مدل معماری، بخش «گشتی در دبیرستان» از نمایش تعاملی تصاویر تأییدشده استفاده می‌کند. ' +
      'برای به‌روزرسانی این بخش، تصاویر را از «مدیریت گالری تصاویر» اضافه کنید.</div>' +
      '<a class="btn btn--ghost" href="#gallery"><span>رفتن به مدیریت گالری</span></a>' +
      '</div>';
  }

  function renderAnnouncements() {
    setHeader('مدیریت اطلاعیه‌ها', 'اطلاعیه‌های آموزشی و اولیا');
    var items = (state.data.news || []).filter(function (n) { return n.category && n.category.indexOf('اطلاعیه') !== -1; });
    body.innerHTML = '<div class="admin-pane">' +
      '<div class="admin-note">اطلاعیه‌ها در همان مجموعه اخبار نگهداری می‌شوند؛ برای افزودن اطلاعیه، در «مدیریت اخبار» دسته‌بندی اطلاعیه را انتخاب کنید.</div>' +
      (items.length
        ? '<table class="admin-table"><thead><tr><th>عنوان</th><th>دسته</th><th>وضعیت</th></tr></thead><tbody>' +
          items.map(function (n) {
            return '<tr><td>' + esc(n.title) + '</td><td>' + esc(n.category) + '</td><td>' +
              (n.status === 'published' ? 'منتشرشده' : 'پیش‌نویس') + '</td></tr>';
          }).join('') + '</tbody></table>'
        : '<div class="admin-empty">اطلاعیه‌ای ثبت نشده است.</div>') +
      '<a class="btn btn--navy btn--sm" href="#news"><span>رفتن به مدیریت اخبار</span></a>' +
      '</div>';
  }

  function renderWeekly() {
    setHeader('مدیریت برنامه هفتگی', 'برنامه هفتگی درسی');
    var items = (state.data.resources || []).filter(function (r) { return r.type === 'برنامه هفتگی'; });
    body.innerHTML = '<div class="admin-pane">' +
      '<div class="admin-note">برنامه‌های هفتگی به‌عنوان منبع آموزشی با نوع «برنامه هفتگی» ثبت می‌شوند و در صفحه آموزش نمایش داده می‌شوند.</div>' +
      (items.length
        ? '<table class="admin-table"><thead><tr><th>عنوان</th><th>پایه</th><th>وضعیت</th></tr></thead><tbody>' +
          items.map(function (r) {
            return '<tr><td>' + esc(r.title) + '</td><td>' + esc(r.grade || '—') + '</td><td>' +
              (r.status === 'published' ? 'منتشرشده' : 'پیش‌نویس') + '</td></tr>';
          }).join('') + '</tbody></table>'
        : '<div class="admin-empty">برنامه هفتگی ثبت نشده است.</div>') +
      '<a class="btn btn--navy btn--sm" href="#resources"><span>افزودن از منابع آموزشی</span></a>' +
      '</div>';
  }

  /* ------------------------------------------------------------- routing */

  var COLLECTION_ROUTES = { news: 1, slides: 1, gallery: 1, achievements: 1, staff: 1, facilities: 1, exams: 1, resources: 1, events: 1, stats: 1, users: 1 };

  function loadCollection(key) {
    return api('/api/admin/collection/' + SCHEMAS[key].api).then(function (res) {
      state.data[key] = res.items;
    });
  }

  function route() {
    var hash = (window.location.hash || '#overview').replace('#', '');
    state.route = hash;
    state.query = '';
    if (hash === 'overview') { setHeader('پیشخوان مدیریت', 'نمای کلی محتوای وب‌سایت'); renderOverview(); return; }
    if (hash === 'announcements') { renderAnnouncements(); return; }
    if (hash === 'weekly') { renderWeekly(); return; }
    if (hash === 'messages') {
      loadCollection('messages').then(renderMessages).catch(function (err) { toast(err.message, true); });
      return;
    }
    if (hash === 'tour') { renderTour(); return; }
    if (hash === 'pages') { renderPages(); return; }
    if (SETTINGS_FIELDS[hash]) { renderSettings(hash); return; }
    if (COLLECTION_ROUTES[hash]) {
      body.innerHTML = '<p class="admin-loading">در حال بارگذاری…</p>';
      loadCollection(hash)
        .then(function () { renderCollection(hash); })
        .catch(function (err) { toast(err.message, true); });
      return;
    }
    setHeader('پیشخوان مدیریت', '');
    renderOverview();
  }

  /* ---------------------------------------------------------------- boot */

  document.addEventListener('DOMContentLoaded', function () {
    Promise.all([
      api('/api/admin/settings'),
      api('/api/admin/collection/news'),
      api('/api/admin/collection/gallery'),
      api('/api/admin/collection/achievements'),
      api('/api/admin/collection/staff'),
      api('/api/admin/collection/resources'),
      api('/api/admin/collection/messages'),
      api('/api/admin/collection/stats'),
    ]).then(function (results) {
      state.settings = results[0].settings;
      state.pages = results[0].pages;
      state.data.news = results[1].items;
      state.data.gallery = results[2].items;
      state.data.achievements = results[3].items;
      state.data.staff = results[4].items;
      state.data.resources = results[5].items;
      state.data.messages = results[6].items;
      state.data.stats = results[7].items;
      route();
    }).catch(function (err) {
      body.innerHTML = '<div class="admin-empty">' + esc(err.message) + '</div>';
    });

    window.addEventListener('hashchange', route);

    var logout = $('[data-logout]');
    if (logout) {
      logout.addEventListener('click', function () {
        api('/api/admin/logout', { method: 'POST' }).then(function () { window.location.href = '/admin/login'; });
      });
    }
    var menuBtn = $('[data-admin-menu]');
    var side = $('.admin-side');
    if (menuBtn && side) {
      menuBtn.addEventListener('click', function () { side.classList.toggle('is-open'); });
    }
  });
})();
