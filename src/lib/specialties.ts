import { text, type Copy, type Library, type Site } from './model';
import { EMPTY_PERMISSIONS, normalizeAssistant } from './payroll';

export type SpecialtyId =
  | 'physics'
  | 'chemistry'
  | 'biology'
  | 'math'
  | 'geology'
  | 'science'
  | 'arabic'
  | 'english'
  | 'french'
  | 'german'
  | 'history'
  | 'geography'
  | 'philosophy'
  | 'psychology'
  | 'economics'
  | 'programming'
  | 'islamic'
  | 'custom';

export type SpecialtyCategory = 'science' | 'language' | 'humanities' | 'other';

export type SpecialtyPalette = {
  brand: string;
  brandDark: string;
  brandLight: string;
  brandLine: string;
  wash: string;
  darkBrand: string;
  darkBrandHover: string;
  darkBrandLight: string;
  darkBrandLine: string;
  darkWash: string;
  // Hero-specific atmospheric colors (matching the soft pastel physics hero aesthetic)
  heroGlow: string;
  heroBg: string;
  heroDarkGlow: string;
  heroDarkBg: string;
  halo: string;
  haloDark: string;
  orbit: string;
  formula: string;
  formulaDark: string;
  grid: string;
  btnFrom: string;
  btnTo: string;
  btnShadow: string;
  trialBg: string;
  accent: string;
};

export type Specialty = {
  id: SpecialtyId;
  category: SpecialtyCategory;
  label: Copy;
  subject: Copy;
  subtitle: Copy;
  headline: Copy;
  defaultHero: Copy;
  jobTitle: Copy;
  icon: string;
  iconW: number;
  iconH: number;
  iconTilt: number;
  iconSize: string;
  doodleWidth?: string;
  doodleTilt?: number;
  palette: SpecialtyPalette;
};

export const SPECIALTY_IDS: SpecialtyId[] = [
  'physics',
  'chemistry',
  'biology',
  'math',
  'geology',
  'science',
  'arabic',
  'english',
  'french',
  'german',
  'history',
  'geography',
  'philosophy',
  'psychology',
  'economics',
  'programming',
  'islamic',
  'custom',
];

export const SPECIALTY_CATEGORIES: { id: 'all' | SpecialtyCategory; label: Copy }[] = [
  { id: 'all', label: text('كل التخصصات', 'All') },
  { id: 'science', label: text('المواد العلمية', 'Sciences') },
  { id: 'language', label: text('اللغات', 'Languages') },
  { id: 'humanities', label: text('المواد الأدبية', 'Humanities') },
  { id: 'other', label: text('تقنية وأخرى', 'Tech & more') },
];

