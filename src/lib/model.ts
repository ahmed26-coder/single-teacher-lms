import { REVIEW_MODE } from './review';
import type { AssistantPay, PayrollEntry } from './payroll';
export type { AssistantPay, PayrollEntry } from './payroll';

export type Lang = 'ar' | 'en';
export type Copy = Record<Lang, string>;
export const text = (ar: string, en = ar): Copy => ({ ar, en });
export type Role = 'visitor' | 'student' | 'teacher' | 'assistant' | 'parent';
export type Grade = 1 | 2 | 3;
export const grades: Grade[] = [1, 2, 3];
export const gradeName = (g: number) =>
  [
    text('كل الصفوف', 'All years'),
    text('الصف الأول الثانوي', 'Secondary 1'),
    text('الصف الثاني الثانوي', 'Secondary 2'),
    text('الصف الثالث الثانوي', 'Secondary 3'),
  ][g];
export const gatewayNames: Record<string, Copy> = {
  paymob: text('بطاقة بنكية · Paymob', 'Bank card · Paymob'),
  stripe: text('بطاقة دولية · Stripe', 'International card · Stripe'),
  fawry: text('فوري', 'Fawry'),
  cash: text('فودافون كاش', 'Vodafone Cash'),
  instapay: text('إنستا باي', 'InstaPay'),
  code: text('كود اشتراك السنتر', 'Center access code'),
  wallet: text('رصيد المحفظة', 'Wallet balance'),
  manual: text('تفعيل يدوي', 'Manual enrollment'),
  free: text('مجاني', 'Free'),
};
export type Lesson = {
  id: string;
  title: Copy;
  body: Copy;
  seconds: number;
  preview: boolean;
  video?: string;
  pdf?: string;
};
export type Chapter = { id: string; title: Copy; lessons: Lesson[] };
export type Course = {
  id: string;
  title: Copy;
  summary: Copy;
  grade: Grade;
  term: number;
  unit: number;
  image: number;
  price: number;
  before: number;
  rating: number;
  count: number;
  published: boolean;
  gated: boolean;
  chapters: Chapter[];
};
export type QuestionType = 'mcq' | 'tf' | 'essay';
export type Question = {
  id: string;
  course: string;
  prompt: Copy;
  options: Copy[];
  correct: number;
  feedback: Copy;
  lesson?: string;
  type?: QuestionType;
  modelAnswer?: Copy;
  points?: number;
};

