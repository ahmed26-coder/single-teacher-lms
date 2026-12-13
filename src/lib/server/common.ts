import 'server-only';
import { randomBytes, randomUUID, scrypt as scryptCallback } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { promisify } from 'node:util';
import { z } from 'zod';
import { db } from '@/db';
import { awards, spaces } from '@/db/schema';
import {
  text,
  type Library,
  type Role,
  type Copy,
  type ActionResult,
  type Student,
  type Course,
} from '../model';
import { seed } from '../seed';
import { normalizeLibrary } from '../specialties';


const scryptSync = promisify(scryptCallback);
export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type Input = Record<string, unknown>;
export type Context = { lib: Library; space: string; role: Role; uid: string; me?: Student; tx: Tx };
export class Fault extends Error {
  constructor(
    public messageCopy: Copy,
    public status = 400,
  ) {
    super(messageCopy.en);
  }
}
export function fail(a = 'تحقق من البيانات المطلوبة', b = 'Check the required fields', status = 400): never {
  throw new Fault(text(a, b), status);
}
export function denied(): never {
  return fail('ليس لديك صلاحية لهذه العملية', 'You do not have permission for this action', 403);
}
export const str = (value: unknown, max = 1800, min = 1) => z.string().trim().min(min).max(max).parse(value);
export const integer = (value: unknown, min = 0, max = 1000000) =>
  z.coerce.number().int().min(min).max(max).parse(value);
export const token = (value: unknown) =>
  z
    .string()
    .regex(/^[\w-]{1,80}$/)
    .parse(value);
export const codeName = (value: unknown) =>
  z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9_-]{3,45}$/)
    .parse(value);
export const gradeSchema = z.coerce
  .number()
  .int()
  .min(1)
  .max(3)
  .transform((n) => n as 1 | 2 | 3);
export const mobile = z
  .string()
  .trim()
  .regex(/^\+?[0-9]{8,15}$/);
export const profileSchema = z.object({
  name: z.string().trim().min(2).max(65),
  grade: gradeSchema,
  province: z.string().trim().min(2).max(50),
  parent: mobile,
  studentNo: z
    .string()
    .trim()
    .max(24)
    .optional()
    .transform((v) => v || ''),
});
export const createAward = async (tx: Tx, lib: Library, space: string, user: Student, c: Course) => {
  if (lib.certificates.some((a) => a.course === c.id && a.student === user.id)) return;
  const id = randomUUID();
  await tx.insert(awards).values({ id, space });
  lib.certificates.push({
    id,
    student: user.id,
    name: user.name,
    studentNo: user.studentNo,
    course: c.id,
    title: c.title,
    date: new Date().toISOString(),
    message: lib.site.certificate,
  });
};
export async function openSpace(tx: Tx, requested: string) {
  const [existing] = requested
    ? await tx.select().from(spaces).where(eq(spaces.id, requested)).for('update')
    : [];
  if (existing) {
    existing.data = normalizeLibrary(existing.data);
    return existing;
  }
  const data = seed();
  const demoAccounts = [
    { email: 'sara.rahman@example.com', name: 'سارة عبد الرحمن', student: 'student0' },
    { email: 'mahmoud.salem@example.com', name: 'محمود سالم', student: 'student1' },
  ];
  for (const info of demoAccounts) {
    const student = data.students.find((s) => s.id === info.student);
    if (student) student.login = info.email;
  }
  const [row] = await tx.insert(spaces).values({ data }).returning();
  await createAward(tx, data, row.id, data.students[0], data.courses[5]);
  const { files } = await import('@/db/schema');
  const { readFile } = await import('node:fs/promises');
  const date = new Date().toISOString();
  const [assignment, receipt, demoWork] = await tx
    .insert(files)
    .values([
      {
        space: row.id,
        owner: 'student1',
        name: 'work.png',
        mime: 'image/png',
        kind: 'assignment',
        payload: await readFile(process.cwd() + '/media/demo-work.png'),
      },
      {
        space: row.id,
        owner: 'student2',
        name: 'receipt.png',
        mime: 'image/png',
        kind: 'receipt',
        payload: await readFile(process.cwd() + '/media/demo-receipt.png'),
      },
      {
        space: row.id,
        owner: 'demo',
        name: 'demo-homework.png',
        mime: 'image/png',
        kind: 'assignment',
        payload: await readFile(process.cwd() + '/media/demo-work.png'),
      },
    ])
    .returning({ id: files.id });
  data.submissions.push({ id: randomUUID(), student: 'student1', course: 'light', date, file: assignment.id });
  data.submissions.push(
    {
      id: randomUUID(),
      student: 'demo',
      course: 'waves',
      assignment: 'asg-waves-previous',
      date: new Date(Date.now() - 86400000 * 5).toISOString(),
      file: demoWork.id,
      mark: 17,
      feedback: 'أحسنت في تطبيق القوانين، راجع كتابة وحدات القياس في الناتج النهائي.',
    },
    {
      id: randomUUID(),
      student: 'demo',
      course: 'electricity',
      assignment: 'asg-elec-submitted',
      date: new Date(Date.now() - 86400000 * 3).toISOString(),
      file: demoWork.id,
    },
  );
  const salt = randomBytes(16).toString('hex');
  const demoPassword = `${salt}:${((await scryptSync('assistant-demo-2026', salt, 64)) as Buffer).toString('hex')}`;
  const staffAccounts = await ctxTx(tx, row.id, demoAccounts, demoPassword);
  for (const [index, accountId] of staffAccounts.entries()) {
    const staff = data.assistants[index];
    if (staff) staff.accountId = accountId;
  }
  data.orders.unshift({
    id: randomUUID(),
    student: 'student2',
    course: 'magnet',
    items: ['magnet'],
    price: 220,
    discount: 0,
    method: 'instapay',
    receipt: receipt.id,
    date,
    status: 'pending',
  });
  await tx.update(spaces).set({ data }).where(eq(spaces.id, row.id));
  return { ...row, data };
}
export const logActivity = (
  lib: Library,
  kind: Library['activity'][number]['kind'],
  ar: string,
  en: string,
) => {
  lib.activity = [
    { id: randomUUID(), kind, text: text(ar, en), date: new Date().toISOString() },
    ...(lib.activity || []),
  ].slice(0, 40);
};
export const save = async (tx: Tx, lib: Library, space: string) => {
  await tx.update(spaces).set({ data: lib }).where(eq(spaces.id, space));
};
export type Mutation = Promise<ActionResult>;

async function ctxTx(tx: Tx, space: string, accountsInfo: { email: string; name: string }[], password: string) {
  const { accounts } = await import('@/db/schema');
  const result: string[] = [];
  for (const info of accountsInfo) {
    const [account] = await tx.insert(accounts).values({ space, login: info.email, password }).onConflictDoNothing().returning({ id: accounts.id });
    if (account) result.push(account.id);
  }
  return result;
}
