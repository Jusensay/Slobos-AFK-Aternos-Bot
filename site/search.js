'use strict';

const store = require('./store');

const AR_TO_FA = { 'ي': 'ی', 'ى': 'ی', 'ك': 'ک', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ی' };
const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

function normalize(value) {
  return String(value == null ? '' : value)
    .replace(/[\u064B-\u0652\u200c\u200f\u200e\u0640]/g, ' ')
    .replace(/[يكأإآةؤئ]/g, (ch) => AR_TO_FA[ch] || ch)
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

const STATIC_PAGES = [
  { title: 'صفحه اصلی', url: '/', text: 'دبیرستان سمپاد شهید بهشتی بهشهر' },
  { title: 'درباره مدرسه', url: '/about', text: 'معرفی مدرسه، سازمان سمپاد، رسالت و ارزش‌ها' },
  { title: 'آموزش و منابع آموزشی', url: '/education', text: 'جزوات، نمونه سؤال، برنامه هفتگی و امتحانات' },
  { title: 'پژوهش و نوآوری', url: '/research', text: 'آزمایشگاه، طرح‌های پژوهشی و المپیادها' },
  { title: 'تالار افتخارات', url: '/achievements', text: 'دستاوردهای علمی، فرهنگی و ورزشی' },
  { title: 'اخبار و اطلاعیه‌ها', url: '/news', text: 'اخبار مدرسه و اطلاعیه‌های آموزشی' },
  { title: 'گالری تصاویر', url: '/gallery', text: 'تصاویر ساختمان و فضاهای آموزشی' },
  { title: 'کتابخانه', url: '/library', text: 'کتابخانه و منابع مطالعاتی مدرسه' },
  { title: 'کادر آموزشی و اجرایی', url: '/staff', text: 'مدیریت، دبیران، مشاوران و کادر اجرایی' },
  { title: 'پذیرش و ثبت‌نام', url: '/admissions', text: 'شرایط ورود و مراحل ثبت‌نام' },
  { title: 'امکانات مدرسه', url: '/facilities', text: 'آزمایشگاه، کتابخانه، سالن اجتماعات' },
  { title: 'ارتباط با ما', url: '/contact', text: 'نشانی، تلفن و فرم ارسال پیام' },
];

function collect() {
  const items = [];

  STATIC_PAGES.forEach((page) => items.push({ ...page, group: 'صفحات مدرسه' }));

  store.published('news').forEach((article) => {
    items.push({
      title: article.title,
      url: `/news/${article.slug}`,
      text: article.summary || '',
      group: article.category && article.category.includes('اطلاعیه') ? 'اطلاعیه‌ها' : 'اخبار',
      extra: article.category || '',
    });
  });

  store.published('resources').forEach((item) => {
    items.push({
      title: item.title,
      url: '/education',
      text: [item.type, item.grade, item.subject].filter(Boolean).join(' · '),
      group: 'منابع آموزشی',
      extra: item.type || '',
    });
  });

  store.published('exams').forEach((item) => {
    items.push({
      title: item.title,
      url: '/education#exams',
      text: [item.grade, item.subject].filter(Boolean).join(' · '),
      group: 'برنامه امتحانات',
      extra: item.grade || '',
    });
  });

  store.published('achievements').forEach((item) => {
    items.push({
      title: item.title,
      url: '/achievements',
      text: [item.category, item.academicYear].filter(Boolean).join(' · '),
      group: 'افتخارات',
      extra: item.category || '',
    });
  });

  store.published('gallery').forEach((item) => {
    items.push({ title: item.title, url: '/gallery', text: item.caption || '', group: 'گالری تصاویر', extra: item.category || '' });
  });

  store.published('facilities').forEach((item) => {
    items.push({ title: item.title, url: '/facilities', text: item.description || '', group: 'امکانات مدرسه' });
  });

  return items;
}

function searchAll(query, limit = 40) {
  const q = normalize(query);
  if (!q) return [];
  const tokens = q.split(' ').filter(Boolean);
  return collect()
    .map((item) => {
      const haystack = normalize(`${item.title} ${item.text} ${item.extra || ''} ${item.group}`);
      let score = 0;
      tokens.forEach((token) => {
        if (normalize(item.title).includes(token)) score += 5;
        else if (haystack.includes(token)) score += 2;
      });
      return { ...item, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

module.exports = { normalize, searchAll };
