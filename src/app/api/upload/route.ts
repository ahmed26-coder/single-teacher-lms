import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { files } from '@/db/schema';
import { identity, isCrossSite, isUUID, snapshotFor } from '@/lib/read';

const reject = (status = 403) => Response.json({ error: 'File not available' }, { status });
const signatures: Record<string, (bytes: Buffer) => boolean> = {
  'image/jpeg': (b) => b[0] === 0xff && b[1] === 0xd8,
  'image/png': (b) => b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a',
  'image/webp': (b) => b.subarray(0, 4).toString() === 'RIFF' && b.subarray(8, 12).toString() === 'WEBP',
  'application/pdf': (b) => b.subarray(0, 5).toString() === '%PDF-',
  'video/mp4': (b) => b.subarray(4, 8).toString() === 'ftyp',
  'video/webm': (b) => b.subarray(0, 4).toString('hex') === '1a45dfa3',
};
export async function POST(req: Request) {
  const user = await identity(req);
  if (!['student', 'teacher'].includes(user.role) || isCrossSite(req)) return reject();
  if (Number(req.headers.get('content-length')) > 33000000) return reject(413);
  const form = await req.formData().catch(() => null);
  const file = form?.get('file'),
    kind = String(form?.get('kind'));
  if (!(file instanceof File) || file.size < 4 || file.size > (kind === 'lesson' ? 30 : 6) * 1024 * 1024)
    return reject(413);
  const ok =
    user.role === 'teacher'
      ? (kind === 'lesson' && file.type.startsWith('video/')) ||
        (kind === 'sheet' && file.type === 'application/pdf') ||
        (kind === 'portrait' && file.type.startsWith('image/'))
      : ['receipt', 'assignment'].includes(kind) && !file.type.startsWith('video/');
  if (!ok || !Object.hasOwn(signatures, file.type)) return reject(415);
  const payload = Buffer.from(await file.arrayBuffer());
  if (!signatures[file.type](payload)) return reject(415);
  const [out] = await db
    .insert(files)
    .values({
      space: user.space,
      owner: user.uid,
      name: file.name.slice(0, 160),
      mime: file.type,
      kind,
      payload,
    })
    .returning({ id: files.id });
  return Response.json(out);
}
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get('id') || '';
  if (!isUUID(key)) return reject();
  const user = await identity(req);
  // Teacher portraits are intentionally public within their space so visitors see them on the homepage.
  const [file] = await db.select().from(files).where(eq(files.id, key));
  if (!file) return reject(404);
  if (file.kind === 'portrait') {
    if (user.space && file.space !== user.space) return reject(404);
    return new Response(new Uint8Array(file.payload), {
      headers: {
        'Content-Type': file.mime,
        'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`,
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "default-src 'none'; sandbox",
      },
    });
  }
  if (!user.space || !user.uid || file.space !== user.space) return reject();
  if (!['receipt', 'assignment'].includes(file.kind)) return reject(404);
  const allowed =
    user.role === 'teacher' ||
    (user.role === 'student' && file.owner === user.uid) ||
    (user.role === 'assistant' && file.kind === 'assignment' && (await snapshotFor(req)).site.permissions.grading);
  if (!allowed) return reject();
  return new Response(new Uint8Array(file.payload), {
    headers: {
      'Content-Type': file.mime,
      'Content-Disposition': `inline; filename*=UTF-8''${encodeURIComponent(file.name)}`,
      'Cache-Control': 'private, no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; sandbox",
    },
  });
}