export const SPECIALTIES: Specialty[] = [
  {
    id: 'physics',
    category: 'science',
    label: text('الفيزياء', 'Physics'),
    subject: text('الفيزياء', 'Physics'),
    subtitle: text('فيزياء الثانوية العامة', 'Secondary Physics'),
    headline: text('الفيزياء ببساطة', 'Physics made simple'),
    defaultHero: text(
      'شرح مبسّط وتدريبات تفاعلية ومتابعة مستمرة لكل صفوف المرحلة الثانوية، علشان توصل للدرجة النهائية.',
      'Clear lessons, interactive practice and personal support for every secondary year. Aim for your best results.',
    ),
    jobTitle: text('مدرس الفيزياء', 'Physics Teacher'),
    icon: '/images/physics-a.png',
    iconW: 268,
    iconH: 250,
    iconTilt: -13,
    iconSize: '18.6%',
    palette: {
      brand: '#6342ea',
      brandDark: '#4c2acb',
      brandLight: '#eeeaff',
      brandLine: '#ded6ff',
      wash: '#f6f5ff',
      darkBrand: '#a998ff',
      darkBrandHover: '#b9aaff',
      darkBrandLight: '#302955',
      darkBrandLine: '#484075',
      darkWash: '#181831',
      heroGlow: '#e4e0ff',
      heroBg: 'linear-gradient(107deg, #f2efff 0%, #f5f4ff 37%, #fafaff 72%, #f7f7ff 100%)',
      heroDarkGlow: '#302959',
      heroDarkBg: 'linear-gradient(110deg, #16152c, #12182e)',
      halo: 'linear-gradient(142deg, #d3ccff 0%, #b7aafa 45%, #9d8aee 100%)',
      haloDark: 'linear-gradient(140deg, #6d59c6, #473ca2)',
      orbit: '#9782f6',
      formula: '#7755ee',
      formulaDark: '#b09bff',
      grid: '#775bc513',
      btnFrom: '#5736dd',
      btnTo: '#714df7',
      btnShadow: '#6740e92e',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #5228e8, transparent 59%), linear-gradient(120deg, #301a77, #7754ee)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'chemistry',
    category: 'science',
    label: text('الكيمياء', 'Chemistry'),
    subject: text('الكيمياء', 'Chemistry'),
    subtitle: text('كيمياء الثانوية العامة', 'Secondary Chemistry'),
    headline: text('الكيمياء ببساطة', 'Chemistry made easy'),
    defaultHero: text(
      'افهم المعادلات والتفاعلات بتجارب واضحة وحلّ أفكار الامتحان خطوة بخطوة، من غير حفظ عشوائي.',
      'Master reactions and equations with clear visual experiments and step-by-step exam problem solving.',
    ),
    jobTitle: text('مدرس الكيمياء', 'Chemistry Teacher'),
    icon: '/images/physics-a.png',
    iconW: 162,
    iconH: 260,
    iconTilt: -12,
    iconSize: '15.2%',
    palette: {
      brand: '#0f766e',
      brandDark: '#115e59',
      brandLight: '#e0f7f4',
      brandLine: '#b8ebe4',
      wash: '#f0fbf9',
      darkBrand: '#5eead4',
      darkBrandHover: '#99f6e4',
      darkBrandLight: '#163e3c',
      darkBrandLine: '#235956',
      darkWash: '#102426',
      heroGlow: '#c9f3ec',
      heroBg: 'linear-gradient(107deg, #e7faf6 0%, #effcf9 37%, #f8fdfc 72%, #f2fbf9 100%)',
      heroDarkGlow: '#174341',
      heroDarkBg: 'linear-gradient(110deg, #0f2023, #101b28)',
      halo: 'linear-gradient(142deg, #b6f0e6 0%, #7ee0d2 45%, #46c3b4 100%)',
      haloDark: 'linear-gradient(140deg, #21857c, #135955)',
      orbit: '#2bb5a5',
      formula: '#0d9488',
      formulaDark: '#5eead4',
      grid: '#0f766e14',
      btnFrom: '#0d6e66',
      btnTo: '#149e92',
      btnShadow: '#0f766e30',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #0d9488, transparent 59%), linear-gradient(120deg, #0b3d3a, #149e92)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'biology',
    category: 'science',
    label: text('الأحياء', 'Biology'),
    subject: text('الأحياء', 'Biology'),
    subtitle: text('أحياء الثانوية العامة', 'Secondary Biology'),
    headline: text('الأحياء ببساطة', 'Biology made simple'),
    defaultHero: text(
      'رحلة ممتعة لفهم الخلية والوراثة وجسم الإنسان برسومات توضيحية وتدريبات على نظام الامتحان الحديث.',
      'Explore cells, genetics and the human body with vivid diagrams and modern exam-focused practice.',
    ),
    jobTitle: text('مدرس الأحياء', 'Biology Teacher'),
    icon: '/images/physics-a.png',
    iconW: 192,
    iconH: 260,
    iconTilt: -10,
    iconSize: '16.5%',
    palette: {
      brand: '#15803d',
      brandDark: '#166534',
      brandLight: '#e3f9ea',
      brandLine: '#bcedcc',
      wash: '#f2fcf5',
      darkBrand: '#6ee79a',
      darkBrandHover: '#86efac',
      darkBrandLight: '#173e28',
      darkBrandLine: '#255a3c',
      darkWash: '#102319',
      heroGlow: '#cdf4d8',
      heroBg: 'linear-gradient(107deg, #eafbf0 0%, #f1fcf4 37%, #f9fefb 72%, #f3fcf6 100%)',
      heroDarkGlow: '#1b422a',
      heroDarkBg: 'linear-gradient(110deg, #102019, #101b24)',
      halo: 'linear-gradient(142deg, #bcf1cc 0%, #86dfa2 45%, #51c277 100%)',
      haloDark: 'linear-gradient(140deg, #278a4e, #185e35)',
      orbit: '#34b362',
      formula: '#169245',
      formulaDark: '#6ee79a',
      grid: '#15803d14',
      btnFrom: '#137237',
      btnTo: '#22a352',
      btnShadow: '#15803d30',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #16a34a, transparent 59%), linear-gradient(120deg, #0d3f22, #22a352)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'math',
    category: 'science',
    label: text('الرياضيات', 'Mathematics'),
    subject: text('الرياضيات', 'Mathematics'),
    subtitle: text('رياضيات الثانوية العامة', 'Secondary Math'),
    headline: text('الرياضيات ببساطة', 'Math made simple'),
    defaultHero: text(
      'من الجبر والتفاضل إلى الهندسة والاستاتيكا؛ تأسيس قوي وأفكار سريعة تخليك تحلّ أي مسألة بثقة.',
      'From algebra and calculus to geometry — build sharp intuition and solve every problem with confidence.',
    ),
    jobTitle: text('مدرس الرياضيات', 'Mathematics Teacher'),
    icon: '/images/physics-a.png',
    iconW: 205,
    iconH: 260,
    iconTilt: -10,
    iconSize: '17.2%',
    palette: {
      brand: '#1d4ed8',
      brandDark: '#1e40af',
      brandLight: '#e6efff',
      brandLine: '#c5d9ff',
      wash: '#f3f7ff',
      darkBrand: '#93b4ff',
      darkBrandHover: '#b1c9ff',
      darkBrandLight: '#1c2f5c',
      darkBrandLine: '#2d4680',
      darkWash: '#121b31',
      heroGlow: '#d5e4ff',
      heroBg: 'linear-gradient(107deg, #ebf2ff 0%, #f1f6ff 37%, #f9fbff 72%, #f4f8ff 100%)',
      heroDarkGlow: '#1e3263',
      heroDarkBg: 'linear-gradient(110deg, #11192e, #10172b)',
      halo: 'linear-gradient(142deg, #c2d8ff 0%, #94b9ff 45%, #6596f5 100%)',
      haloDark: 'linear-gradient(140deg, #3b67cc, #274494)',
      orbit: '#5b8ef2',
      formula: '#2563eb',
      formulaDark: '#93b4ff',
      grid: '#1d4ed814',
      btnFrom: '#1b47c7',
      btnTo: '#356cf2',
      btnShadow: '#1d4ed830',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #2563eb, transparent 59%), linear-gradient(120deg, #132c73, #356cf2)',
      accent: '#ff9f1c',
    },
  },
  {
    id: 'geology',
    category: 'science',
    label: text('الجيولوجيا', 'Geology'),
    subject: text('الجيولوجيا', 'Geology'),
    subtitle: text('جيولوجيا وعلوم بيئة', 'Geology & Earth Science'),
    headline: text('الجيولوجيا ببساطة', 'Geology made simple'),
    defaultHero: text(
      'اكتشف أسرار الأرض والصخور والمعادن وعلوم البيئة بشرح شيّق وخرائط وقطاعات تخلي المنهج أسهل ما يكون.',
      'Uncover rocks, minerals, strata and environmental science with vivid visuals and clear exam drills.',
    ),
    jobTitle: text('مدرس الجيولوجيا', 'Geology Teacher'),
    icon: '/images/physics-a.png',
    iconW: 226,
    iconH: 260,
    iconTilt: -8,
    iconSize: '18%',
    palette: {
      brand: '#b45309',
      brandDark: '#92400e',
      brandLight: '#fef0dc',
      brandLine: '#fbdcb0',
      wash: '#fff8ee',
      darkBrand: '#fbbf63',
      darkBrandHover: '#fcd388',
      darkBrandLight: '#473018',
      darkBrandLine: '#664523',
      darkWash: '#231b12',
      heroGlow: '#fde3be',
      heroBg: 'linear-gradient(107deg, #fff3e2 0%, #fff7ec 37%, #fffcf7 72%, #fff8ef 100%)',
      heroDarkGlow: '#4a3019',
      heroDarkBg: 'linear-gradient(110deg, #211810, #1a1620)',
      halo: 'linear-gradient(142deg, #fbd7a3 0%, #f3b568 45%, #e18f3b 100%)',
      haloDark: 'linear-gradient(140deg, #a66224, #703e14)',
      orbit: '#db8632',
      formula: '#c25e0c',
      formulaDark: '#fbbf63',
      grid: '#b4530914',
      btnFrom: '#9f4808',
      btnTo: '#d46b14',
      btnShadow: '#b4530930',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #d97706, transparent 59%), linear-gradient(120deg, #5c2a08, #d46b14)',
      accent: '#f59e0b',
    },
  },
  {
    id: 'science',
    category: 'science',
    label: text('العلوم', 'Science'),
    subject: text('العلوم', 'Science'),
    subtitle: text('العلوم للمرحلة الإعدادية', 'General Science'),
    headline: text('العلوم ببساطة', 'Science made simple'),
    defaultHero: text(
      'تأسيس علمي ممتع يجمع بين التجربة والفهم والتطبيق، مع تدريبات شيّقة ومتابعة مستمرة لكل طالب.',
      'Fun, visual science lessons blending curiosity, experiments and steady practice for every student.',
    ),
    jobTitle: text('مدرس العلوم', 'Science Teacher'),
    icon: '/images/physics-a.png',
    iconW: 169,
    iconH: 260,
    iconTilt: -10,
    iconSize: '15.8%',
    palette: {
      brand: '#4f46e5',
      brandDark: '#4338ca',
      brandLight: '#ecebff',
      brandLine: '#d6d4ff',
      wash: '#f5f5ff',
      darkBrand: '#a5b4fc',
      darkBrandHover: '#c7d2fe',
      darkBrandLight: '#282a59',
      darkBrandLine: '#3d407d',
      darkWash: '#151830',
      heroGlow: '#dce0ff',
      heroBg: 'linear-gradient(107deg, #eef0ff 0%, #f3f5ff 37%, #fafbff 72%, #f5f7ff 100%)',
      heroDarkGlow: '#272c5c',
      heroDarkBg: 'linear-gradient(110deg, #13162d, #10192b)',
      halo: 'linear-gradient(142deg, #c9d2ff 0%, #9fb0fb 45%, #758df0 100%)',
      haloDark: 'linear-gradient(140deg, #5464c9, #394499)',
      orbit: '#6f85f0',
      formula: '#4f46e5',
      formulaDark: '#a5b4fc',
      grid: '#4f46e513',
      btnFrom: '#4338ca',
      btnTo: '#6366f1',
      btnShadow: '#4f46e530',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #4f46e5, transparent 59%), linear-gradient(120deg, #251f6e, #6366f1)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'arabic',
    category: 'language',
    label: text('اللغة العربية', 'Arabic'),
    subject: text('اللغة العربية', 'Arabic'),
    subtitle: text('لغة عربية · ثانوية عامة', 'Arabic Language'),
    headline: text('العربي ببساطة', 'Arabic made simple'),
    defaultHero: text(
      'نحو وبلاغة وأدب ونصوص بأسلوب سهل وممتع، وتدريب عملي على القراءة المتحررة والتعبير لتقفيل المادة.',
      'Master Arabic grammar, rhetoric and literature with engaging lessons and focused reading practice.',
    ),
    jobTitle: text('مدرس اللغة العربية', 'Arabic Language Teacher'),
    icon: '/images/specs/arabic.webp',
    iconW: 211,
    iconH: 260,
    iconTilt: -9,
    iconSize: '17.4%',
    doodleWidth: '18%',
    doodleTilt: -6,
    palette: {
      brand: '#9f1239',
      brandDark: '#881337',
      brandLight: '#fde8ee',
      brandLine: '#f9c8d6',
      wash: '#fff4f7',
      darkBrand: '#fda4af',
      darkBrandHover: '#fecdd3',
      darkBrandLight: '#491d2d',
      darkBrandLine: '#692a41',
      darkWash: '#24141c',
      heroGlow: '#fbdbe4',
      heroBg: 'linear-gradient(107deg, #fef0f3 0%, #fff5f7 37%, #fffbfc 72%, #fff6f4 100%)',
      heroDarkGlow: '#471d2c',
      heroDarkBg: 'linear-gradient(110deg, #22131b, #1a1524)',
      halo: 'linear-gradient(142deg, #f9cad6 0%, #ef9eb3 45%, #d96f8c 100%)',
      haloDark: 'linear-gradient(140deg, #9e3252, #6b1d36)',
      orbit: '#d46685',
      formula: '#a81942',
      formulaDark: '#fda4af',
      grid: '#9f123912',
      btnFrom: '#8b1033',
      btnTo: '#be1c4b',
      btnShadow: '#9f123930',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #be123c, transparent 59%), linear-gradient(120deg, #520c22, #be1c4b)',
      accent: '#f59e0b',
    },
  },
  {
    id: 'english',
    category: 'language',
    label: text('اللغة الإنجليزية', 'English'),
    subject: text('اللغة الإنجليزية', 'English'),
    subtitle: text('إنجليزي الثانوية العامة', 'English Language'),
    headline: text('الإنجليزي ببساطة', 'English made easy'),
    defaultHero: text(
      'قواعد وكلمات ومهارات ترجمة ومقال بطريقة عملية ممتعة، مع تدريبات مستمرة تضمن لك أعلى درجة.',
      'Grammar, vocabulary, translation and essay writing taught practically for fluent, confident results.',
    ),
    jobTitle: text('مدرس اللغة الإنجليزية', 'English Teacher'),
    icon: '/images/specs/english.webp',
    iconW: 239,
    iconH: 260,
    iconTilt: -8,
    iconSize: '18.5%',
    doodleWidth: '18.5%',
    palette: {
      brand: '#2563eb',
      brandDark: '#1d4ed8',
      brandLight: '#e7f0ff',
      brandLine: '#c9ddff',
      wash: '#f3f7ff',
      darkBrand: '#93c5fd',
      darkBrandHover: '#bfdbfe',
      darkBrandLight: '#1c325e',
      darkBrandLine: '#2d4b85',
      darkWash: '#111c32',
      heroGlow: '#d7e6ff',
      heroBg: 'linear-gradient(107deg, #ecf3ff 0%, #f3f7ff 37%, #fafcff 72%, #fff6f4 100%)',
      heroDarkGlow: '#1e3561',
      heroDarkBg: 'linear-gradient(110deg, #111a2f, #1a1728)',
      halo: 'linear-gradient(142deg, #c5dcff 0%, #99c0ff 45%, #6da1f7 100%)',
      haloDark: 'linear-gradient(140deg, #3a6cd1, #264899)',
      orbit: '#5d95f5',
      formula: '#2563eb',
      formulaDark: '#93c5fd',
      grid: '#2563eb13',
      btnFrom: '#1d4ed8',
      btnTo: '#3b82f6',
      btnShadow: '#2563eb30',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #2563eb, transparent 59%), linear-gradient(120deg, #142e75, #3b82f6)',
      accent: '#ff7b54',
    },
  },
  {
    id: 'french',
    category: 'language',
    label: text('اللغة الفرنسية', 'French'),
    subject: text('اللغة الفرنسية', 'French'),
    subtitle: text('فرنساوي الثانوية العامة', 'French Language'),
    headline: text('الفرنساوي ببساطة', 'French made simple'),
    defaultHero: text(
      'تعلّم اللغة الفرنسية من الصفر حتى الإتقان؛ نطق صحيح وقواعد مبسطة ومواقف وأسئلة امتحان كاملة.',
      'Learn French with clear pronunciation, effortless grammar and full exam-ready dialogues.',
    ),
    jobTitle: text('مدرس اللغة الفرنسية', 'French Teacher'),
    icon: '/images/specs/french.webp',
    iconW: 191,
    iconH: 260,
    iconTilt: -9,
    iconSize: '16.5%',
    doodleWidth: '18%',
    palette: {
      brand: '#be123c',
      brandDark: '#9f1239',
      brandLight: '#ffe9ef',
      brandLine: '#ffc9d8',
      wash: '#fff4f7',
      darkBrand: '#fda4bd',
      darkBrandHover: '#fecdd9',
      darkBrandLight: '#4d1e30',
      darkBrandLine: '#6e2d46',
      darkWash: '#24141d',
      heroGlow: '#ffd8e3',
      heroBg: 'linear-gradient(107deg, #ffeff4 0%, #fff4f7 37%, #fffbfc 72%, #fff6f8 100%)',
      heroDarkGlow: '#4d1f32',
      heroDarkBg: 'linear-gradient(110deg, #24131c, #171729)',
      halo: 'linear-gradient(142deg, #ffc7d6 0%, #f598b2 45%, #e26d8f 100%)',
      haloDark: 'linear-gradient(140deg, #ad395c, #75223d)',
      orbit: '#e0678b',
      formula: '#be123c',
      formulaDark: '#fda4bd',
      grid: '#be123c12',
      btnFrom: '#a61036',
      btnTo: '#db2759',
      btnShadow: '#be123c30',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #e11d48, transparent 59%), linear-gradient(120deg, #5c0d24, #db2759)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'german',
    category: 'language',
    label: text('اللغة الألمانية', 'German'),
    subject: text('اللغة الألمانية', 'German'),
    subtitle: text('ألماني الثانوية العامة', 'German Language'),
    headline: text('الألماني ببساطة', 'German made simple'),
    defaultHero: text(
      'قواعد الألماني بشكل منظّم وسهل الحفظ، ومفردات ومحادثات وتدريبات متدرّجة تخليك تقفّل الامتحان.',
      'Structured, memorable German grammar, vocabulary and dialogues built for top exam performance.',
    ),
    jobTitle: text('مدرس اللغة الألمانية', 'German Teacher'),
    icon: '/images/specs/german.webp',
    iconW: 245,
    iconH: 260,
    iconTilt: -7,
    iconSize: '19%',
    doodleWidth: '18%',
    palette: {
      brand: '#3730a3',
      brandDark: '#312e81',
      brandLight: '#ecebff',
      brandLine: '#d4d2fb',
      wash: '#f5f5fd',
      darkBrand: '#a5b4fc',
      darkBrandHover: '#c7d2fe',
      darkBrandLight: '#282754',
      darkBrandLine: '#3f3d78',
      darkWash: '#15152b',
      heroGlow: '#dfdefa',
      heroBg: 'linear-gradient(107deg, #f0effc 0%, #f5f5fd 37%, #fbfbfe 72%, #fffaf0 100%)',
      heroDarkGlow: '#2b2957',
      heroDarkBg: 'linear-gradient(110deg, #151529, #1b1824)',
      halo: 'linear-gradient(142deg, #cfcdf5 0%, #a9a6eb 45%, #817dd9 100%)',
      haloDark: 'linear-gradient(140deg, #5652ad, #38357d)',
      orbit: '#7570d1',
      formula: '#4338ca',
      formulaDark: '#a5b4fc',
      grid: '#3730a312',
      btnFrom: '#312e81',
      btnTo: '#4f46e5',
      btnShadow: '#3730a330',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #4338ca, transparent 59%), linear-gradient(120deg, #1f1c52, #4f46e5)',
      accent: '#f59e0b',
    },
  },
  {
    id: 'history',
    category: 'humanities',
    label: text('التاريخ', 'History'),
    subject: text('التاريخ', 'History'),
    subtitle: text('تاريخ الثانوية العامة', 'Secondary History'),
    headline: text('التاريخ ببساطة', 'History comes alive'),
    defaultHero: text(
      'الأحداث والشخصيات كأنك عايشها! ربط ذكي بين الفصول وتحليل عميق لأسئلة الاستنتاج والامتحان.',
      'Experience history as a living story with smart timelines, cause-and-effect links and exam analysis.',
    ),
    jobTitle: text('مدرس التاريخ', 'History Teacher'),
    icon: '/images/specs/history.webp',
    iconW: 213,
    iconH: 260,
    iconTilt: -9,
    iconSize: '17.6%',
    palette: {
      brand: '#92400e',
      brandDark: '#78350f',
      brandLight: '#fcf0dc',
      brandLine: '#f5dcb0',
      wash: '#fdf8ee',
      darkBrand: '#f6c16d',
      darkBrandHover: '#fad696',
      darkBrandLight: '#452f19',
      darkBrandLine: '#634424',
      darkWash: '#211912',
      heroGlow: '#f9e3be',
      heroBg: 'linear-gradient(107deg, #fdf3e2 0%, #fef7ec 37%, #fffcf6 72%, #fcf6ea 100%)',
      heroDarkGlow: '#47301a',
      heroDarkBg: 'linear-gradient(110deg, #211810, #19161f)',
      halo: 'linear-gradient(142deg, #f6d8a6 0%, #eab96e 45%, #d49442 100%)',
      haloDark: 'linear-gradient(140deg, #9c6626, #6b4316)',
      orbit: '#c98836',
      formula: '#9a4910',
      formulaDark: '#f6c16d',
      grid: '#92400e13',
      btnFrom: '#7f370c',
      btnTo: '#b85a16',
      btnShadow: '#92400e30',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #b45309, transparent 59%), linear-gradient(120deg, #4d2208, #b85a16)',
      accent: '#f59e0b',
    },
  },
  {
    id: 'geography',
    category: 'humanities',
    label: text('الجغرافيا', 'Geography'),
    subject: text('الجغرافيا', 'Geography'),
    subtitle: text('جغرافيا الثانوية العامة', 'Secondary Geography'),
    headline: text('الجغرافيا ببساطة', 'Geography made easy'),
    defaultHero: text(
      'خرائط تفاعلية وتحليل واضح للجغرافيا السياسية والعالمية، يخليك تفهم كل تفصيلة وتحفظ الخريطة بسهولة.',
      'Interactive maps and crisp geopolitical analysis that make every region and concept stick effortlessly.',
    ),
    jobTitle: text('مدرس الجغرافيا', 'Geography Teacher'),
    icon: '/images/specs/geography.webp',
    iconW: 187,
    iconH: 260,
    iconTilt: -8,
    iconSize: '16.5%',
    palette: {
      brand: '#0369a1',
      brandDark: '#075985',
      brandLight: '#e2f3fc',
      brandLine: '#bee3f8',
      wash: '#f1f9fe',
      darkBrand: '#7dd3fc',
      darkBrandHover: '#bae6fd',
      darkBrandLight: '#15394f',
      darkBrandLine: '#235675',
      darkWash: '#0f202c',
      heroGlow: '#ccebfa',
      heroBg: 'linear-gradient(107deg, #e8f6fd 0%, #f0fafe 37%, #f8fcff 72%, #f1faf8 100%)',
      heroDarkGlow: '#173e57',
      heroDarkBg: 'linear-gradient(110deg, #0e1e2b, #102026)',
      halo: 'linear-gradient(142deg, #b8e3f9 0%, #80c9f0 45%, #4ba8de 100%)',
      haloDark: 'linear-gradient(140deg, #2173a3, #144d70)',
      orbit: '#3a9cd6',
      formula: '#0284c7',
      formulaDark: '#7dd3fc',
      grid: '#0369a113',
      btnFrom: '#035e91',
      btnTo: '#0987c9',
      btnShadow: '#0369a130',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #0284c7, transparent 59%), linear-gradient(120deg, #08344f, #0987c9)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'philosophy',
    category: 'humanities',
    label: text('الفلسفة والمنطق', 'Philosophy & Logic'),
    subject: text('الفلسفة والمنطق', 'Philosophy'),
    subtitle: text('فلسفة ومنطق · ثانوي', 'Philosophy & Logic'),
    headline: text('الفلسفة ببساطة', 'Philosophy simplified'),
    defaultHero: text(
      'فكّر وحلّل واستنتج! تبسيط كامل للفلسفة والمنطق بأمثلة من الواقع وتدريبات على أسئلة الفهم العليا.',
      'Think, reason and deduce with crystal-clear philosophy and logic lessons grounded in real-life examples.',
    ),
    jobTitle: text('مدرس الفلسفة والمنطق', 'Philosophy Teacher'),
    icon: '/images/specs/philosophy.webp',
    iconW: 255,
    iconH: 260,
    iconTilt: -7,
    iconSize: '19.5%',
    palette: {
      brand: '#7e22ce',
      brandDark: '#6b21a8',
      brandLight: '#f3e8ff',
      brandLine: '#e2c9ff',
      wash: '#f9f4ff',
      darkBrand: '#d8b4fe',
      darkBrandHover: '#e9d5ff',
      darkBrandLight: '#3c2159',
      darkBrandLine: '#58337d',
      darkWash: '#1d142b',
      heroGlow: '#ebd6ff',
      heroBg: 'linear-gradient(107deg, #f6edff 0%, #f9f3ff 37%, #fcfaff 72%, #f9f4ff 100%)',
      heroDarkGlow: '#3d225c',
      heroDarkBg: 'linear-gradient(110deg, #1c132b, #14162b)',
      halo: 'linear-gradient(142deg, #e0c2ff 0%, #c696f7 45%, #a868ea 100%)',
      haloDark: 'linear-gradient(140deg, #7d40bf, #552887)',
      orbit: '#a25ee6',
      formula: '#8628db',
      formulaDark: '#d8b4fe',
      grid: '#7e22ce13',
      btnFrom: '#6e1cb8',
      btnTo: '#9333ea',
      btnShadow: '#7e22ce30',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #9333ea, transparent 59%), linear-gradient(120deg, #3c1066, #9333ea)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'psychology',
    category: 'humanities',
    label: text('علم النفس والاجتماع', 'Psychology'),
    subject: text('علم النفس', 'Psychology'),
    subtitle: text('علم نفس واجتماع · ثانوي', 'Psychology & Sociology'),
    headline: text('علم النفس ببساطة', 'Psychology simplified'),
    defaultHero: text(
      'افهم العقل والسلوك والمجتمع بمواقف حقيقية وأسلوب قريب منك، مع تطبيقات مستمرة على كل باب.',
      'Understand the mind, behavior and society through relatable stories and steady exam-style practice.',
    ),
    jobTitle: text('مدرس علم النفس والاجتماع', 'Psychology Teacher'),
    icon: '/images/specs/psychology.webp',
    iconW: 260,
    iconH: 173,
    iconTilt: -8,
    iconSize: '21%',
    doodleWidth: '17%',
    palette: {
      brand: '#a21caf',
      brandDark: '#86198f',
      brandLight: '#fae8fc',
      brandLine: '#f2c6f6',
      wash: '#fdf4fe',
      darkBrand: '#f0abfc',
      darkBrandHover: '#f5d0fe',
      darkBrandLight: '#471e4d',
      darkBrandLine: '#662d6e',
      darkWash: '#221326',
      heroGlow: '#f6d6fa',
      heroBg: 'linear-gradient(107deg, #fcedfd 0%, #fdf3fe 37%, #fefaff 72%, #fcf3fb 100%)',
      heroDarkGlow: '#481f4f',
      heroDarkBg: 'linear-gradient(110deg, #211226, #18152b)',
      halo: 'linear-gradient(142deg, #f2c2f7 0%, #e092ea 45%, #c762d4 100%)',
      haloDark: 'linear-gradient(140deg, #9838a3, #682270)',
      orbit: '#c45cd1',
      formula: '#a21caf',
      formulaDark: '#f0abfc',
      grid: '#a21caf12',
      btnFrom: '#8d1799',
      btnTo: '#c026d3',
      btnShadow: '#a21caf30',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #c026d3, transparent 59%), linear-gradient(120deg, #4f0e57, #c026d3)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'economics',
    category: 'humanities',
    label: text('الاقتصاد والإحصاء', 'Economics & Stats'),
    subject: text('الاقتصاد', 'Economics'),
    subtitle: text('اقتصاد وإحصاء · ثانوي', 'Economics & Statistics'),
    headline: text('الاقتصاد ببساطة', 'Economics simplified'),
    defaultHero: text(
      'مفاهيم الاقتصاد وقوانين الإحصاء بأسلوب واضح وأمثلة عملية وملخصات مركّزة تضمن لك الدرجة الكاملة.',
      'Clear economics concepts and step-by-step statistics with practical examples and concise summaries.',
    ),
    jobTitle: text('مدرس الاقتصاد والإحصاء', 'Economics Teacher'),
    icon: '/images/specs/economics.webp',
    iconW: 219,
    iconH: 260,
    iconTilt: -7,
    iconSize: '17.8%',
    palette: {
      brand: '#047857',
      brandDark: '#065f46',
      brandLight: '#e0f7ef',
      brandLine: '#b7ebd9',
      wash: '#f0fbf7',
      darkBrand: '#6ee7b7',
      darkBrandHover: '#a7f3d0',
      darkBrandLight: '#143d33',
      darkBrandLine: '#21594b',
      darkWash: '#0f231e',
      heroGlow: '#c8f2e3',
      heroBg: 'linear-gradient(107deg, #e8faf3 0%, #f0fcf7 37%, #f8fefb 72%, #f1f8fe 100%)',
      heroDarkGlow: '#164035',
      heroDarkBg: 'linear-gradient(110deg, #0e211c, #101b29)',
      halo: 'linear-gradient(142deg, #b5edd9 0%, #7ad9b8 45%, #44ba92 100%)',
      haloDark: 'linear-gradient(140deg, #1f8264, #125742)',
      orbit: '#2eb085',
      formula: '#058c65',
      formulaDark: '#6ee7b7',
      grid: '#04785713',
      btnFrom: '#04694c',
      btnTo: '#09966d',
      btnShadow: '#04785730',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #059669, transparent 59%), linear-gradient(120deg, #083d2e, #09966d)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'programming',
    category: 'other',
    label: text('البرمجة والحاسب', 'Programming & CS'),
    subject: text('البرمجة', 'Coding'),
    subtitle: text('البرمجة وعلوم الحاسب', 'Programming & CS'),
    headline: text('البرمجة ببساطة', 'Coding made simple'),
    defaultHero: text(
      'تعلّم التفكير البرمجي وابنِ مشاريع حقيقية خطوة بخطوة، من الأساسيات حتى الاحتراف مع متابعة مباشرة.',
      'Learn computational thinking and build real projects step by step, from fundamentals to fluency.',
    ),
    jobTitle: text('مدرّب البرمجة وعلوم الحاسب', 'Programming Instructor'),
    icon: '/images/specs/programming.webp',
    iconW: 260,
    iconH: 256,
    iconTilt: -9,
    iconSize: '19.5%',
    doodleWidth: '20%',
    palette: {
      brand: '#0e7490',
      brandDark: '#155e75',
      brandLight: '#e0f6fb',
      brandLine: '#b8e9f5',
      wash: '#f0fbfd',
      darkBrand: '#67e8f9',
      darkBrandHover: '#a5f3fc',
      darkBrandLight: '#143c47',
      darkBrandLine: '#215969',
      darkWash: '#0e2128',
      heroGlow: '#c9f0f8',
      heroBg: 'linear-gradient(107deg, #e7f9fc 0%, #effbfd 37%, #f8fdfe 72%, #f1f6ff 100%)',
      heroDarkGlow: '#15404d',
      heroDarkBg: 'linear-gradient(110deg, #0d1f26, #10182b)',
      halo: 'linear-gradient(142deg, #b5eaf5 0%, #7ad6ea 45%, #42b7d1 100%)',
      haloDark: 'linear-gradient(140deg, #1d7d94, #125363)',
      orbit: '#2da9c4',
      formula: '#0891b2',
      formulaDark: '#67e8f9',
      grid: '#0e749014',
      btnFrom: '#0c6882',
      btnTo: '#0fa1c4',
      btnShadow: '#0e749030',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #0891b2, transparent 59%), linear-gradient(120deg, #093b4a, #0fa1c4)',
      accent: '#ffaf24',
    },
  },
  {
    id: 'islamic',
    category: 'other',
    label: text('التربية الإسلامية والقرآن', 'Islamic Studies'),
    subject: text('العلوم الشرعية', 'Islamic Studies'),
    subtitle: text('القرآن والتربية الإسلامية', 'Quran & Islamic Studies'),
    headline: text('العلم الشرعي ببساطة', 'Quran & Deen clearly'),
    defaultHero: text(
      'تلاوة وتجويد وتفسير وفقه بأسلوب هادئ وميسّر، مع متابعة فردية وتدريبات تعينك على الفهم والإتقان.',
      'Recitation, tajweed, tafsir and fiqh taught with clarity, warmth and attentive personal follow-up.',
    ),
    jobTitle: text('معلم القرآن والتربية الإسلامية', 'Islamic Studies Teacher'),
    icon: '/images/specs/islamic.webp',
    iconW: 260,
    iconH: 252,
    iconTilt: -7,
    iconSize: '19.5%',
    doodleWidth: '17%',
    palette: {
      brand: '#065f46',
      brandDark: '#064e3b',
      brandLight: '#dff5ed',
      brandLine: '#b5e5d4',
      wash: '#f0faf6',
      darkBrand: '#6ee7b7',
      darkBrandHover: '#a7f3d0',
      darkBrandLight: '#133a2f',
      darkBrandLine: '#1f5445',
      darkWash: '#0e201b',
      heroGlow: '#c7efe0',
      heroBg: 'linear-gradient(107deg, #e7f8f1 0%, #f0fbf6 37%, #f9fefb 72%, #fcf9f0 100%)',
      heroDarkGlow: '#153d31',
      heroDarkBg: 'linear-gradient(110deg, #0d1f1a, #171a22)',
      halo: 'linear-gradient(142deg, #b3e8d4 0%, #78cfb0 45%, #3ea884 100%)',
      haloDark: 'linear-gradient(140deg, #1b7357, #104a38)',
      orbit: '#2c9c76',
      formula: '#047857',
      formulaDark: '#6ee7b7',
      grid: '#065f4612',
      btnFrom: '#06543e',
      btnTo: '#09825f',
      btnShadow: '#065f4630',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #047857, transparent 59%), linear-gradient(120deg, #053326, #09825f)',
      accent: '#f59e0b',
    },
  },
  {
    id: 'custom',
    category: 'other',
    label: text('تخصص مخصص', 'Custom subject'),
    subject: text('المادة', 'Your subject'),
    subtitle: text('منصة تعليمية خاصة', 'Personal Academy'),
    headline: text('التعلّم ببساطة', 'Learning made simple'),
    defaultHero: text(
      'شرح مبسّط وتدريبات تفاعلية ومتابعة مستمرة لكل الطلاب، علشان توصل لأعلى مستوى بثقة.',
      'Clear lessons, interactive practice and personal support so every student reaches their best.',
    ),
    jobTitle: text('معلم متخصص', 'Specialist Teacher'),
    icon: '/images/cap.webp',
    iconW: 240,
    iconH: 208,
    iconTilt: -10,
    iconSize: '19.5%',
    palette: {
      brand: '#6342ea',
      brandDark: '#4c2acb',
      brandLight: '#eeeaff',
      brandLine: '#ded6ff',
      wash: '#f6f5ff',
      darkBrand: '#a998ff',
      darkBrandHover: '#b9aaff',
      darkBrandLight: '#302955',
      darkBrandLine: '#484075',
      darkWash: '#181831',
      heroGlow: '#e4e0ff',
      heroBg: 'linear-gradient(107deg, #f2efff 0%, #f5f4ff 37%, #fafaff 72%, #f7f7ff 100%)',
      heroDarkGlow: '#302959',
      heroDarkBg: 'linear-gradient(110deg, #16152c, #12182e)',
      halo: 'linear-gradient(142deg, #d3ccff 0%, #b7aafa 45%, #9d8aee 100%)',
      haloDark: 'linear-gradient(140deg, #6d59c6, #473ca2)',
      orbit: '#9782f6',
      formula: '#7755ee',
      formulaDark: '#b09bff',
      grid: '#775bc513',
      btnFrom: '#5736dd',
      btnTo: '#714df7',
      btnShadow: '#6740e92e',
      trialBg: 'radial-gradient(ellipse at 75% 120%, #5228e8, transparent 59%), linear-gradient(120deg, #301a77, #7754ee)',
      accent: '#ffaf24',
    },
  },
];

export function getSpecialty(id?: string): Specialty {
  return SPECIALTIES.find((s) => s.id === id) || SPECIALTIES[0];
}

export function normalizeSite(raw: Partial<Site>): Site {
  const spec = getSpecialty(raw.specialty);
  return {
    name: raw.name ?? text('أ. أحمد ياسين', 'Ahmed Yassin'),
    specialty: spec.id,
    customSubject: raw.customSubject ?? text('', ''),
    stage: raw.stage ?? text('للمرحلة الثانوية', 'Secondary school'),
    headline: raw.headline ?? text('', ''),
    hero: raw.hero ?? spec.defaultHero,
    about: raw.about ?? text('', ''),
    description: raw.description ?? text('', ''),
    certificate: raw.certificate ?? text('', ''),
    notification: raw.notification ?? text('', ''),
    color: raw.color ?? spec.palette.brand,
    logo: raw.logo ?? '',
    portrait: raw.portrait ?? '',
    portraitCutout: raw.portraitCutout ?? true,
    experience: typeof raw.experience === 'number' && Number.isFinite(raw.experience) ? raw.experience : 12,
    studentsCount:
      typeof raw.studentsCount === 'number' && Number.isFinite(raw.studentsCount) ? raw.studentsCount : 15000,
    rating: raw.rating && /^[1-5](\.[0-9])?$/.test(raw.rating) ? raw.rating : '4.9',
    english: raw.english ?? true,
    gateways: raw.gateways ?? ['paymob', 'fawry', 'stripe', 'cash', 'instapay', 'code'],
    email: raw.email ?? 'hello@yassin.example',
    phone: raw.phone ?? '201000000000',
    vodafoneNumber: raw.vodafoneNumber ?? '01000000000',
    instapayHandle: raw.instapayHandle ?? 'ahmed.yassin@instapay',
    permissions: {
      grading: raw.permissions?.grading ?? true,
      moderation: raw.permissions?.moderation ?? true,
      support: raw.permissions?.support ?? true,
    },
    singleDevice: raw.singleDevice ?? true,
  };
}

export function normalizeLibrary(raw: Library): Library {
  const lib = raw;
  lib.site = normalizeSite(lib.site || {});
  lib.assignments = Array.isArray(lib.assignments) ? lib.assignments : [];
  lib.tickets = Array.isArray(lib.tickets) ? lib.tickets : [];
  lib.assistants = (Array.isArray(lib.assistants) ? lib.assistants : []).map((a) =>
    normalizeAssistant({ ...a, role: 'assistant', permissions: { ...EMPTY_PERMISSIONS, ...a.permissions } }),
  );
  lib.activity = Array.isArray(lib.activity) ? lib.activity : [];
  lib.exams = Array.isArray(lib.exams) ? lib.exams : [];
  lib.attempts = Array.isArray(lib.attempts) ? lib.attempts : [];
  lib.assignments = lib.assignments.map((a) => ({ ...a, file: a.file || undefined }));
  lib.students = (lib.students || []).map((s, i) => ({
    ...s,
    avatar: typeof s.avatar === 'number' ? s.avatar : s.id === 'demo' ? 0 : (i % 5) + 1,
    wallet: typeof s.wallet === 'number' && Number.isFinite(s.wallet) ? s.wallet : 0,
    goal: typeof s.goal === 'number' && s.goal >= 1 ? s.goal : 5,
    tasks: Array.isArray(s.tasks) ? s.tasks : [],
    studentNo: s.studentNo || '',
    joined: s.joined || new Date(Date.now() - 86400000 * 14).toISOString(),
  }));
  lib.codes = (lib.codes || []).map((c) => ({
    ...c,
    kind: c.kind || (c.value === 100 ? 'access' : 'discount'),
  }));
  return lib;
}

export function resolveSubject(site: Site): Copy {
  const spec = getSpecialty(site.specialty);
  if (site.specialty === 'custom') {
    const ar = site.customSubject?.ar?.trim();
    const en = site.customSubject?.en?.trim();
    if (ar || en) return { ar: ar || en, en: en || ar };
  }
  return spec.subject;
}

export function resolveHeadline(site: Site): Copy {
  const spec = getSpecialty(site.specialty);
  const ar = site.headline?.ar?.trim();
  const en = site.headline?.en?.trim();
  if (ar || en) return { ar: ar || spec.headline.ar, en: en || spec.headline.en };
  if (site.specialty === 'custom') {
    const subj = resolveSubject(site);
    if (site.customSubject?.ar?.trim() || site.customSubject?.en?.trim()) {
      return { ar: `${subj.ar} ببساطة`, en: `${subj.en} made simple` };
    }
  }
  return spec.headline;
}

export function resolveHeroBadge(site: Site): Copy {
  const subj = resolveSubject(site);
  const stageAr = site.stage?.ar?.trim() || 'للمرحلة الثانوية';
  const stageEn = site.stage?.en?.trim() || 'Secondary school';
  return { ar: `${subj.ar} ${stageAr}`, en: `${stageEn} ${subj.en.toLowerCase()}` };
}

export function resolveSubtitle(site: Site): Copy {
  const spec = getSpecialty(site.specialty);
  if (site.specialty === 'custom' && (site.customSubject?.ar?.trim() || site.customSubject?.en?.trim())) {
    const subj = resolveSubject(site);
    return {
      ar: `${subj.ar} · ${site.stage?.ar?.trim() || 'تعليم خاص'}`,
      en: `${subj.en} · ${site.stage?.en?.trim() || 'Academy'}`,
    };
  }
  return spec.subtitle;
}

export function portraitUrl(site: Pick<Site, 'portrait'>): string {
  return site.portrait ? `/api/upload?id=${site.portrait}` : '/images/teacher.webp';
}

export function formatStat(value: number): string {
  return `${Math.max(0, Math.floor(value)).toLocaleString('en-US')}+`;
}

/** CSS custom properties for the active specialty + optional custom brand color. */
export function themeStyleVars(site: Pick<Site, 'specialty' | 'color'>, dark: boolean): Record<string, string> {
  const p = getSpecialty(site.specialty).palette;
  const custom = site.color && site.color.toLowerCase() !== p.brand.toLowerCase();
  const brand = custom ? site.color : p.brand;
  if (dark) {
    return {
      '--brand': custom ? `color-mix(in srgb, ${brand} 55%, white)` : p.darkBrand,
      '--brand-dark': custom ? `color-mix(in srgb, ${brand} 42%, white)` : p.darkBrandHover,
      '--brand-light': custom ? `color-mix(in srgb, ${brand} 26%, #181c32)` : p.darkBrandLight,
      '--brand-line': custom ? `color-mix(in srgb, ${brand} 40%, #181c32)` : p.darkBrandLine,
      '--wash': custom ? `color-mix(in srgb, ${brand} 14%, #101325)` : p.darkWash,
      '--brand-btn': brand,
      '--brand-btn-hover': `color-mix(in srgb, ${brand} 82%, white)`,
      '--gold': p.accent,
    };
  }
  return {
    '--brand': brand,
    '--brand-dark': custom ? `color-mix(in srgb, ${brand} 82%, black)` : p.brandDark,
    '--brand-light': custom ? `color-mix(in srgb, ${brand} 11%, white)` : p.brandLight,
    '--brand-line': custom ? `color-mix(in srgb, ${brand} 22%, white)` : p.brandLine,
    '--wash': custom ? `color-mix(in srgb, ${brand} 5%, white)` : p.wash,
    '--brand-btn': brand,
    '--brand-btn-hover': custom ? `color-mix(in srgb, ${brand} 82%, black)` : p.brandDark,
    '--gold': p.accent,
  };
}

/** Hero-scoped CSS custom properties so each specialty has its own signature atmosphere. */
export function heroStyleVars(site: Pick<Site, 'specialty' | 'color'>): Record<string, string> {
  const p = getSpecialty(site.specialty).palette;
  const custom = site.color && site.color.toLowerCase() !== p.brand.toLowerCase();
  if (!custom) {
    return {
      '--hero-glow': p.heroGlow,
      '--hero-bg': p.heroBg,
      '--hero-dark-glow': p.heroDarkGlow,
      '--hero-dark-bg': p.heroDarkBg,
      '--hero-halo': p.halo,
      '--hero-halo-dark': p.haloDark,
      '--hero-orbit': p.orbit,
      '--hero-formula': p.formula,
      '--hero-formula-dark': p.formulaDark,
      '--hero-grid': p.grid,
      '--hero-btn-from': p.btnFrom,
      '--hero-btn-to': p.btnTo,
      '--hero-btn-shadow': p.btnShadow,
      '--hero-tag-bg': p.brandLight,
      '--hero-tag-line': p.brandLine,
      '--hero-trial-bg': p.trialBg,
      '--hero-accent': p.accent,
    };
  }
  const c = site.color;
  return {
    '--hero-glow': `color-mix(in srgb, ${c} 18%, white)`,
    '--hero-bg': `linear-gradient(107deg, color-mix(in srgb, ${c} 9%, white) 0%, color-mix(in srgb, ${c} 5%, white) 37%, #fafaff 72%, color-mix(in srgb, ${c} 4%, white) 100%)`,
    '--hero-dark-glow': `color-mix(in srgb, ${c} 32%, #121528)`,
    '--hero-dark-bg': `linear-gradient(110deg, color-mix(in srgb, ${c} 14%, #101325), #12182e)`,
    '--hero-halo': `linear-gradient(142deg, color-mix(in srgb, ${c} 28%, white) 0%, color-mix(in srgb, ${c} 46%, white) 45%, color-mix(in srgb, ${c} 64%, white) 100%)`,
    '--hero-halo-dark': `linear-gradient(140deg, color-mix(in srgb, ${c} 78%, #1a1d36), color-mix(in srgb, ${c} 52%, #101325))`,
    '--hero-orbit': `color-mix(in srgb, ${c} 68%, white)`,
    '--hero-formula': c,
    '--hero-formula-dark': `color-mix(in srgb, ${c} 55%, white)`,
    '--hero-grid': `color-mix(in srgb, ${c} 8%, transparent)`,
    '--hero-btn-from': `color-mix(in srgb, ${c} 88%, black)`,
    '--hero-btn-to': `color-mix(in srgb, ${c} 88%, white)`,
    '--hero-btn-shadow': `color-mix(in srgb, ${c} 22%, transparent)`,
    '--hero-tag-bg': `color-mix(in srgb, ${c} 11%, white)`,
    '--hero-tag-line': `color-mix(in srgb, ${c} 20%, white)`,
    '--hero-trial-bg': `radial-gradient(ellipse at 75% 120%, ${c}, transparent 59%), linear-gradient(120deg, color-mix(in srgb, ${c} 42%, #0d1025), ${c})`,
    '--hero-accent': p.accent,
  };
}