/** A complete teacher-made exam: any mix of MCQ, True/False and essay questions. */
export type ExamScope = { kind: 'lesson' | 'unit' | 'all'; lesson?: string; unit?: number };
export type ExamQuestion = {
  id: string;
  type: QuestionType;
  prompt: Copy;
  options: Copy[];
  correct: number; // -1 for essay
  modelAnswer?: Copy;
  points: number;
};
export type Exam = {
  id: string;
  course: string;
  title: Copy;
  instructions: Copy;
  scope: ExamScope;
  duration: number; // minutes
  passScore: number; // percent
  due?: string; // Optional last day for completion (YYYY-MM-DD, inclusive in Cairo).
  showResults: 'instant' | 'after_publish';
  resultsPublished: boolean;
  published: boolean;
  questions: ExamQuestion[];
  created: string;
};
export type ExamAttempt = {
  id: string;
  exam: string;
  student: string;
  course: string;
  date: string;
  seconds: number;
  answers: (number | string)[];
  autoScore: number;
  essayMarks?: number[];
  totalScore?: number;
  feedback?: string;
  status: 'pending' | 'graded';
  reviewedBy?: string;
};
export type Result = { score: number; date: string; answers: number[] };
export type StudyTask = { id: string; text: string; done: boolean; due?: string };
export type Student = {
  id: string;
  name: string;
  en?: string;
  login: string;
  grade: Grade;
  province: string;
  parent: string;
  studentNo: string;
  active: boolean;
  avatar: number;
  wallet: number;
  goal: number;
  tasks: StudyTask[];
  joined: string;
  courses: string[];
  favorites: string[];
  done: string[];
  positions: Record<string, number>;
  notes: Record<string, string>;
  results: Record<string, Result>;
  days: string[];
  last?: string;
  read: string[];
};
export type Order = {
  id: string;
  student: string;
  course: string;
  pack?: string;
  items: string[];
  price: number;
  discount: number;
  method: string;
  receipt?: string;
  date: string;
  status: 'pending' | 'paid' | 'refunded' | 'declined';
};
export type Assignment = {
  id: string;
  course: string;
  title: Copy;
  instructions: Copy;
  due: string;
  max: number;
  file?: string;
  created: string;
};
export type Submission = {
  id: string;
  student: string;
  course: string;
  assignment?: string;
  file: string;
  date: string;
  mark?: number;
  feedback?: string;
};
export type Post = {
  id: string;
  author: string;
  name: string;
  kind: 'message' | 'announcement' | 'review' | 'question' | 'contact' | 'article';
  to?: string;
  course?: string;
  lesson?: string;
  content: Copy;
  title?: Copy;
  rating?: number;
  reply?: string;
  date: string;
  hidden?: boolean;
};
export type LiveEvent = {
  id: string;
  title: Copy;
  date: string;
  grade: number;
  url: string;
  duration?: number;
  description?: Copy;
  recording?: string;
};
export type Voucher = {
  id: string;
  value: number;
  kind?: 'discount' | 'access' | 'wallet';
  course?: string;
  amount?: number;
  note?: string;
  used?: boolean;
  usedBy?: string;
  usedAt?: string;
};
export type TicketMessage = { from: 'student' | 'teacher'; text: string; date: string };
export type Ticket = {
  id: string;
  student: string;
  name: string;
  subject: string;
  category: 'technical' | 'payment' | 'academic' | 'other';
  status: 'open' | 'resolved';
  date: string;
  messages: TicketMessage[];
};
export type Assistant = {
  id: string;
  /** Account promoted from the platform directory. Account credentials and password are never copied here. */
  accountId?: string;
  name: string;
  contact: string;
  active: boolean;
  role: 'assistant';
  permissions: { grading: boolean; moderation: boolean; support: boolean; students: boolean };
  pay: AssistantPay;
  payroll: PayrollEntry[];
  created: string;
};
export type Activity = {
  id: string;
  kind: 'enroll' | 'student' | 'grade' | 'course' | 'payment' | 'ticket' | 'certificate' | 'code';
  text: Copy;
  date: string;
};
export type Pack = {
  id: string;
  name: Copy;
  description: Copy;
  price: number;
  courses: string[];
  featured?: boolean;
};
export type Certificate = {
  id: string;
  student: string;
  name: string;
  studentNo?: string;
  course: string;
  title: Copy;
  date: string;
  message: Copy;
};
export type Site = {
  name: Copy;
  specialty: string;
  customSubject: Copy;
  stage: Copy;
  headline: Copy;
  hero: Copy;
  about: Copy;
  description: Copy;
  certificate: Copy;
  notification: Copy;
  color: string;
  logo: string;
  portrait: string;
  portraitCutout: boolean;
  experience: number;
  studentsCount: number;
  rating: string;
  english: boolean;
  gateways: string[];
  email: string;
  phone: string;
  vodafoneNumber: string;
  instapayHandle: string;
  permissions: { grading: boolean; moderation: boolean; support: boolean };
  singleDevice: boolean;
};
export type Library = {
  site: Site;
  courses: Course[];
  students: Student[];
  posts: Post[];
  questions: Question[];
  orders: Order[];
  assignments: Assignment[];
  submissions: Submission[];
  events: LiveEvent[];
  codes: Voucher[];
  packs: Pack[];
  certificates: Certificate[];
  tickets: Ticket[];
  assistants: Assistant[];
  activity: Activity[];
  exams: Exam[];
  attempts: ExamAttempt[];
};
export type Snapshot = Library & { role: Role; uid: string };
export type ActionResult = {
  data?: Snapshot;
  session?: string;
  space?: string;
  id?: string;
  code?: string;
  discount?: number;
  score?: number;
  corrections?: { correct: number; feedback: Copy }[];
  info?: string;
  error?: Copy;
  conflict?: boolean;
};
export const lessons = (course: Course) => course.chapters.flatMap((s) => s.lessons);
export const allDone = (c: Course, user?: Student) =>
  !!user && lessons(c).every((l) => user.done.includes(l.id));
export const progress = (c: Course, user?: Student) =>
  Math.round(
    (100 * lessons(c).filter((l) => user?.done.includes(l.id)).length) / Math.max(1, lessons(c).length),
  );
