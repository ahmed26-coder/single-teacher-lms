import 'server-only';
import { randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { and, eq, gt } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { accounts, sessions } from '@/db/schema';
import { cookieSettings, digest, identity, isUUID, visible } from '../read';
import { blankStudent, seed } from '../seed';
import { dateKey, type ActionResult, type Role } from '../model';
import { fail, type Input, mobile, openSpace, profileSchema, save } from './common';

const derive = promisify(scrypt);
const password = z.string().min(8).max(128);
const loginSchema = z.union([z.string().trim().email().max(120), mobile]).transform((s) => s.toLowerCase());
const hash = async (p: string, salt = randomBytes(16).toString('hex')) =>
  `${salt}:${((await derive(p, salt, 64)) as Buffer).toString('hex')}`;
const wrong = () =>
  fail('رقم الموبايل أو البريد أو كلمة المرور غير صحيحة', 'The login or password is incorrect');
export const authActions = ['login', 'register', 'demo', 'logout', 'forgot', 'reset', 'google', 'password'];
export async function authenticate(action: string, input: Input, req?: Request): Promise<ActionResult> {
  const current = await identity(req);
  const settings = await cookieSettings(req);
  const previous = digest(current.token);
  if (action === 'logout') {
    if (current.token) await db.delete(sessions).where(eq(sessions.digest, previous));
    const keepSpace = current.home || current.space;
    const { loadSpace } = await import('../read');
    return { data: visible((await loadSpace(keepSpace)) || seed(), 'visitor', ''), session: '', space: keepSpace };
  }
  if (action === 'password') {
    if (current.role !== 'student' || !current.uid) fail('سجّل الدخول أولًا', 'Please sign in first', 401);
    const [acc] = isUUID(current.uid)
      ? await db.select().from(accounts).where(eq(accounts.id, current.uid)).limit(1)
      : [];
    if (!acc)
      fail(
        'تغيير كلمة المرور متاح للحسابات المسجّلة فقط (وليس الحساب التجريبي).',
        'Password change is available for registered accounts (not the demo user).',
      );
    const oldCheck = await hash(password.parse(input.current), acc.password.split(':')[0]);
    if (!timingSafeEqual(Buffer.from(acc.password), Buffer.from(oldCheck)))
      fail('كلمة المرور الحالية غير صحيحة', 'Current password is incorrect');
    const nextHash = await hash(password.parse(input.next));
    await db.update(accounts).set({ password: nextHash }).where(eq(accounts.id, acc.id));
    return {};
  }
  const demo = action === 'demo' || action === 'google';
  const login = demo ? '' : loginSchema.parse(input.login);
  const [account] = demo ? [] : await db.select().from(accounts).where(eq(accounts.login, login)).limit(1);
  if (action === 'forgot' || action === 'reset') {
    // This demo inbox is confined to the original browser's private sandbox.
    if (!account || account.space !== (current.home || current.space))
      fail(
        'استخدم جهاز إنشاء الحساب لفتح صندوق الاستعادة التجريبي.',
        'Use the browser that created the account to open the demo recovery inbox.',
      );
    if (action === 'forgot') {
      const code = String(randomInt(100000, 1000000));
      await db
        .update(accounts)
        .set({ reset: digest(code), resetUntil: new Date(Date.now() + 600000) })
        .where(eq(accounts.id, account.id));
      return { code };
    }
    if (
      !account.reset ||
      account.reset !== digest(String(input.code || '')) ||
      !account.resetUntil ||
      account.resetUntil.getTime() < Date.now()
    )
      fail('رمز الاستعادة غير صالح أو منتهي', 'Invalid or expired recovery code');
    const nextHash = await hash(password.parse(input.password));
    await db.transaction(async (tx) => {
      const [used] = await tx
        .update(accounts)
        .set({ password: nextHash, reset: null, resetUntil: null })
        .where(and(eq(accounts.id, account.id), eq(accounts.reset, account.reset!)))
        .returning({ id: accounts.id });
      if (!used) fail('تم استخدام الرمز مسبقًا', 'Code already used');
      await tx.delete(sessions).where(eq(sessions.uid, account.id));
    });
    return {};
  }
  let pwd = '';
  if (action === 'register') {
    if (account)
      fail('هذا الحساب مسجّل بالفعل، سجّل الدخول بدلًا من ذلك', 'This account exists. Please sign in.');
    pwd = await hash(password.parse(input.password));
  }
  if (action === 'login') {
    if (!account) return wrong();
    const stored = account.password;
    const submitted = await hash(password.parse(input.password), stored.split(':')[0]);
    if (!timingSafeEqual(Buffer.from(stored), Buffer.from(submitted))) return wrong();
  }
  const requestedRole = action === 'demo' ? z.enum(['teacher', 'assistant', 'student', 'parent']).parse(input.role) : 'student';
  const raw = randomBytes(32).toString('hex');
  const result = await db.transaction(async (tx) => {
    const { id: space, data: lib } = await openSpace(tx, account?.space || current.space || current.home);
    let uid = account?.id || (requestedRole === 'student' ? 'demo' : String(requestedRole));
    const promotedAccount = lib.assistants.find((a) => a.accountId === account?.id && a.active);
    const role: Role = promotedAccount && action === 'login' ? 'assistant' : requestedRole;
    if (role === 'assistant' && promotedAccount) uid = account!.id;
    if (action === 'register') {
      const info = profileSchema.parse(input);
      const [newUser] = await tx
        .insert(accounts)
        .values({ space, login, password: pwd })
        .onConflictDoNothing()
        .returning({ id: accounts.id });
      if (!newUser) fail('الحساب موجود بالفعل', 'Account already exists');
      uid = newUser.id;
      lib.students.push({ ...blankStudent(uid, info.name, login, info.grade, info.province, info.parent, info.studentNo), en: undefined });
    }
    if (action === 'google') {
      uid = 'google';
      if (!lib.students.some((s) => s.id === uid))
        lib.students.push({
          ...blankStudent(uid, 'نور أحمد', 'student@example.org', 2, 'القاهرة', '01000000003'),
          en: 'Nour Ahmed',
        });
    }
    const student = lib.students.find((s) => s.id === uid);
    // Keep the shared demo student accessible when using 1-click demo preview.
    if (action === 'demo' && (role === 'student' || role === 'parent')) {
      const demoStudent = lib.students.find((s) => s.id === 'demo');
      if (demoStudent && !demoStudent.active && input.takeover === true) demoStudent.active = true;
    }
    if (role === 'student' && !student?.active)
      fail('الحساب موقوف. تواصل مع المدرس.', 'This account is suspended. Contact your teacher.', 403);
    const [other] = await tx
      .select()
      .from(sessions)
      .where(and(eq(sessions.uid, uid), eq(sessions.space, space), gt(sessions.expires, new Date())))
      .limit(1);
    if (lib.site.singleDevice && other && other.digest !== previous && input.takeover !== true)
      return { conflict: true, space };
    if (lib.site.singleDevice)
      await tx.delete(sessions).where(and(eq(sessions.uid, uid), eq(sessions.space, space)));
    if (current.token) await tx.delete(sessions).where(eq(sessions.digest, previous));
    await tx
      .insert(sessions)
      .values({
        digest: digest(raw),
        role,
        uid,
        space,
        expires: new Date(Date.now() + settings.maxAge * 1000),
      });
    if (student && role === 'student' && !student.days.includes(dateKey())) student.days.push(dateKey());
    await save(tx, lib, space);
    return { space, data: visible(lib, role, role === 'parent' ? 'demo' : uid) };
  });
  if (result.conflict) return { conflict: true };
  return { data: result.data, session: raw, space: result.space };
}
