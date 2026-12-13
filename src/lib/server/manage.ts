import 'server-only';
import { randomBytes, randomUUID } from 'node:crypto';
import { z } from 'zod';
import { and, eq } from 'drizzle-orm';
import { accounts, awards, sessions } from '@/db/schema';
import {
  examPoints,
  gatewayNames,
  lessons,
  pickCourse,
  text,
  type Course,
  type Exam,
  type Site,
} from '../model';
import { SPECIALTY_IDS } from '../specialties';
import { blankStudent } from '../seed';
import {
  codeName,
  createAward,
  denied,
  fail,
  gradeSchema,
  integer,
  logActivity,
  mobile,
  profileSchema,
  str,
  token,
  type Context,
  type Input,
  type Mutation,
} from './common';
import { enroll, verifyFile } from './learning';
import type { Library, PayrollEntry } from '../model';

import { currentMonth, EMPTY_PERMISSIONS, EMPTY_PAY, normalizeAssistant, validMonth } from '../payroll';

const idSchema = z.string().regex(/^[\w-]{1,80}$/);
const copySchema = (len: number) =>
  z.object({ ar: z.string().trim().min(1).max(len), en: z.string().trim().min(1).max(len) });
const optionalCopySchema = (len: number) =>
  z.object({ ar: z.string().trim().max(len), en: z.string().trim().max(len) });