export const nextLesson = (c: Course, user?: Student) => {
  const list = lessons(c);
  if (c.gated) return list.find((l) => (user?.results[l.id]?.score || 0) < 60) || list[0];
  return (
    list.find((l) => l.id === user?.last && !user.done.includes(l.id)) ||
    list.find((l) => !user?.done.includes(l.id)) ||
    list[0]
  );
};
export const hasAccess = (c: Course, l: Lesson, role: Role, user?: Student) => {
  // Review mode: content locks are disabled so every lesson/media can be inspected.
  if (REVIEW_MODE) return c.published;
  if (role === 'teacher') return true;
  if (!c.published || (!l.preview && c.price !== 0 && !user?.courses.includes(c.id))) return false;
  const list = lessons(c),
    idx = list.findIndex((a) => a.id === l.id);
  return (
    !c.gated ||
    idx === 0 ||
    l.preview ||
    list.slice(0, idx).every((a) => (user?.results[a.id]?.score ?? 0) >= 60)
  );
};
export const courseImage = (c: Course) => `/images/course${c.image}.webp`;
export const studentName = (s: Student, lang: Lang) => (lang === 'en' && s.en) || s.name;
export const dateKey = (d = new Date()) => d.toISOString().slice(0, 10);
export const streak = (s: Student) => {
  let n = 0,
    offset = s.days.includes(dateKey()) ? 0 : 1;
  while (s.days.includes(dateKey(new Date(Date.now() - 86400000 * (offset + n))))) n++;
  return n;
};
export const points = (s: Student) =>
  s.done.length * 100 + s.days.length * 10 + Object.values(s.results).reduce((n, r) => n + r.score, 0);
export const LEVELS = [
  { min: 0, title: text('طالب مبتدئ', 'Beginner') },
  { min: 400, title: text('طالب مجتهد', 'Dedicated') },
  { min: 900, title: text('طالب متفوق', 'Achiever') },
  { min: 1600, title: text('نجم المنصة', 'Star learner') },
  { min: 2500, title: text('أسطورة التميّز', 'Legend') },
];
export const studentLevel = (xp: number) => {
  let idx = 0;
  for (let i = 0; i < LEVELS.length; i++) if (xp >= LEVELS[i].min) idx = i;
  const current = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const pct = next ? Math.min(100, Math.round(((xp - current.min) * 100) / (next.min - current.min))) : 100;
  return { level: idx + 1, current, next, pct };
};
export const avgScore = (s: Student) => {
  const vals = Object.values(s.results);
  return vals.length ? Math.round(vals.reduce((a, b) => a + b.score, 0) / vals.length) : 0;
};
export const quizFor = (data: Library, course: Course, lesson: Lesson) =>
  data.questions.filter((q) => q.course === course.id && (!q.lesson || q.lesson === lesson.id));
export const pickCourse = (data: Library, id: string) => data.courses.find((c) => c.id === id);
export const scopeLabel = (exam: Exam, course?: Course) => {
  if (exam.scope.kind === 'all') return text('المنهج كامل', 'Full curriculum');
  if (exam.scope.kind === 'unit') return text(`الوحدة ${exam.scope.unit}`, `Unit ${exam.scope.unit}`);
  const l = course?.chapters.flatMap((c) => c.lessons).find((x) => x.id === exam.scope.lesson);
  return l ? l.title : text('درس محدد', 'A lesson');
};
export const examLessonIds = (exam: Exam) => {
  if (exam.scope.kind === 'lesson') return exam.scope.lesson ? [exam.scope.lesson] : [];
  return [];
};
export const examPoints = (exam: Exam) => exam.questions.reduce((s, q) => s + q.points, 0);
export const examAutoPoints = (exam: Exam) =>
  exam.questions.filter((q) => q.type !== 'essay').reduce((s, q) => s + q.points, 0);
export const examHasEssay = (exam: Exam) => exam.questions.some((q) => q.type === 'essay');
export const attemptPercent = (exam: Exam, a: ExamAttempt) => {
  const total = examPoints(exam);
  if (!total) return 0;
  const earned =
    (a.totalScore ?? a.autoScore ?? 0) + (a.essayMarks ? a.essayMarks.reduce((s, m) => s + m, 0) : 0);
  return Math.round((earned * 100) / total);
};
export const examVisible = (exam: Exam, role: Role) =>
  exam.published || role === 'teacher' || role === 'assistant';
export const isMember = (role: Role) => role === 'student' || role === 'teacher';
