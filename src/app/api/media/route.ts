import { createHmac } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { eq, and } from 'drizzle-orm';
import { db } from '@/db';
import { files } from '@/db/schema';
import { identity, snapshotFor } from '@/lib/read';
import { hasAccess, lessons, pickCourse } from '@/lib/model';
import { catalog } from '@/lib/catalog';

export const dynamic = 'force-dynamic';
const deny = (status = 403) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });
function signature(value: string) {
  const key = process.env.MEDIA_SIGNING_KEY || process.env.DATABASE_URL;
  if (!key) throw new Error('Media signing not configured');
  return createHmac('sha256', key)
    .update('lms-media-v1:' + value)
    .digest('base64url');
}
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const kind = params.get('kind') === 'pdf' ? 'pdf' : 'video',
    quality = params.get('quality') === '480' ? '480' : '720';
  const data = await snapshotFor(req);
  const c = pickCourse(data, params.get('c') || '');
  if (!c) return deny(404);
  const l = lessons(c).find((x) => x.id === params.get('l'));
  if (!l) return deny(404);
  const user = data.role === 'student' ? data.students.find((s) => s.id === data.uid) : undefined;
  if (!hasAccess(c, l, data.role, user)) return deny();
  const { token, space } = await identity(req);
  const end = params.has('sig')
    ? Number(params.get('until'))
    : Date.now() + (kind === 'pdf' ? 300000 : 7200000);
  const hash = signature([token, c.id, l.id, kind, quality, end].join(':'));
  if (!params.has('sig')) {
    params.set('until', String(end));
    params.set('sig', hash);
    return new Response(null, {
      status: 307,
      headers: { Location: '/api/media?' + params.toString(), 'Cache-Control': 'private, no-store' },
    });
  }
  if (!Number.isFinite(end) || Date.now() > end || hash !== params.get('sig')) return deny();
  const fileKey = kind === 'video' ? l.video : l.pdf;
  let bytes: Buffer;
  let type = kind === 'video' ? 'video/mp4' : 'application/pdf';
  if (fileKey) {
    if (!space) return deny();
    const [file] = await db
      .select()
      .from(files)
      .where(
        and(eq(files.id, fileKey), eq(files.space, space), eq(files.kind, kind === 'pdf' ? 'sheet' : 'lesson')),
      );
    if (!file) return deny(404);
    bytes = file.payload;
    type = file.mime;
  } else {
    const demo = catalog.some((x) => lessons(x).some((d) => d.id === l.id));
    if (kind === 'pdf' && !demo) return deny(404);
    const path = kind === 'video' ? `${c.image}-${quality}.mp4` : `sheets/${l.id}.pdf`;
    try {
      bytes = await readFile(join(process.cwd(), 'media', path));
    } catch {
      return deny(404);
    }
  }
  const headers = new Headers({
    'Content-Type': type,
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store, private',
    'Cross-Origin-Resource-Policy': 'same-origin',
  });
  if (kind === 'pdf') headers.set('Content-Disposition', `attachment; filename="lesson-${l.id}.pdf"`);
  const range = req.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/);
  if (range) {
    const start = Number(range[1]),
      last = range[2] ? Math.min(bytes.length - 1, Number(range[2])) : bytes.length - 1;
    if (start >= bytes.length || last < start) return deny(416);
    headers.set('Content-Range', `bytes ${start}-${last}/${bytes.length}`);
    headers.set('Content-Length', String(last - start + 1));
    return new Response(new Uint8Array(bytes.subarray(start, last + 1)), { status: 206, headers });
  }
  headers.set('Content-Length', String(bytes.length));
  return new Response(new Uint8Array(bytes), { headers });
}