const lessonSchema = z.object({
  id: idSchema,
  title: copySchema(130),
  body: copySchema(2500),
  seconds: z.number().int().positive().max(86400),
  preview: z.boolean(),
  video: z.string().uuid().optional(),
  pdf: z.string().uuid().optional(),
});
const courseSchema = z.object({
  id: idSchema,
  title: copySchema(130),
  summary: copySchema(1500),
  grade: gradeSchema,
  term: z.number().int().min(1).max(2),
  unit: z.number().int().min(1).max(6),
  image: z.number().int().min(0).max(7),
  price: z.number().int().nonnegative().max(100000),
  before: z.number().int().nonnegative().max(100000),
  gated: z.boolean(),
  published: z.boolean(),
  chapters: z
    .array(z.object({ id: idSchema, title: copySchema(130), lessons: z.array(lessonSchema).min(1).max(50) }))
    .min(1)
    .max(25),
});
const siteSchema = z.object({
  name: copySchema(38),
  specialty: z.string().refine((v) => (SPECIALTY_IDS as string[]).includes(v)),
  customSubject: optionalCopySchema(42),
  stage: copySchema(48),
  headline: optionalCopySchema(42),
  hero: copySchema(280),
  about: copySchema(1600),
  notification: copySchema(400),
  certificate: copySchema(400),
  description: copySchema(350),
  color: z.string().regex(/^#[a-f0-9]{6}$/i),
  logo: z.union([
    z.literal(''),
    z
      .string()
      .max(190000)
      .regex(/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i),
  ]),
  portrait: z.union([z.literal(''), z.string().uuid()]),
  portraitCutout: z.boolean(),
  experience: z.coerce.number().int().min(0).max(70),
  studentsCount: z.coerce.number().int().min(0).max(10000000),
  rating: z.string().regex(/^[1-5](\.[0-9])?$/),
  english: z.boolean(),
  email: z.email().max(100),
  phone: z.string().regex(/^[0-9]{9,15}$/),
  vodafoneNumber: z.string().trim().max(24),
  instapayHandle: z.string().trim().max(80),
  gateways: z
    .array(
      z.string().refine((v) => Object.hasOwn(gatewayNames, v) && !['free', 'wallet', 'manual'].includes(v)),
    )
    .min(1)
    .max(6),
  permissions: z.object({ grading: z.boolean(), moderation: z.boolean(), support: z.boolean() }),
  singleDevice: z.boolean(),
});
async function editCourse(ctx: Context, input: Input): Mutation {
  const { lib } = ctx;
  const update = courseSchema.parse(input.course);
  const prev = pickCourse(lib, update.id);
  const c: Course = { ...update, rating: prev?.rating ?? 5, count: prev?.count ?? 0 };
  const occupied = lib.courses
    .filter((x) => x.id !== c.id)
    .flatMap(lessons)
    .map((l) => l.id);
  for (const l of lessons(c)) {
    if (occupied.includes(l.id)) fail();
    occupied.push(l.id);
    if (l.video) await verifyFile(ctx, l.video, 'lesson');
    if (l.pdf) await verifyFile(ctx, l.pdf, 'sheet');
  }
  if (
    c.gated &&
    lessons(c).some((l) => !lib.questions.some((q) => q.course === c.id && (!q.lesson || q.lesson === l.id)))
  )
    fail('أضف اختبارًا لكل درس أولًا.', 'Add a quiz to each lesson first.');
  lessons(c)[0].preview = true;
  if (prev) lib.courses[lib.courses.indexOf(prev)] = c;
  else lib.courses.unshift(c);
  if (!prev?.published && c.published)
    lib.posts.unshift({
      id: randomUUID(),
      kind: 'announcement',
      date: new Date().toISOString(),
      name: lib.site.name.ar,
      author: 'teacher',
      title: c.title,
      content: lib.site.notification,
    });
  return { id: c.id };
}
export async function manage(ctx: Context, action: string, input: Input): Mutation {
  const { lib, role, uid } = ctx;
  const teacher = role === 'teacher';
  const date = new Date().toISOString();
  if (!teacher && role !== 'assistant') denied();
  if (action === 'grade') {
    if (!teacher && !lib.site.permissions.grading) denied();
    const s = lib.submissions.find((x) => x.id === input.id);
    if (!s) fail();
    s.mark = integer(input.mark, 0, 100);
    s.feedback = str(input.feedback, 1200, 0);
    lib.posts.unshift({
      id: randomUUID(),
      kind: 'message',
      content: text(
        `تم تصحيح واجبك. حصلت على ${s.mark}/100. ${s.feedback}`,
        `Assignment graded: ${s.mark}/100. ${s.feedback}`,
      ),
      author: uid,
      name: lib.site.name.ar,
      to: s.student,
      date,
    });
    return {};
  }
  if (['answer', 'moderate'].includes(action)) {
    if (!teacher && !lib.site.permissions.moderation) denied();
    const p = lib.posts.find((x) => x.id === input.id);
    if (!p) fail();
    if (action === 'answer') {
      if (p.kind !== 'question') fail('الرد متاح على الأسئلة فقط', 'Replies are only for questions');
      p.reply = str(input.reply, 1200);
      lib.posts.unshift({
        id: randomUUID(),
        kind: 'message',
        content: text(`رد المدرس: ${p.reply}`, `Teacher reply: ${p.reply}`),
        author: uid,
        name: lib.site.name.ar,
        to: p.author,
        date,
      });
    } else {
      if (!['question', 'review', 'article', 'announcement'].includes(p.kind)) fail();
      p.hidden = !p.hidden;
    }
    return {};
  }
  if (action === 'ticketReply' || action === 'ticketStatus') {
    if (!teacher && !lib.site.permissions.support) denied();
    const tk = lib.tickets.find((x) => x.id === token(input.id));
    if (!tk) fail();
    if (action === 'ticketReply') {
      const msg = str(input.message, 1800, 1);
      tk.messages.push({ from: 'teacher', text: msg, date });
      if (input.resolve === true) tk.status = 'resolved';
      lib.posts.unshift({
        id: randomUUID(),
        kind: 'message',
        title: text(`رد على تذكرة: ${tk.subject}`, `Reply on ticket: ${tk.subject}`),
        content: text(msg),
        author: uid,
        name: lib.site.name.ar,
        to: tk.student,
        date,
      });
    } else {
      tk.status = z.enum(['open', 'resolved']).parse(input.status);
    }
    return {};
  }
  if (!teacher && ['settings', 'staff', 'walletAdjust', 'discount', 'generate', 'decision', 'pack'].includes(action)) denied();
  switch (action) {
    case 'settings': {
      const site: Site = siteSchema.parse(input.site);
      if (site.portrait) await verifyFile(ctx, site.portrait, 'portrait');
      lib.site = site;
      break;
    }
    case 'course':
      return editCourse(ctx, input);
    case 'publish': {
      const c = pickCourse(lib, token(input.id));
      if (!c) fail();
      c.published = !c.published;
      logActivity(
        lib,
        'course',
        `${c.published ? 'نُشر' : 'أُلغي نشر'} كورس «${c.title.ar}»`,
        `${c.published ? 'Published' : 'Unpublished'} ${c.title.en}`,
      );
      break;
    }
    case 'duplicateCourse': {
      const src = pickCourse(lib, token(input.id));
      if (!src) fail();
      const copy: Course = {
        ...structuredClone(src),
        id: randomUUID(),
        title: text(`${src.title.ar} (نسخة)`, `${src.title.en} (Copy)`),
        published: false,
        gated: false,
        count: 0,
        chapters: src.chapters.map((ch) => ({
          ...ch,
          id: randomUUID(),
          lessons: ch.lessons.map((l) => ({ ...l, id: randomUUID() })),
        })),
      };
      lib.courses.unshift(copy);
      logActivity(lib, 'course', `تم نسخ كورس «${src.title.ar}»`, `Duplicated course ${src.title.en}`);
      return { id: copy.id };
    }
    case 'deleteCourse': {
      const cid = token(input.id);
      const idx = lib.courses.findIndex((c) => c.id === cid);
      if (idx === -1) fail();
      if (lib.courses.length <= 1) fail('يجب إبقاء كورس واحد على الأقل.', 'Keep at least one course.');
      const [removed] = lib.courses.splice(idx, 1);
      lib.questions = lib.questions.filter((q) => q.course !== cid);
      lib.assignments = lib.assignments.filter((a) => a.course !== cid);
      lib.packs = lib.packs.filter((p) => !p.courses.includes(cid));
      for (const s of lib.students) {
        s.courses = s.courses.filter((x) => x !== cid);
        s.favorites = s.favorites.filter((x) => x !== cid);
      }
      logActivity(lib, 'course', `حُذف كورس «${removed.title.ar}»`, `Deleted course ${removed.title.en}`);
      break;
    }
    case 'question': {
      const c = pickCourse(lib, token(input.course));
      if (!c) fail();
      const lesson = input.lesson ? token(input.lesson) : undefined;
      if (lesson && !lessons(c).some((l) => l.id === lesson)) fail();
      const options = z.array(z.string().trim().min(1).max(280)).min(2).max(6).parse(input.options);
      const payload = {
        course: c.id,
        lesson,
        prompt: text(str(input.prompt, 500)),
        options: options.map((a) => text(a)),
        correct: integer(input.correct, 0, options.length - 1),
        feedback: text(str(input.feedback, 1200)),
      };
      if (input.id) {
        const existing = lib.questions.find((q) => q.id === token(input.id));
        if (!existing) fail();
        Object.assign(existing, payload);
      } else {
        lib.questions.push({ id: randomUUID(), ...payload });
      }
      break;
    }
    case 'assignment': {
      const c = pickCourse(lib, token(input.course));
      if (!c) fail();
      const due = z
        .string()
        .regex(/^\d{4}-\d{2}-\d{2}$/)
        .parse(input.due);
      const sheet = input.file ? await verifyFile(ctx, input.file, 'sheet') : undefined;
      lib.assignments.unshift({
        id: randomUUID(),
        course: c.id,
        title: text(str(input.title, 120)),
        instructions: text(str(input.instructions, 1200)),
        due,
        max: integer(input.max ?? 100, 10, 200),
        file: sheet,
        created: date,
      });
      lib.posts.unshift({
        id: randomUUID(),
        kind: 'announcement',
        author: uid,
        name: lib.site.name.ar,
        date,
        title: text(`واجب جديد: ${str(input.title, 120)}`, `New assignment: ${str(input.title, 120)}`),
        content: text(
          `أُضيف واجب جديد في كورس «${c.title.ar}» — آخر موعد للتسليم ${due}.`,
          `A new assignment was posted in ${c.title.en} — due ${due}.`,
        ),
      });
      break;
    }
    case 'exam': {
      const c = pickCourse(lib, token(input.course));
      if (!c) fail();
      const scopeKind = z.enum(['lesson', 'unit', 'all']).parse(input.scopeKind || 'all');
      const lessonId = input.scopeKind === 'lesson' ? token(input.lesson) : undefined;
      if (lessonId && !lessons(c).some((l) => l.id === lessonId)) fail('الدرس غير موجود', 'Lesson not found');
      const raw = z
        .array(
          z.object({
            id: z
              .string()
              .regex(/^[\w-]{1,80}$/)
              .optional(),
            type: z.enum(['mcq', 'tf', 'essay']),
            prompt: z.string().trim().min(2).max(600),
            options: z.array(z.string().trim().min(1).max(220)).max(6).default([]),
            correct: z.coerce.number().int().min(-1).max(5),
            modelAnswer: z.string().trim().max(1500).optional(),
            points: z.coerce.number().int().min(1).max(50).default(5),
          }),
        )
        .min(1)
        .max(60)
        .parse(input.questions);
      for (const q of raw) {
        if (q.type === 'essay') continue;
        if (q.options.length < 2) fail('أضف خيارين على الأقل', 'Add at least two options');
        if (q.correct < 0 || q.correct >= q.options.length)
          fail('حدد الإجابة الصحيحة', 'Select the correct answer');
      }
      const examQuestions = raw.map((q) => ({
        id: q.id || randomUUID(),
        type: q.type,
        prompt: text(q.prompt),
        options: q.type === 'tf' ? [text('صح', 'True'), text('خطأ', 'False')] : q.options.map((o) => text(o)),
        correct: q.type === 'essay' ? -1 : q.correct,
        modelAnswer: q.type === 'essay' && q.modelAnswer ? text(q.modelAnswer) : undefined,
        points: q.points,
      }));
      const payload: Exam = {
        id: randomUUID(),
        course: c.id,
        title: text(str(input.title, 140), input.titleEn ? str(input.titleEn, 140) : str(input.title, 140)),
        instructions: text(str(input.instructions, 900, 0)),
        scope: {
          kind: scopeKind,
          lesson: lessonId,
          unit: scopeKind === 'unit' ? integer(input.unit, 1, 6) : undefined,
        },
        duration: integer(input.duration ?? 20, 1, 240),
        passScore: integer(input.passScore ?? 60, 1, 100),
        due: input.due ? z.string().date().parse(input.due) : undefined,
        showResults: z.enum(['instant', 'after_publish']).parse(input.showResults || 'instant'),
        resultsPublished:
          typeof input.resultsPublished === 'boolean'
            ? input.resultsPublished
            : input.showResults !== 'after_publish',
        published: input.published === true,
        questions: examQuestions,
        created: date,
      };
      const existing = input.id ? lib.exams.find((e) => e.id === token(input.id)) : undefined;
      if (existing) {
        const attempts = lib.attempts.filter((a) => a.exam === existing.id).length;
        if (attempts > 0)
          fail(
            'لا يمكن تعديل امتحان بدأ الطلاب أداءه. أنشئ نسخة جديدة.',
            'Exam already attempted; create a copy instead.',
          );
        Object.assign(existing, { ...payload, id: existing.id, created: existing.created });
      } else lib.exams.unshift(payload);
      break;
    }
    case 'examPublish': {
      const exam = lib.exams.find((e) => e.id === token(input.id));
      if (!exam) fail();
      if (input.target === 'results') exam.resultsPublished = !exam.resultsPublished;
      else exam.published = !exam.published;
      break;
    }
    case 'gradeExam': {
      if (!teacher && !lib.site.permissions.grading) denied();
      const attempt = lib.attempts.find((a) => a.id === token(input.id));
      if (!attempt) fail();
      const exam = lib.exams.find((e) => e.id === attempt.exam);
      if (!exam) fail();
      const essayQs = exam.questions.filter((q) => q.type === 'essay');
      const marks = z.array(z.coerce.number().int().min(0).max(50)).length(essayQs.length).parse(input.marks);
      marks.forEach((m, i) => {
        if (m > essayQs[i].points)
          fail(`درجة السؤال المقالي لا تتجاوز ${essayQs[i].points}`, 'Essay mark exceeds max points');
      });
      attempt.essayMarks = marks;
      attempt.feedback = input.feedback ? str(input.feedback, 1200, 0) : attempt.feedback;
      attempt.status = 'graded';
      attempt.totalScore = attempt.autoScore;
      attempt.reviewedBy = uid;
      exam.resultsPublished = true;
      const pct = examPoints(exam)
        ? Math.round(((attempt.autoScore + marks.reduce((a, b) => a + b, 0)) * 100) / examPoints(exam))
        : 0;
      lib.posts.unshift({
        id: randomUUID(),
        kind: 'message',
        author: uid,
        name: lib.site.name.ar,
        date,
        to: attempt.student,
        title: text(`تم تصحيح امتحان: ${exam.title.ar}`, `Exam graded: ${exam.title.en}`),
        content: text(
          `نتيجتك ${pct}%${attempt.feedback ? ` — ${attempt.feedback}` : ''}`,
          `Your result is ${pct}%${attempt.feedback ? ` — ${attempt.feedback}` : ''}`,
        ),
      });
      break;
    }
    case 'remove': {
      const type = z
        .enum(['events', 'packs', 'codes', 'posts', 'questions', 'assignments', 'assistants', 'exams'])
        .parse(input.type);
      const index = lib[type].findIndex((x) => x.id === input.id);
      if (index === -1) fail();
      if (type === 'questions') {
        const question = lib.questions[index];
        const c = pickCourse(lib, question.course);
        if (
          c?.gated &&
          lessons(c).some(
            (l) =>
              !lib.questions.some(
                (q) => q.id !== question.id && q.course === c.id && (!q.lesson || q.lesson === l.id),
              ),
          )
        )
          fail(
            'أضف سؤالًا بديلًا أو أوقف شرط اجتياز الاختبار أولًا.',
            'Add a replacement question or turn off quiz gating first.',
          );
      }
      lib[type].splice(index, 1);
      break;
    }
    case 'active': {
      const user = lib.students.find((s) => s.id === input.id);
      if (!user) fail();
      user.active = !user.active;
      if (!user.active)
        await ctx.tx.delete(sessions).where(and(eq(sessions.uid, user.id), eq(sessions.space, ctx.space)));
      break;
    }
    case 'addStudent': {
      const info = profileSchema.parse(input);
      const login = z
        .union([z.string().trim().email().max(120), mobile])
        .transform((s) => s.toLowerCase())
        .parse(input.login);
      if (lib.students.some((s) => s.login === login))
        fail('هذا الحساب موجود بالفعل في قائمة الطلاب.', 'A student with this login already exists.');
      const student = blankStudent(randomUUID(), info.name, login, info.grade, info.province, info.parent);
      student.avatar = lib.students.length % 9;
      const initialCourse = input.course ? pickCourse(lib, token(input.course)) : undefined;
      if (initialCourse) {
        student.courses.push(initialCourse.id);
        initialCourse.count++;
      }
      lib.students.unshift(student);
      logActivity(lib, 'student', `أضاف المدرس الطالب «${student.name}»`, `Added student ${student.name}`);
      break;
    }
    case 'enrollStudent': {
      const user = lib.students.find((s) => s.id === token(input.student));
      const c = pickCourse(lib, token(input.course));
      if (!user || !c) fail();
      const op = z.enum(['add', 'remove']).parse(input.op || 'add');
      if (op === 'add') {
        if (!user.courses.includes(c.id)) {
          user.courses.push(c.id);
          c.count++;
          lib.orders.unshift({
            id: randomUUID(),
            student: user.id,
            course: c.id,
            items: [c.id],
            price: 0,
            discount: 100,
            method: 'manual',
            date,
            status: 'paid',
          });
          lib.posts.unshift({
            id: randomUUID(),
            kind: 'message',
            to: user.id,
            author: uid,
            name: lib.site.name.ar,
            date,
            content: text(
              `تم تفعيل كورس «${c.title.ar}» في حسابك بواسطة المدرس.`,
              `Your teacher activated ${c.title.en} on your account.`,
            ),
          });
          logActivity(
            lib,
            'enroll',
            `تفعيل يدوي لكورس «${c.title.ar}» للطالب ${user.name}`,
            `Manually enrolled ${user.name} in ${c.title.en}`,
          );
        }
      } else {
        if (user.courses.includes(c.id)) {
          user.courses = user.courses.filter((x) => x !== c.id);
          c.count = Math.max(0, c.count - 1);
        }
      }
      break;
    }
    case 'walletAdjust': {
      const user = lib.students.find((s) => s.id === token(input.student));
      if (!user) fail();
      const delta = integer(input.delta, -100000, 100000);
      if (!delta) fail();
      user.wallet = Math.max(0, user.wallet + delta);
      lib.posts.unshift({
        id: randomUUID(),
        kind: 'message',
        to: user.id,
        author: uid,
        name: lib.site.name.ar,
        date,
        content: text(
          delta > 0
            ? `تم إضافة ${delta} ج.م إلى رصيد محفظتك.`
            : `تم خصم ${Math.abs(delta)} ج.م من رصيد محفظتك.`,
          delta > 0
            ? `${delta} EGP added to your wallet.`
            : `${Math.abs(delta)} EGP deducted from your wallet.`,
        ),
      });
      break;
    }
    case 'resetDevice': {
      if (input.all === true) {
        await ctx.tx.delete(sessions).where(and(eq(sessions.space, ctx.space), eq(sessions.role, 'student')));
      } else {
        const user = lib.students.find((s) => s.id === token(input.id));
        if (!user) fail();
        await ctx.tx.delete(sessions).where(and(eq(sessions.uid, user.id), eq(sessions.space, ctx.space)));
      }
      break;
    }
    case 'issueCert': {
      const user = lib.students.find((s) => s.id === token(input.student));
      const c = pickCourse(lib, token(input.course));
      if (!user || !c) fail();
      if (lib.certificates.some((a) => a.student === user.id && a.course === c.id))
        fail('الطالب لديه شهادة لهذا الكورس بالفعل.', 'Student already has a certificate for this course.');
      await createAward(ctx.tx, lib, ctx.space, user, c);
      logActivity(
        lib,
        'certificate',
        `أصدر المدرس شهادة لـ ${user.name}`,
        `Issued certificate for ${user.name}`,
      );
      break;
    }
    case 'revokeCert': {
      const cid = token(input.id);
      const award = lib.certificates.find((a) => a.id === cid);
      if (!award) fail();
      lib.certificates = lib.certificates.filter((a) => a.id !== cid);
      await ctx.tx.delete(awards).where(eq(awards.id, cid));
      break;
    }
    case 'staff': {
      const op = z.enum(['promote', 'update', 'salary', 'pay', 'payrollEdit', 'payrollRemove', 'remove']).parse(input.op);
      const staffId = input.id ? token(input.id) : '';
      const existing = staffId ? lib.assistants.find((a) => a.id === staffId) : undefined;
      if (op !== 'promote' && !existing) fail('المساعد غير موجود', 'Assistant not found');
      const permissions = z
        .object({ grading: z.boolean(), moderation: z.boolean(), support: z.boolean(), students: z.boolean() })
        .parse(input.permissions || existing?.permissions || EMPTY_PERMISSIONS);
      if (op === 'promote') {
        const accountId = z.string().uuid().parse(input.accountId);
        const [account] = await ctx.tx.select().from(accounts).where(and(eq(accounts.id, accountId), eq(accounts.space, ctx.space))).limit(1);
        const student = lib.students.find((x) => x.id === accountId);
        if (!account || !student || student.id === 'demo' || student.id.startsWith('student'))
          fail('اختر حسابًا مسجّلًا في المنصة', 'Choose an account registered on this platform');
        if (lib.assistants.some((a) => a.contact.toLowerCase() === account.login.toLowerCase() || a.accountId === accountId))
          fail('هذا الحساب مساعد بالفعل', 'This account is already an assistant');
        lib.assistants.unshift({
          id: randomUUID(), accountId, name: student.name, contact: account.login, active: true, role: 'assistant',
          permissions, created: date,
          pay: { ...EMPTY_PAY, month: currentMonth() }, payroll: [],
        });
        logActivity(lib, 'student', `تم تعيين ${student.name} مساعدًا`, `Promoted ${student.name} to assistant`);
        break;
      }
      if (op === 'remove') {
        lib.assistants = lib.assistants.filter((a) => a.id !== staffId);
        await ctx.tx.delete(sessions).where(and(eq(sessions.uid, existing!.accountId || ''), eq(sessions.space, ctx.space)));
        break;
      }
      normalizeAssistant(existing!);
      if (op === 'update') {
        existing!.permissions = permissions;
        if (typeof input.active === 'boolean') existing!.active = input.active;
        if (!existing!.active)
          await ctx.tx.delete(sessions).where(and(eq(sessions.uid, existing!.accountId || ''), eq(sessions.space, ctx.space)));
        break;
      }
      if (op === 'salary') {
        const amount = (v: unknown, max = 1000000) => z.coerce.number().int().min(0).max(max).parse(v ?? 0);
        const pay = { base: amount(input.base), deductions: amount(input.deductions), late: amount(input.late), bonus: amount(input.bonus) };
        if (pay.deductions + pay.late > pay.base + pay.bonus)
          fail('الخصم والتأخير لا يمكن أن يتجاوزا الراتب والمكافأة', 'Deductions cannot exceed salary plus bonus');
        existing!.pay = {
          ...existing!.pay, ...pay, month: validMonth(input.month) || existing!.pay.month,
          note: typeof input.note === 'string' ? input.note.trim().slice(0, 400) : existing!.pay.note,
        };
        break;
      }
      const entryId = input.entryId ? token(input.entryId) : '';
      const target = entryId ? existing!.payroll.find((e) => e.id === entryId) : undefined;
      if (entryId && !target) fail('السجل غير موجود', 'Payroll entry not found');
      if (op === 'payrollRemove') {
        if (target) existing!.pay.paid = Math.max(0, Math.round((existing!.pay.paid - target.paid) * 100) / 100);
        existing!.payroll = existing!.payroll.filter((e) => e.id !== entryId);
        break;
      }
      const value = z.coerce.number().int().min(0).max(10000000).parse(input.amount);
      const month = validMonth(input.month) || target?.month || existing!.pay.month;
      if (month !== existing!.pay.month) fail('سجل الدفعات يخص شهر الراتب الحالي فقط', 'Payments belong to the current payroll month');
      if (op === 'pay') {
        if (value <= 0) fail('أدخل مبلغًا أكبر من صفر', 'Enter an amount greater than zero');
        const entry: PayrollEntry = {
          id: randomUUID(), date, month, base: 0, deductions: 0, late: 0, bonus: 0, paid: value,
          note: typeof input.note === 'string' ? str(input.note, 400, 0) : '',
          author: currentStaffName(lib, uid),
        };
        existing!.payroll.unshift(entry);
        existing!.pay.paid = Math.round((existing!.pay.paid + value) * 100) / 100;
        existing!.pay.month = month;
      } else {
        if (!target) fail('حدد سجل الدفعات المطلوب تعديله', 'Select the payroll entry to edit');
        const delta = Math.round((value - target!.paid) * 100) / 100;
        target!.paid = value;
        target!.note = typeof input.note === 'string' ? str(input.note, 400, 0) : target!.note;
        existing!.pay.paid = Math.max(0, Math.round((existing!.pay.paid + delta) * 100) / 100);
      }
      break;
    }
    case 'broadcast': {
      const kind = z.enum(['message', 'announcement', 'article']).parse(input.kind);
      const content = text(str(input.content, 4000));
      const title = input.title ? text(str(input.title, 120)) : undefined;
      if (kind === 'message' && Array.isArray(input.recipients)) {
        const ids = z.array(idSchema).min(1).max(200).parse(input.recipients);
        for (const rid of ids) {
          if (lib.students.some((s) => s.id === rid)) {
            lib.posts.unshift({
              id: randomUUID(),
              kind: 'message',
              to: rid,
              author: uid,
              name: lib.site.name.ar,
              date,
              title,
              content,
            });
          }
        }
        break;
      }
      const to = kind === 'message' ? token(input.to) : undefined;
      if (to && !lib.students.some((s) => s.id === to)) fail();
      lib.posts.unshift({
        id: randomUUID(),
        kind,
        to,
        author: uid,
        name: lib.site.name.ar,
        date,
        title,
        content,
      });
      break;
    }
    case 'schedule': {
      const url = new URL(z.url().parse(input.url));
      if (url.protocol !== 'https:' || !/(^|\.)zoom\.us$|^meet\.google\.com$/.test(url.hostname))
        fail('استخدم رابط Zoom أو Google Meet', 'Use a Zoom or Google Meet link');
      const start = new Date(str(input.date, 80));
      if (!Number.isFinite(start.getTime()) || start.getTime() <= Date.now())
        fail('اختر موعدًا لاحقًا', 'Choose a future time');
      lib.events.push({
        id: randomUUID(),
        date: start.toISOString(),
        url: url.href,
        title: text(str(input.title, 140)),
        description: input.description ? text(str(input.description, 400)) : undefined,
        duration: input.duration ? integer(input.duration, 15, 360) : 60,
        grade: integer(input.grade, 0, 3),
      });
      lib.events.sort((a, b) => a.date.localeCompare(b.date));
      break;
    }
    case 'recording': {
      const ev = lib.events.find((e) => e.id === token(input.id));
      if (!ev) fail();
      const raw = String(input.recording || '').trim();
      if (!raw) {
        delete ev.recording;
      } else {
        const u = new URL(z.url().parse(raw));
        if (u.protocol !== 'https:') fail('استخدم رابط HTTPS صالح', 'Use a valid HTTPS link');
        ev.recording = u.href;
      }
      break;
    }
    case 'pack': {
      const courses = [...new Set(z.array(idSchema).min(1).parse(input.courses))];
      if (courses.some((id) => !pickCourse(lib, id)?.published)) fail();
      lib.packs.push({
        id: randomUUID(),
        name: text(str(input.name, 60)),
        description: text(str(input.description, 240)),
        price: integer(input.price, 0, 100000),
        courses,
        featured: input.featured === true,
      });
      break;
    }
    case 'discount': {
      const id = codeName(input.code);
      if (lib.codes.some((x) => x.id === id)) fail('الكود موجود بالفعل', 'Code already exists');
      const note = input.note ? str(input.note, 60, 0) : undefined;
      lib.codes.unshift({ id, value: integer(input.value, 1, 99), kind: 'discount', note });
      break;
    }
    case 'generate': {
      const n = integer(input.quantity, 1, 50);
      const kind = z.enum(['access', 'wallet']).parse(input.kind || 'access');
      const note = input.note ? str(input.note, 60, 0) : undefined;
      if (kind === 'wallet') {
        const amount = integer(input.amount, 10, 10000);
        for (let i = 0; i < n; i++)
          lib.codes.unshift({
            id: 'WL-' + randomBytes(4).toString('hex').toUpperCase(),
            value: 0,
            amount,
            kind: 'wallet',
            note,
          });
      } else {
        const course = input.course ? token(input.course) : undefined;
        if (course && !pickCourse(lib, course)) fail();
        for (let i = 0; i < n; i++)
          lib.codes.unshift({
            id: 'AY-' + randomBytes(5).toString('hex').toUpperCase(),
            value: 100,
            kind: 'access',
            course,
            note,
          });
      }
      logActivity(lib, 'code', `تم توليد ${n} كود جديد`, `Generated ${n} new codes`);
      break;
    }
    case 'decision': {
      const order = lib.orders.find((o) => o.id === input.id);
      if (!order) fail();
      const s = lib.students.find((x) => x.id === order.student);
      if (!s) fail();
      if (order.status === 'pending' && input.value === 'paid') enroll(lib, order, s);
      else if (order.status === 'pending' && input.value === 'declined') order.status = 'declined';
      else if (order.status === 'paid' && input.value === 'refunded') {
        order.status = 'refunded';
        if (order.method === 'wallet') s.wallet += order.price;
        for (const item of order.items) {
          if (lib.orders.some((o) => o.status === 'paid' && o.items.includes(item) && o.student === s.id))
            continue;
          s.courses = s.courses.filter((id) => id !== item);
          const course = pickCourse(lib, item);
          if (course) course.count = Math.max(0, course.count - 1);
          const award = lib.certificates.find((a) => a.student === s.id && a.course === item);
          if (award) {
            lib.certificates = lib.certificates.filter((a) => a.id !== award.id);
            await ctx.tx.delete(awards).where(eq(awards.id, award.id));
          }
        }
      } else fail();
      if (input.value !== 'paid')
        lib.posts.unshift({
          id: randomUUID(),
          kind: 'message',
          author: uid,
          name: lib.site.name.ar,
          date,
          to: s.id,
          content:
            order.status === 'refunded'
              ? text('تم استرداد قيمة اشتراكك.', 'Your payment was refunded.')
              : text(
                  'تعذر قبول الإيصال، راجع بيانات التحويل.',
                  'Receipt declined. Check your transfer details.',
                ),
        });
      break;
    }
    default:
      denied();
  }
  return {};
}

function currentStaffName(lib: Library, uid: string): string {
  return lib.assistants.find((a) => a.accountId === uid)?.name || lib.site.name.ar;
}
