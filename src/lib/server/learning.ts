import 'server-only';
import { randomUUID } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { z } from 'zod';
import { files } from '@/db/schema';
import {
  allDone,
  dateKey,
  examHasEssay,
  examPoints,
  hasAccess,
  lessons,
  pickCourse,
  quizFor,
  text,
  type Exam,
  type ExamAttempt,
  type Library,
  type Order,
  type Student,
} from '../model';
import { REVIEW_MODE } from '../review';
import {
  codeName,
  createAward,
  denied,
  fail,
  integer,
  logActivity,
  profileSchema,
  str,
  token,
  type Context,
  type Input,
  type Mutation,
} from './common';

const lookup = (lib: Library, key: unknown) => {
  const v = lib.codes.find((x) => x.id === codeName(key) && !x.used);
  if (!v) fail('الكود غير صحيح أو تم استخدامه', 'Code is invalid or has already been used');
  return v;
};
export async function verifyFile(ctx: Context, key: unknown, kind: string) {
  const id = z.string().uuid().parse(key);
  const [row] = await ctx.tx
    .select({ id: files.id })
    .from(files)
    .where(and(eq(files.id, id), eq(files.space, ctx.space), eq(files.owner, ctx.uid), eq(files.kind, kind)));
  if (!row) fail('الملف غير متاح. أعد رفعه.', 'File unavailable. Please upload it again.');
  return row.id;
}
export function enroll(lib: Library, order: Order, user: Student) {
  for (const item of order.items) {
    if (!user.courses.includes(item)) {
      user.courses.push(item);
      const c = pickCourse(lib, item);
      if (c) c.count++;
    }
  }
  order.status = 'paid';
  lib.posts.unshift({
    id: randomUUID(),
    author: 'teacher',
    name: lib.site.name.ar,
    kind: 'message',
    to: user.id,
    date: new Date().toISOString(),
    content: text(
      'تم تفعيل اشتراكك. ابدأ من صفحة كورساتي.',
      'Your enrollment is active. Go to My courses to start.',
    ),
  });
}
async function buy(ctx: Context, me: Student, input: Input): Mutation {
  const { lib } = ctx;
  const c = pickCourse(lib, token(input.id));
  if (!c?.published) denied();
  const pack = input.pack ? lib.packs.find((p) => p.id === token(input.pack)) : undefined;
  if (input.pack && (!pack || !pack.courses.includes(c.id))) fail();
  const items = pack?.courses || [c.id];
  if (items.some((id) => !pickCourse(lib, id)?.published)) fail();
  if (items.every((id) => me.courses.includes(id))) fail('أنت مشترك بالفعل', 'You already have access');
  if (
    lib.orders.some(
      (o) => o.student === me.id && o.status === 'pending' && o.items.some((i) => items.includes(i)),
    )
  )
    fail('لديك إيصال قيد المراجعة لهذا الكورس', 'A receipt for this course is under review');
  const price = pack ? pack.price : c.price;
  const coupon = input.code && price ? lookup(lib, input.code) : undefined;
  if (coupon?.kind === 'wallet')
    fail('هذا كود شحن محفظة، فعّله من صفحة المحفظة.', 'This is a wallet code. Redeem it in your Wallet.');
  if (coupon?.course && !items.includes(coupon.course))
    fail('هذا الكود مخصص لكورس آخر.', 'This code is restricted to a different course.');
  const pct = coupon?.value || 0;
  const finalPrice = Math.round((price * (100 - pct)) / 100);
  const method = price === 0 ? 'free' : pct === 100 ? 'code' : token(input.method);
  if (method !== 'free' && method !== 'wallet' && !lib.site.gateways.includes(method))
    fail('طريقة الدفع غير متاحة', 'Payment method unavailable');
  if ((price > 0 && method === 'free') || (method === 'code' && pct !== 100))
    fail('استخدم كود اشتراك ساريًا', 'Use a valid access code');
  if (method === 'wallet') {
    if (me.wallet < finalPrice)
      fail('رصيد المحفظة غير كافٍ لإتمام الاشتراك.', 'Insufficient wallet balance for this order.');
    me.wallet -= finalPrice;
  }
  const manual = ['cash', 'instapay'].includes(method);
  const receipt = manual ? await verifyFile(ctx, input.receipt, 'receipt') : undefined;
  const order: Order = {
    id: randomUUID(),
    student: me.id,
    course: c.id,
    pack: pack?.id,
    items,
    price: finalPrice,
    discount: pct,
    method,
    receipt,
    date: new Date().toISOString(),
    status: manual ? 'pending' : 'paid',
  };
  if (coupon && pct === 100) {
    coupon.used = true;
    coupon.usedBy = me.name;
    coupon.usedAt = order.date;
  }
  lib.orders.unshift(order);
  if (!manual) {
    enroll(lib, order, me);
    logActivity(lib, 'enroll', `اشترك ${me.name} في «${c.title.ar}»`, `${me.name} enrolled in ${c.title.en}`);
  } else {
    logActivity(lib, 'payment', `رفع ${me.name} إيصال دفع للمراجعة`, `${me.name} uploaded a payment receipt`);
  }
  return { id: order.id };
}
export async function learn(ctx: Context, action: string, input: Input): Mutation {
  const { lib, me, role, uid } = ctx;
  const date = new Date().toISOString();
  if (action === 'coupon') {
    const v = lookup(lib, input.code);
    if (v.kind === 'wallet')
      fail('هذا كود شحن محفظة، فعّله من صفحة المحفظة.', 'This is a wallet code. Redeem it in your Wallet.');
    return { discount: v.value };
  }
  if (action === 'post' && input.kind === 'contact') {
    lib.posts.unshift({
      id: randomUUID(),
      author: uid || 'visitor',
      date,
      name: str(input.name, 70),
      kind: 'contact',
      content: text(str(input.content, 1800, 3)),
      title: text(str(input.contact, 120, 5)),
    });
    return {};
  }
  if (!me || role !== 'student' || !me.active) denied();
  if (!me.days.includes(dateKey())) me.days.push(dateKey());
  if (action === 'buy') return buy(ctx, me, input);
  if (action === 'profile') {
    const avatar = input.avatar !== undefined ? integer(input.avatar, 0, 8) : me.avatar;
    Object.assign(me, profileSchema.parse(input), { en: undefined, avatar });
    return {};
  }
  if (action === 'goal') {
    me.goal = integer(input.goal, 1, 50);
    return {};
  }
  if (action === 'task') {
    const op = z.enum(['add', 'toggle', 'remove']).parse(input.op);
    if (op === 'add') {
      if (me.tasks.length >= 60) fail('وصلت للحد الأقصى للمهام', 'Maximum tasks reached');
      const due = input.due ? z.string().regex(/^\d{4}-\d{2}-\d{2}$/).parse(input.due) : undefined;
      me.tasks.unshift({ id: randomUUID(), text: str(input.text, 180), done: false, due });
    } else {
      const tid = token(input.id);
      if (op === 'toggle') {
        const item = me.tasks.find((x) => x.id === tid);
        if (item) item.done = !item.done;
      } else {
        me.tasks = me.tasks.filter((x) => x.id !== tid);
      }
    }
    return {};
  }
  if (action === 'redeem') {
    const v = lookup(lib, input.code);
    if (v.kind === 'wallet') {
      const amount = v.amount || 0;
      if (amount <= 0) fail();
      me.wallet += amount;
      v.used = true;
      v.usedBy = me.name;
      v.usedAt = date;
      logActivity(lib, 'code', `شحن ${me.name} محفظته بـ ${amount} ج.م`, `${me.name} redeemed ${amount} EGP wallet code`);
      return { info: String(amount) };
    }
    if (v.value === 100) {
      const cid = v.course || (input.course ? token(input.course) : '');
      if (!cid) return { info: 'PICK_COURSE' };
      const c = pickCourse(lib, cid);
      if (!c?.published) fail('الكورس غير متاح', 'Course unavailable');
      if (me.courses.includes(c.id)) fail('أنت مشترك بالفعل في هذا الكورس', 'Already enrolled in this course');
      const order: Order = {
        id: randomUUID(),
        student: me.id,
        course: c.id,
        items: [c.id],
        price: 0,
        discount: 100,
        method: 'code',
        date,
        status: 'paid',
      };
      v.used = true;
      v.usedBy = me.name;
      v.usedAt = date;
      lib.orders.unshift(order);
      enroll(lib, order, me);
      logActivity(lib, 'enroll', `فعّل ${me.name} «${c.title.ar}» بكود سنتر`, `${me.name} activated ${c.title.en} via code`);
      return { id: c.id, info: 'ENROLLED' };
    }
    fail('هذا كوبون خصم، استخدمه في صفحة الدفع عند شراء الكورس.', 'This is a discount coupon. Apply it during checkout.');
  }
  if (action === 'ticket') {
    const op = z.enum(['open', 'reply']).parse(input.op || 'open');
    if (op === 'open') {
      const category = z.enum(['technical', 'payment', 'academic', 'other']).parse(input.category);
      const subject = str(input.subject, 120, 3);
      const body = str(input.message, 1800, 3);
      lib.tickets.unshift({
        id: randomUUID(),
        student: me.id,
        name: me.name,
        subject,
        category,
        status: 'open',
        date,
        messages: [{ from: 'student', text: body, date }],
      });
      logActivity(lib, 'ticket', `فتح ${me.name} تذكرة دعم: ${subject}`, `${me.name} opened ticket: ${subject}`);
      return {};
    }
    const tk = lib.tickets.find((x) => x.id === token(input.id) && x.student === me.id);
    if (!tk) fail();
    tk.messages.push({ from: 'student', text: str(input.message, 1800, 1), date });
    tk.status = 'open';
    return {};
  }
  if (action === 'submitExam') {
    const exam = lib.exams.find((e) => e.id === token(input.id));
    if (!exam || !exam.published) fail('الامتحان غير متاح', 'Exam unavailable');
    const course = pickCourse(lib, exam.course);
    if (!course) fail();
    if (REVIEW_MODE || me.courses.includes(course.id)) {
      const answers = z
        .array(z.union([z.coerce.number().int().min(-1).max(20), z.string().max(4000)]))
        .length(exam.questions.length)
        .parse(input.answers);
      let autoScore = 0;
      exam.questions.forEach((q, i) => {
        if (q.type === 'essay') return;
        if (Number(answers[i]) === q.correct) autoScore += q.points;
      });
      const attempt: ExamAttempt = {
        id: randomUUID(),
        exam: exam.id,
        student: me.id,
        course: course.id,
        date,
        seconds: integer(input.seconds ?? 0, 0, 86400),
        answers,
        autoScore,
        status: examHasEssay(exam) ? 'pending' : 'graded',
        totalScore: autoScore,
        reviewedBy: examHasEssay(exam) ? undefined : 'auto',
      };
      lib.attempts = [attempt, ...lib.attempts.filter((a) => !(a.exam === exam.id && a.student === me.id))];
      const pct = examPoints(exam) ? Math.round((autoScore * 100) / examPoints(exam)) : 0;
      return { id: attempt.id, score: pct, info: examHasEssay(exam) ? 'PENDING_ESSAY' : 'AUTO' };
    }
    fail('اشترك في الكورس لأداء الامتحان', 'Enroll in the course to take the exam');
  }
  if (action === 'mark') {
    if (input.id) {
      const pid = token(input.id);
      if (!me.read.includes(pid)) me.read.push(pid);
    } else {
      me.read = lib.posts
        .filter((p) => (p.kind === 'message' && p.to === uid) || p.kind === 'announcement')
        .map((p) => p.id);
    }
    return {};
  }
  if (action === 'favorite') {
    const id = token(input.id);
    if (!pickCourse(lib, id)?.published) fail();
    me.favorites = me.favorites.includes(id) ? me.favorites.filter((x) => x !== id) : [id, ...me.favorites];
    return {};
  }
  const course = pickCourse(lib, token(input.course));
  if (!course?.published) denied();
  const enrolled = me.courses.includes(course.id);
  if (action === 'submit') {
    if (!enrolled) denied();
    const file = await verifyFile(ctx, input.file, 'assignment');
    const assignment = input.assignment ? token(input.assignment) : undefined;
    if (assignment && !lib.assignments.some((a) => a.id === assignment && a.course === course.id)) fail();
    lib.submissions = lib.submissions.filter(
      (s) => !(s.student === uid && s.course === course.id && (s.assignment || '') === (assignment || '')),
    );
    lib.submissions.unshift({ id: randomUUID(), student: uid, course: course.id, assignment, file, date });
    logActivity(lib, 'grade', `سلّم ${me.name} واجب «${course.title.ar}»`, `${me.name} submitted homework for ${course.title.en}`);
    return {};
  }
  const lesson = lessons(course).find((l) => l.id === token(input.lesson || input.id));
  if (!lesson || !hasAccess(course, lesson, role, me)) denied();
  const id = lesson.id;
  if (action === 'post') {
    const kind = z.enum(['question', 'review']).parse(input.kind);
    if (kind === 'review' && !enrolled) denied();
    const content = text(str(input.content, 1600, 2));
    const rating = kind === 'review' ? integer(input.rating, 1, 5) : undefined;
    if (kind === 'review')
      lib.posts = lib.posts.filter((p) => p.kind !== kind || p.author !== uid || p.course !== course.id);
    lib.posts.unshift({
      id: randomUUID(),
      content,
      kind,
      rating,
      date,
      course: course.id,
      lesson: id,
      author: uid,
      name: me.name,
    });
    return {};
  }
  if (action === 'note') {
    const val = str(input.note, 8000, 0);
    if (val) me.notes[id] = val;
    else delete me.notes[id];
    return {};
  }
  if (!enrolled) fail('اشترك في الكورس لحفظ تقدّمك', 'Enroll to save your progress');
  if (action === 'position') {
    me.last = id;
    me.positions[id] = integer(input.position, 0, 86400);
    return {};
  }
  if (action === 'complete' || action === 'quiz') {
    let score: number | undefined;
    let corrections;
    if (action === 'quiz') {
      const questions = quizFor(lib, course, lesson);
      if (!questions.length) fail();
      const answers = z.array(z.number().int().min(-1).max(30)).length(questions.length).parse(input.answers);
      score = Math.round(
        (questions.filter((q, i) => q.correct === answers[i]).length * 100) / questions.length,
      );
      if (!me.results[id] || me.results[id].score <= score) me.results[id] = { score, answers, date };
      corrections = questions.map((q) => ({ correct: q.correct, feedback: q.feedback }));
    }
    if (action === 'complete' || (score ?? 0) >= 60) {
      if (!me.done.includes(id)) me.done.push(id);
      me.last = id;
      if (allDone(course, me) && (!course.gated || lessons(course).every((l) => me.results[l.id]?.score >= 60)))
        await createAward(ctx.tx, lib, ctx.space, me, course);
    }
    return { score, corrections };
  }
  return fail();
}
