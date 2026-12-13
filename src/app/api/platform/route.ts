import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/db';
import { cookieSettings, identity, isCrossSite, snapshotFor, visible } from '@/lib/read';
import { text, type ActionResult } from '@/lib/model';
import { authActions, authenticate } from '@/lib/server/auth';
import { REVIEW_MODE, STUDENT_ACTIONS, TEACHER_ACTIONS } from '@/lib/review';
import { learn } from '@/lib/server/learning';
import { manage } from '@/lib/server/manage';
import { fail, Fault, openSpace, save, type Context } from '@/lib/server/common';

const reply = (data: ActionResult, status = 200) =>
  NextResponse.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } });

export async function GET(request: Request) {
  return NextResponse.json(await snapshotFor(request), { headers: { 'Cache-Control': 'private, no-store' } });
}

export async function POST(request: Request) {
  try {
    if (
      !request.headers.get('content-type')?.startsWith('application/json') ||
      isCrossSite(request) ||
      Number(request.headers.get('content-length')) > 800000
    )
      fail();
    const { action, input } = z
      .object({ action: z.string().max(40), input: z.record(z.string(), z.unknown()) })
      .parse(await request.json());
    if (authActions.includes(action)) {
      const out = await authenticate(action, input, request);
      const res = reply(out);
      const settings = await cookieSettings(request);
      if (out.session !== undefined) {
        res.cookies.set('lms_session', out.session, out.session ? settings : { ...settings, maxAge: 0 });
      }
      if (out.space) {
        res.cookies.set('lms_space', out.space, { ...settings, maxAge: 31536000 });
      }
      return res;
    }
    const current = await identity(request);
    // Review mode: no login wall. Impersonate the right workspace for the action so the
    // owner can try every screen/feature without signing in.
    const id = { ...current };
    if (REVIEW_MODE) {
      // In review mode every workspace is open: switch to the role that owns this action
      // even if a different review role was opened a moment ago.
      if (STUDENT_ACTIONS.has(action) && !TEACHER_ACTIONS.has(action) && current.role !== 'student') {
        id.role = 'student' as typeof current.role;
        id.uid = 'demo';
      } else if (TEACHER_ACTIONS.has(action) && !['staff', 'settings', 'walletAdjust', 'discount', 'generate', 'decision', 'pack'].includes(action) && !STUDENT_ACTIONS.has(action) && current.role !== 'teacher') {
        id.role = 'teacher' as typeof current.role;
        id.uid = 'teacher';
      }
    }
    const publicAction = action === 'coupon' || (action === 'post' && input.kind === 'contact');
    if (!publicAction && id.role === 'visitor')
      fail('انتهت الجلسة. سجّل الدخول مجددًا.', 'Your session expired. Sign in again.', 401);
    const { space, result } = await db.transaction(async (tx) => {
      const { id: space, data: lib } = await openSpace(tx, id.space);
      const me = lib.students.find((s) => s.id === id.uid);
      const ctx: Context = { lib, tx, space, role: id.role, uid: id.uid, me };
      const studentAction = STUDENT_ACTIONS.has(action);
      const outcome =
        publicAction || (id.role === 'student' && studentAction) || (REVIEW_MODE && studentAction)
          ? await learn(ctx, action, input)
          : await manage(ctx, action, input);
      if (action !== 'coupon') await save(tx, lib, space);
      const result =
        action === 'position' || action === 'coupon'
          ? outcome
          : { ...outcome, data: visible(lib, id.role, id.uid) };
      return { space, result };
    });
    const res = reply(!id.space ? { ...result, space } : result);
    if (!id.space) {
      res.cookies.set('lms_space', space, { ...(await cookieSettings(request)), maxAge: 31536000 });
    }
    return res;
  } catch (e) {
    if (e instanceof Fault) return reply({ error: e.messageCopy }, e.status);
    if (e instanceof z.ZodError || e instanceof SyntaxError)
      return reply(
        {
          error: text(
            'راجع الحقول، طول النصوص وصيغة رقم الموبايل أو البريد الإلكتروني.',
            'Check the fields, text lengths, phone number or email format.',
          ),
        },
        400,
      );
    console.error('LMS operation failed', e instanceof Error ? e.name : 'Unknown');
    return reply({ error: text('تعذّر حفظ العملية. حاول مجددًا.', 'Could not save. Try again.') }, 500);
  }
}
