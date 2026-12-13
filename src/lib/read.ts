import 'server-only';
import { cache } from 'react';
import { cookies, headers } from 'next/headers';
import { createHash } from 'node:crypto';
import { and, eq, gt } from 'drizzle-orm';
import { db } from '@/db';
import { sessions, spaces } from '@/db/schema';
import { seed } from './seed';
import { hasAccess, type Library, type Role, type Snapshot } from './model';
import { normalizeLibrary } from './specialties';
import { REVIEW_MODE } from './review';
import { parentView } from './parent';
import { currentMonth, normalizeAssistant, payrollTotals } from './payroll';

export const digest = (s: string) => createHash('sha256').update(s).digest('hex');
export const isUUID = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
export async function cookieSettings(req?: Request) {
  const h = req ? req.headers : await headers();
  const proto = h.get('x-forwarded-proto')?.split(',')[0]?.trim().toLowerCase();
  const secure =
    proto === 'https' ||
    h.get('x-forwarded-ssl') === 'on' ||
    h.get('origin')?.startsWith('https://') === true ||
    h.get('referer')?.startsWith('https://') === true;
  return {
    httpOnly: true,
    secure,
    sameSite: secure ? ('none' as const) : ('lax' as const),
    partitioned: secure,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  };
}
export function isCrossSite(req: Request): boolean {
  if (req.headers.get('x-lms-session') || req.headers.get('x-lms-space')) return false;
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    const originHost = new URL(origin).host;
    const reqHost = (req.headers.get('x-forwarded-host') || req.headers.get('host') || '').split(',')[0].trim();
    if (reqHost && originHost === reqHost) return false;
    return req.headers.get('sec-fetch-site') === 'cross-site';
  } catch {
    return true;
  }
}
export const identity = async (req?: Request) => {
  const [jar, h] = await Promise.all([req ? Promise.resolve(null) : cookies(), headers()]);
  const url = req ? new URL(req.url) : null;
  // Prefer explicit request header (works inside cross-site iframes where 3rd-party cookies are blocked),
  // then HttpOnly cookie, then query-param fallback for <video>/<img>/<a download>.
  const key =
    req?.headers.get('x-lms-space') ||
    jar?.get('lms_space')?.value ||
    h.get('x-lms-space') ||
    url?.searchParams.get('sp') ||
    '';
  const token =
    req?.headers.get('x-lms-session') ||
    jar?.get('lms_session')?.value ||
    h.get('x-lms-session') ||
    url?.searchParams.get('s') ||
    '';
  const [session] = token
    ? await db
        .select()
        .from(sessions)
        .where(and(eq(sessions.digest, digest(token)), gt(sessions.expires, new Date())))
        .limit(1)
    : [];
  return {
    space: session?.space || (isUUID(key) ? key : ''),
    home: isUUID(key) ? key : '',
    role: session?.role ?? 'visitor',
    uid: session?.role === 'parent' ? 'demo' : session?.uid || '',
    token,
  };
};
export const loadSpace = async (space: string) => {
  if (!space) return;
  const [row] = await db.select().from(spaces).where(eq(spaces.id, space)).limit(1);
  return row?.data;
};
export function visible(source: Library, role: Role, uid: string): Snapshot {
  const data = normalizeLibrary(structuredClone(source));
  const me = data.students.find((s) => s.id === uid);
  if ((role === 'student' && !me?.active) || (role === 'parent' && !me)) {
    role = 'visitor';
    uid = '';
  }
  if (role === 'parent' && me) return { ...parentView(data, me), uid, role };
  if (role === 'assistant') {
    const meAssistant = data.assistants.find((a) => a.accountId === uid && a.active);
    if (meAssistant) {
      // Staff retain teaching capabilities; the staff directory and platform secrets stay with the owner.
      data.assistants = [];
      data.codes = [];
      data.site = { ...data.site, permissions: { grading: true, moderation: true, support: true } };
      return { ...data, uid, role };
    }
  }
  if (role === 'teacher') {
    if (!REVIEW_MODE)
      for (const user of data.students) {
        user.notes = {};
        user.tasks = [];
      }
    return { ...data, uid, role };
  }
  if (REVIEW_MODE) {
    // Review mode keeps teaching dashboards fully visible, but payroll remains owner-only.
    if (role === 'assistant') data.assistants = data.assistants.map((a) => ({ ...a, pay: { ...a.pay, base: 0, deductions: 0, late: 0, bonus: 0, paid: 0 }, payroll: [] }));
    return { ...data, uid, role };
  }
  const moderate = role === 'assistant' && data.site.permissions.moderation;
  const grade = role === 'assistant' && data.site.permissions.grading;
  const support = role === 'assistant' && data.site.permissions.support;
  const student = role === 'student' ? me : undefined;
  data.codes = [];
  data.assistants = [];
  data.activity = [];
  data.tickets = support ? data.tickets : student ? data.tickets.filter((tk) => tk.student === uid) : [];
  data.orders = student ? data.orders.filter((order) => order.student === uid) : [];
  data.assignments = grade
    ? data.assignments
    : student
      ? data.assignments.filter((a) => student.courses.includes(a.course))
      : [];
  data.submissions = data.submissions.filter((v) => grade || v.student === uid);
  if (role === 'parent')
    data.submissions = data.submissions.map((s) => ({ ...s, file: '', feedback: undefined }));
  data.certificates = student ? data.certificates.filter((x) => x.student === uid) : [];
  data.events = student ? data.events.filter((e) => !e.grade || e.grade === student.grade) : [];
  data.posts = data.posts.filter((p) => {
    if (p.kind === 'question' || p.kind === 'review') return moderate || !p.hidden;
    if (p.kind === 'article') return !p.hidden;
    if (p.kind === 'announcement') return true;
    return p.kind === 'message' && !!student && p.to === uid;
  });
  data.students = data.students
    .map((s) => {
      if (s.id === uid && student) return s;
      const parent = s.id === uid && role === 'parent';
      if (!parent && s.id !== 'demo' && !s.id.startsWith('student'))
        return {
          ...s,
          login: '',
          parent: '',
          province: '',
          notes: {},
          positions: {},
          results: {},
          favorites: [],
          tasks: [],
          wallet: 0,
          last: undefined,
          days: [],
          courses: [],
          read: [],
          done: [],
        };
      return {
        ...s,
        login: '',
        parent: '',
        province: '',
        positions: {},
        notes: {},
        tasks: [],
        wallet: 0,
        favorites: [],
        read: [],
        courses: parent ? s.courses : [],
        last: undefined,
        results: parent
          ? s.results
          : Object.fromEntries(
              Object.entries(s.results).map(([id, r]) => [id, { score: r.score, date: '', answers: [] }]),
            ),
      };
    })
    .filter((s) => s.id === uid || s.id === 'demo' || s.id.startsWith('student') || grade || moderate);
  data.exams = data.exams
    .filter((e) => (grade || e.published) && data.courses.some((c) => c.id === e.course))
    .map((e) => ({
      ...e,
      questions: grade ? e.questions : e.questions.map((q) => ({ ...q, correct: -1, modelAnswer: undefined })),
    }));
  data.attempts = data.attempts.filter((a) => grade || a.student === uid);
  data.courses = data.courses.filter((c) => c.published);
  for (const c of data.courses)
    for (const ch of c.chapters)
      for (const l of ch.lessons) {
        if (!hasAccess(c, l, role, student)) {
          l.body = { ar: '', en: '' };
          delete l.video;
          delete l.pdf;
        }
      }
  data.packs = data.packs.filter((p) => p.courses.every((id) => data.courses.some((c) => c.id === id)));
  data.questions = data.questions
    .filter((q) => {
      if (!student?.courses.includes(q.course)) return false;
      const c = data.courses.find((c) => c.id === q.course);
      if (!c) return false;
      if (!q.lesson) return true;
      const l = c.chapters.flatMap((a) => a.lessons).find((l) => l.id === q.lesson);
      return !!l && hasAccess(c, l, role, student);
    })
    .map((q) => ({ ...q, correct: -1, feedback: { ar: '', en: '' } }));
  return { ...data, uid, role };
}
export async function snapshotFor(req?: Request) {
  const id = await identity(req);
  const source = await loadSpace(id.space);
  return visible(source || seed(), source ? id.role : 'visitor', source ? id.uid : '');
}
export const snapshot = cache(async () => snapshotFor());
