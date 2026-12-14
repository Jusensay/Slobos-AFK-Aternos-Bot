'use strict';

/**
 * First-boot content seed.
 * Only information supplied by the school (or its public identity) is present;
 * everything that needs verification — statistics, achievements, staff,
 * contact details, dates — starts empty and is entered by the administrator.
 */

module.exports = {
  settings: {
    schoolName: 'دبیرستان سمپاد شهید بهشتی بهشهر',
    shortName: 'سمپاد بهشهر',
    org: 'سازمان ملی پرورش استعدادهای درخشان',
    slogan: 'آینده از اینجا آغاز می‌شود.',
    heroLabel: 'سازمان ملی پرورش استعدادهای درخشان',
    heroTitle: 'دبیرستان سمپاد\nشهید بهشتی بهشهر',
    heroSubtitle: 'جایی برای شکوفایی استعدادها و ساختن آینده',
    heroText: 'در مسیر دانش، خلاقیت و نوآوری؛ برای پرورش نسلی توانمند، اندیشمند و آینده‌ساز.',
    heroPrimaryLabel: 'آشنایی با مدرسه',
    heroPrimaryHref: '/about',
    heroSecondaryLabel: 'آخرین اخبار و اطلاعیه‌ها',
    heroSecondaryHref: '/news',
    welcomeTitle: 'به خانواده بزرگ سمپاد خوش آمدید',
    welcomeText:
      'دبیرستان سمپاد شهید بهشتی بهشهر، محیطی برای رشد استعدادها، پرورش تفکر خلاق و دستیابی به افق‌های تازه علمی و فرهنگی است. هدف ما ایجاد فضایی پویا برای یادگیری، پژوهش، مسئولیت‌پذیری و ساختن آینده‌ای روشن‌تر است.',
    principalName: '',
    principalRole: '',
    principalText: '',
    principalPhoto: '',
    contact: {
      address: '',
      phone: '',
      email: '',
      hours: '',
      mapEmbed: '',
      mapUrl: '',
    },
    social: [],
    libraryUrl: '',
    admissionUrl: '',
    introEnabled: true,
    defaultTheme: 'light',
    seoTitle: 'دبیرستان سمپاد شهید بهشتی بهشهر | مدرسه تیزهوشان بهشهر',
    seoDescription:
      'وب‌سایت رسمی دبیرستان سمپاد شهید بهشتی بهشهر؛ مدرسه استعدادهای درخشان در بهشهر، مازندران. آموزش، پژوهش، افتخارات، اخبار و اطلاعیه‌های مدرسه.',
    seoKeywords:
      'دبیرستان سمپاد شهید بهشتی بهشهر، مدرسه تیزهوشان بهشهر، دبیرستان شهید بهشتی بهشهر، سمپاد بهشهر، استعدادهای درخشان بهشهر، مدارس تیزهوشان مازندران',
  },

  pages: {
    about: {
      intro:
        'دبیرستان سمپاد شهید بهشتی بهشهر، محیطی برای رشد استعدادها، پرورش تفکر خلاق و دستیابی به افق‌های تازه علمی و فرهنگی است. هدف ما ایجاد فضایی پویا برای یادگیری، پژوهش، مسئولیت‌پذیری و ساختن آینده‌ای روشن‌تر است.',
      organization:
        'سازمان ملی پرورش استعدادهای درخشان (سمپاد)، نهاد رسمی شناسایی، هدایت و پرورش دانش‌آموزان مستعد در ایران است و دبیرستان سمپاد شهید بهشتی بهشهر یکی از مدارس زیرمجموعه این سازمان در استان مازندران است.',
      history: '',
      mission: '',
      values: '',
      vision: '',
    },
    admissions: {
      intro:
        'پذیرش دانش‌آموزان در دبیرستان سمپاد شهید بهشتی بهشهر، از طریق سامانه رسمی سازمان ملی پرورش استعدادهای درخشان انجام می‌شود. شرایط ورود، زمان‌بندی آزمون‌ها و مراحل ثبت‌نام هر سال از سوی سازمان اعلام و در همین صفحه به‌روزرسانی می‌شود.',
      conditions: '',
      schedule: '',
      guide: '',
      faq: '',
    },
    library: {
      intro:
        'کتابخانه دبیرستان سمپاد شهید بهشتی بهشهر، فضایی برای مطالعه، پژوهش و دسترسی به منابع علمی و فرهنگی است. فهرست منابع و تازه‌های کتابخانه از طریق بخش مدیریت به‌روزرسانی می‌شود.',
    },
  },

  slides: [
    {
      id: 'slide-building',
      order: 1,
      image: '/assets/img/hero-building.webp',
      alt: 'نمای ساختمان دبیرستان سمپاد شهید بهشتی بهشهر',
      caption: 'ساختمان اصلی مدرسه',
      status: 'published',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ],

  stats: [
    { id: 'stat-students', order: 1, label: 'دانش‌آموز', value: '', suffix: '', icon: 'users', verified: false },
    { id: 'stat-teachers', order: 2, label: 'کادر آموزشی', value: '', suffix: '', icon: 'teacher', verified: false },
    { id: 'stat-honors', order: 3, label: 'افتخار علمی و فرهنگی', value: '', suffix: '', icon: 'trophy', verified: false },
    { id: 'stat-labs', order: 4, label: 'آزمایشگاه تخصصی', value: '', suffix: '', icon: 'flask', verified: false },
    { id: 'stat-years', order: 5, label: 'سال فعالیت آموزشی', value: '', suffix: '', icon: 'clock', verified: false },
  ],

  cards: [
    {
      id: 'card-education',
      order: 1,
      title: 'آموزش و برنامه‌های درسی',
      text: 'برنامه‌های آموزشی متنوع و متناسب با پرورش استعدادها',
      image: '/assets/img/card-classroom.webp',
      icon: 'graduation',
      href: '/education',
      illustrative: true,
      status: 'published',
    },
    {
      id: 'card-research',
      order: 2,
      title: 'پژوهش و فعالیت‌های علمی',
      text: 'حمایت از ایده‌های پژوهشی و تقویت روحیه تحقیق و نوآوری',
      image: '/assets/img/card-lab.webp',
      icon: 'flask',
      href: '/research',
      illustrative: true,
      status: 'published',
    },
    {
      id: 'card-honors',
      order: 3,
      title: 'المپیادها و افتخارات',
      text: 'دستاوردهای علمی، فرهنگی و ورزشی دانش‌آموزان',
      image: '/assets/img/card-trophy.webp',
      icon: 'trophy',
      href: '/achievements',
      illustrative: true,
      status: 'published',
    },
    {
      id: 'card-library',
      order: 4,
      title: 'کتابخانه و منابع آموزشی',
      text: 'دسترسی به منابع متنوع مطالعاتی و پژوهشی',
      image: '/assets/img/card-library.webp',
      icon: 'book',
      href: '/library',
      illustrative: true,
      status: 'published',
    },
  ],

  gallery: [
    {
      id: 'g-building',
      order: 1,
      title: 'نمای ساختمان مدرسه',
      caption: 'نمای اصلی ساختمان دبیرستان سمپاد شهید بهشتی بهشهر',
      category: 'ساختمان مدرسه',
      image: '/assets/img/hero-building.webp',
      illustrative: false,
      status: 'published',
    },
    {
      id: 'g-classroom',
      order: 2,
      title: 'فضای آموزشی',
      caption: 'تصویر نمونه از فضای کلاس درس',
      category: 'فضای آموزشی',
      image: '/assets/img/card-classroom.webp',
      illustrative: true,
      status: 'published',
    },
    {
      id: 'g-lab',
      order: 3,
      title: 'آزمایشگاه',
      caption: 'تصویر نمونه از آزمایشگاه علوم',
      category: 'آزمایشگاه‌ها',
      image: '/assets/img/card-lab.webp',
      illustrative: true,
      status: 'published',
    },
    {
      id: 'g-library',
      order: 4,
      title: 'کتابخانه',
      caption: 'تصویر نمونه از فضای کتابخانه',
      category: 'کتابخانه',
      image: '/assets/img/card-library.webp',
      illustrative: true,
      status: 'published',
    },
    {
      id: 'g-honors',
      order: 5,
      title: 'افتخارات',
      caption: 'تصویر نمونه از جام‌ها و افتخارات',
      category: 'مراسم مدرسه',
      image: '/assets/img/card-trophy.webp',
      illustrative: true,
      status: 'published',
    },
  ],

  news: [],
  achievements: [],
  staff: [],
  resources: [],
  exams: [],
  facilities: [],
  events: [],
  messages: [],
  users: [],
};
