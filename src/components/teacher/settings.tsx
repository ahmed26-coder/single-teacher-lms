'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import {
  Bell,
  Check,
  Eye,
  FilePenLine,
  LayoutDashboard,
  Megaphone,
  MonitorX,
  Newspaper,
  Palette,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { Editor, RichText } from '../editor';
import { Confirm, Field, Remove, Tabs, useSave } from './tools';
import { gatewayNames, type Copy, type Site } from '@/lib/model';

function useSite() {
  const { data } = useApp();
  const [config, setConfig] = useState<Site>(data.site);
  const { save, busy } = useSave();
  const patch = (obj: Partial<Site>) => setConfig((old) => ({ ...old, ...obj }));
  return { config, patch, busy, commit: () => save('settings', { site: config }) };
}
function ResetAllSessions() {
  const { t } = useApp();
  const { save, busy } = useSave();
  return (
    <Confirm
      label={t('إنهاء كل الجلسات', 'End all sessions')}
      danger
      disabled={busy}
      onConfirm={() => save('resetDevice', { all: true }, t('تم إنهاء جميع جلسات الطلاب', 'All student sessions ended'))}
    >
      {t(
        'سيتم تسجيل خروج جميع الطلاب من أجهزتهم الحالية فورًا (لن تتأثر جلستك كمدرس).',
        'Every student will be signed out of their current device immediately (your session stays active).',
      )}
    </Confirm>
  );
}
function SaveButton({ busy }: { busy: boolean }) {
  const { t } = useApp();
  return (
    <Button disabled={busy} className="self-start">
      <Save />
      {t('حفظ التغييرات', 'Save changes')}
    </Button>
  );
}
function Bilingual({
  value,
  set,
  label,
  limit = 400,
}: {
  value: Copy;
  set: (s: Copy) => void;
  label: string;
  limit?: number;
}) {
  return (
    <div>
      <label className="field mb-2">
        {label} · العربية
        <textarea
          dir="rtl"
          className="control"
          rows={limit > 800 ? 5 : 2}
          required
          value={value.ar}
          maxLength={limit}
          onChange={(e) => set({ ...value, ar: e.target.value })}
        />
      </label>
      <label className="field">
        {label} · English
        <textarea
          dir="ltr"
          className="control"
          rows={limit > 800 ? 5 : 2}
          required
          maxLength={limit}
          value={value.en}
          onChange={(e) => set({ ...value, en: e.target.value })}
        />
      </label>
    </div>
  );
}
export function Access() {
  const { t, data, date } = useApp();
  const { config, patch, commit, busy } = useSite();
  const { save, busy: savingAst } = useSave();
  const [open, setOpen] = useState(false);
  return (
    <div className="stack gap-5">
      <form
        className="card padded stack"
        onSubmit={(e) => {
          e.preventDefault();
          void commit();
        }}
      >
        <div className="between flex-wrap gap-3">
          <div className="row gap-3">
            <span className="ico">
              <UserCheck />
            </span>
            <div>
              <h2 className="t4">{t('صلاحيات حساب المساعد التجريبي', 'Demo assistant permissions')}</h2>
              <p className="sub">{t('تُطبّق عند الدخول بدور «مساعد» من صفحة الدخول.', 'Applied to the demo Assistant login.')}</p>
            </div>
          </div>
          <Button type="button" size="sm" variant="soft" onClick={() => setOpen(true)}>
            <Plus size={16} />
            {t('إضافة مساعد للفريق', 'Add assistant')}
          </Button>
        </div>
        <div className="border-y py-3">
          <label className="check">
            <input
              type="checkbox"
              checked={config.permissions.grading}
              onChange={(e) => patch({ permissions: { ...config.permissions, grading: e.target.checked } })}
            />
            {t('عرض الواجبات والتصحيح وإرسال الملاحظات', 'View homework, assign grades and send feedback')}
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={config.permissions.moderation}
              onChange={(e) => patch({ permissions: { ...config.permissions, moderation: e.target.checked } })}
            />
            {t('الرد على الأسئلة والإشراف على التقييمات', 'Answer questions and moderate reviews')}
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={config.permissions.support}
              onChange={(e) => patch({ permissions: { ...config.permissions, support: e.target.checked } })}
            />
            {t('الرد على تذاكر الدعم الفني وإغلاقها', 'Reply to and resolve student support tickets')}
          </label>
        </div>
        <p className="row sub">
          <ShieldCheck size={18} className="text-success" />
          {t(
            'لا يمكن لأي مساعد الاطلاع على المبيعات أو بيانات الدفع أو الأكواد أو الإعدادات.',
            'Assistants can never access sales, payments, codes or platform settings.',
          )}
        </p>
        <SaveButton busy={busy} />
      </form>

      {data.assistants.length > 0 && (
        <section className="stack gap-3">
          <h2 className="t3">{t('فريق المساعدين', 'Assistant team')}</h2>
          {data.assistants.map((a) => (
            <article key={a.id} className="card padded stack gap-3">
              <div className="between flex-wrap gap-2">
                <div>
                  <b className="text-base">{a.name}</b>
                  <p className="sub">
                    <bdi dir="ltr">{a.contact}</bdi> · {date(a.created)}
                  </p>
                </div>
                <div className="row gap-2">
                  <span className={a.active ? 'badge green' : 'badge red'}>
                    {a.active ? t('نشط', 'Active') : t('موقوف', 'Paused')}
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={savingAst}
                    onClick={() => void save('assistant', { op: 'update', id: a.id, active: !a.active, permissions: a.permissions })}
                  >
                    {a.active ? t('إيقاف', 'Pause') : t('تفعيل', 'Activate')}
                  </Button>
                  <Remove id={a.id} type="assistants" />
                </div>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                {(
                  [
                    ['grading', t('تصحيح الواجبات', 'Grading')],
                    ['moderation', t('الأسئلة والتقييمات', 'Moderation')],
                    ['support', t('تذاكر الدعم', 'Support')],
                    ['students', t('متابعة الطلاب', 'Students')],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="check">
                    <input
                      type="checkbox"
                      checked={a.permissions[key]}
                      onChange={(e) =>
                        void save('assistant', {
                          op: 'update',
                          id: a.id,
                          permissions: { ...a.permissions, [key]: e.target.checked },
                        })
                      }
                    />
                    {label}
                  </label>
                ))}
              </div>
            </article>
          ))}
        </section>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('إضافة مساعد جديد', 'Add assistant')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (
              await save(
                'assistant',
                {
                  op: 'add',
                  name: f.get('name'),
                  contact: f.get('contact'),
                  permissions: {
                    grading: f.get('grading') === 'on',
                    moderation: f.get('moderation') === 'on',
                    support: f.get('support') === 'on',
                    students: f.get('students') === 'on',
                  },
                },
                t('تمت إضافة المساعد', 'Assistant added'),
              )
            )
              setOpen(false);
          }}
        >
          <Field label={t('الاسم', 'Name')} name="name" max={70} />
          <Field label={t('الموبايل أو البريد', 'Phone or email')} name="contact" max={100} />
          <div className="stack gap-1">
            <b className="text-sm">{t('الصلاحيات', 'Permissions')}</b>
            <label className="check"><input type="checkbox" name="grading" defaultChecked />{t('تصحيح الواجبات', 'Grading')}</label>
            <label className="check"><input type="checkbox" name="moderation" defaultChecked />{t('الرد على الأسئلة والتقييمات', 'Moderation')}</label>
            <label className="check"><input type="checkbox" name="support" defaultChecked />{t('تذاكر الدعم الفني', 'Support tickets')}</label>
            <label className="check"><input type="checkbox" name="students" />{t('متابعة الطلاب', 'View students')}</label>
          </div>
          <Button disabled={savingAst}>{t('حفظ المساعد', 'Save assistant')}</Button>
        </form>
      </Modal>
    </div>
  );
}
const WHERE_HINTS = [
  {
    icon: Megaphone,
    ar: 'يظهر فورًا في: جرس الإشعارات داخل الموقع، صفحة «الإشعارات» في لوحة الطالب، وقسم «آخر الأخبار والإعلانات» في الرئيسية وصفحة المدوّنة. مفيد لمواعيد الحصص وتنبيهات الامتحانات.',
    en: 'Appears instantly in: the navbar bell, the Student → Notifications page, and the “Latest news & articles” block on the homepage and blog. Best for class times and exam reminders.',
  },
  {
    icon: LayoutDashboard,
    ar: 'يظهر في: أول شاشة في الصفحة الرئيسية (Hero) وصفحة «عن المدرس».',
    en: 'Appears in: the homepage hero and the About page.',
  },
  {
    icon: Newspaper,
    ar: 'يظهر في: صفحة المدوّنة العامة /blog، وقسم «من المدوّنة» في الرئيسية، وآخر المقالات في صفحة «عن المدرس».',
    en: 'Appears in: the public blog at /blog, the homepage “From the blog” block, and the latest articles on the About page.',
  },
  {
    icon: FilePenLine,
    ar: 'يُستخدم تلقائيًا في: إشعار الطلاب عند نشر كورس جديد، ونص أسفل كل شهادة إتمام جديدة.',
    en: 'Used automatically in: the new-course notification sent to students, and the footer text of every new certificate.',
  },
];

export function SiteContent() {
  const { t, v, data } = useApp();
  const [tab, setTab] = useState(0);
  const { config, patch, busy, commit } = useSite();
  const hint = WHERE_HINTS[tab];
  const items = data.posts.filter((p) => (tab === 0 ? p.kind === 'announcement' : p.kind === 'article'));
  return (
    <>
      <Tabs
        selected={tab}
        onSelect={setTab}
        items={[
          t('الإعلانات', 'Announcements'),
          t('الرئيسية', 'Homepage'),
          t('المدوّنة', 'Blog'),
          t('قوالب الإشعارات والشهادات', 'Notification & certificate templates'),
        ]}
      />
      <div className="where-hint">
        <span className="where-ico">
          <hint.icon size={19} />
        </span>
        <div className="min-w-0">
          <b className="text-sm block">{t('أين يظهر هذا القسم؟', 'Where does this appear?')}</b>
          <p className="sub">{v({ ar: hint.ar, en: hint.en })}</p>
        </div>
        <div className="row flex-wrap gap-1.5 shrink-0">
          {tab !== 3 && (
            <Button type="button" size="sm" variant="soft" asChild>
              <Link href={tab === 2 ? '/blog' : '/'} target="_blank">
                <Eye size={15} />
                {tab === 2 ? t('معاينة المدوّنة', 'Preview blog') : t('معاينة الرئيسية', 'Preview homepage')}
              </Link>
            </Button>
          )}
          {tab === 0 && (
            <Button type="button" size="sm" variant="outline" asChild>
              <Link href="/student/notifications" target="_blank">
                <Bell size={15} />
                {t('معاينة إشعارات الطالب', 'Student notifications')}
              </Link>
            </Button>
          )}
        </div>
      </div>
      {tab === 0 || tab === 2 ? (
        <Publish key={tab} blog={tab === 2} />
      ) : (
        <form
          className="card padded stack gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            void commit();
          }}
        >
          {tab === 1 ? (
            <>
              <div className="between flex-wrap gap-3 p-4 rounded-2xl bg-wash border border-border">
                <span className="text-sm font-bold">
                  {t(
                    'لتغيير التخصص وصورة المدرس والأرقام في الـ Hero Section مع معاينة حية:',
                    'To change specialty, teacher portrait and Hero stats with live preview:',
                  )}
                </span>
                <Button type="button" size="sm" variant="soft" asChild>
                  <Link href="/teacher/hero">
                    <Sparkles size={16} />
                    {t('استوديو الـ Hero', 'Hero Studio')}
                  </Link>
                </Button>
              </div>
              <Bilingual
                value={config.hero}
                set={(hero) => patch({ hero })}
                limit={255}
                label={t('رسالة الصفحة الرئيسية', 'Homepage message')}
              />
              <Bilingual
                value={config.about}
                set={(about) => patch({ about })}
                limit={1600}
                label={t('نبذة عن المدرس', 'Biography')}
              />
            </>
          ) : (
            <>
              <Bilingual
                value={config.notification}
                set={(notification) => patch({ notification })}
                label={t('إشعار نشر كورس جديد', 'New course notification')}
              />
              <Bilingual
                value={config.certificate}
                set={(certificate) => patch({ certificate })}
                label={t('نص شهادة الإتمام الجديدة', 'New certificate message')}
              />
            </>
          )}
          <SaveButton busy={busy} />
        </form>
      )}
      {items.length > 0 && tab !== 1 && tab !== 3 && (
        <p className="sub">
          {t(
            `عدد العناصر المنشورة في هذا القسم: ${items.length} — يمكنك إخفاء أي عنصر أو حذفه من القائمة أعلاه.`,
            `${items.length} published items in this section — hide or delete any item from the list above.`,
          )}
        </p>
      )}
    </>
  );
}
function Publish({ blog }: { blog: boolean }) {
  const { t, v, data, date } = useApp();
  const [content, setContent] = useState('');
  const { busy, save } = useSave();
  const kind = blog ? 'article' : 'announcement';
  const list = data.posts.filter((p) => p.kind === kind);
  return (
    <>
      <form
        className="card padded stack"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const title = new FormData(f).get('title');
          if (await save('broadcast', { kind, title, content }, t('تم النشر بنجاح', 'Published successfully'))) {
            setContent('');
            f.reset();
          }
        }}
      >
        <h2 className="t3 row">
          <FilePenLine className="text-primary" />
          {blog ? t('اكتب مقالًا جديدًا', 'Write a new article') : t('أرسل إعلانًا جديدًا', 'Send a new announcement')}
        </h2>
        <p className="sub">
          {blog
            ? t(
                'مقالات المدوّنة تظهر للجميع على /blog وفي قسم «من المدوّنة» بالرئيسية — مناسبة للنصائح والمراجعات.',
                'Blog articles are public on /blog and in the homepage “From the blog” block — great for tips and revision guides.',
              )
            : t(
                'الإعلانات تظهر للطلاب في جرس الإشعارات وصفحة الإشعارات، وتظهر للزوار في الرئيسية والمدوّنة.',
                'Announcements reach students via the bell and notifications page, and appear publicly on the homepage and blog.',
              )}
        </p>
        <Field label={t('العنوان', 'Title')} name="title" max={120} />
        <Editor value={content} set={setContent} />
        <Button disabled={busy || !content.trim()} className="self-start">
          <Send />
          {blog ? t('نشر المقال', 'Publish article') : t('إرسال الإعلان', 'Send announcement')}
        </Button>
      </form>
      {list.length ? (
        <div className="stack gap-3">
          <h3 className="t4">
            {t('العناصر المنشورة', 'Published items')} ({list.length})
          </h3>
          {list.map((p) => (
            <article className={'card padded stack ' + (p.hidden ? 'opacity-70' : '')} key={p.id}>
              <div className="between flex-wrap gap-2">
                <div className="row flex-wrap gap-2">
                  <h3 className="text-base font-bold">{p.title ? v(p.title) : t('بدون عنوان', 'Untitled')}</h3>
                  {p.hidden && <span className="badge red text-xs">{t('مخفي من الموقع', 'Hidden')}</span>}
                  {!p.hidden && <span className="badge green text-xs">{t('منشور', 'Live')}</span>}
                </div>
                <div className="row flex-wrap gap-1.5">
                  <Button size="sm" variant="outline" asChild>
                    <Link href={blog ? `/blog#post-${p.id}` : '/'} target="_blank">
                      <Eye size={15} />
                      {t('معاينة', 'Preview')}
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="soft"
                    disabled={busy}
                    onClick={() =>
                      void save(
                        'moderate',
                        { id: p.id },
                        p.hidden ? t('تم إظهار العنصر', 'Item shown') : t('تم إخفاء العنصر', 'Item hidden'),
                      )
                    }
                  >
                    {p.hidden ? t('إظهار', 'Show') : t('إخفاء', 'Hide')}
                  </Button>
                  <Remove type="posts" id={p.id} />
                </div>
              </div>
              <div className="text-body text-sm max-h-40 overflow-hidden">
                <RichText value={v(p.content)} />
              </div>
              <span className="sub">{date(p.date, true)}</span>
            </article>
          ))}
        </div>
      ) : (
        <p className="sub">
          {blog
            ? t('لم تنشر أي مقال بعد — سيظهر أول مقال هنا وفي /blog فورًا.', 'No articles yet — your first one appears here and on /blog.')
            : t('لم ترسل أي إعلان بعد.', 'No announcements sent yet.')}
        </p>
      )}
    </>
  );
}
export function Settings() {
  const { t, v } = useApp();
  const [tab, setTab] = useState(0);
  const { config, patch, busy, commit } = useSite();
  const load = async (file?: File) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 4e6) {
      toast.error(t('اختر صورة حتى ٤ ميجابايت', 'Choose an image up to 4 MB'));
      return;
    }
    try {
      const img = await createImageBitmap(file);
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 180;
      const ratio = 180 / Math.max(img.width, img.height);
      const w = img.width * ratio,
        h = img.height * ratio;
      canvas.getContext('2d')!.drawImage(img, (180 - w) / 2, (180 - h) / 2, w, h);
      patch({ logo: canvas.toDataURL('image/webp', 0.9) });
      img.close();
    } catch {
      toast.error(t('تعذّرت قراءة الصورة', 'Cannot read image'));
    }
  };
  return (
    <>
      <Tabs
        items={[
          t('الهوية واللغة', 'Branding'),
          t('بوابات الدفع', 'Payment methods'),
          t('بيانات الموقع', 'Site & SEO'),
          t('الأمان', 'Security'),
        ]}
        selected={tab}
        onSelect={setTab}
      />
      <form
        className="card padded stack gap-5"
        onSubmit={(e) => {
          e.preventDefault();
          void commit();
        }}
      >
        {tab === 0 && (
          <>
            <h2 className="t3 row">
              <Palette className="text-primary" />
              {t('هوية المنصة', 'Platform branding')}
            </h2>
            <div className="between flex-wrap gap-3 p-4 rounded-2xl bg-wash border border-border">
              <div className="row gap-3">
                <span className="ico">
                  <Sparkles size={20} />
                </span>
                <div>
                  <b className="text-sm">{t('تخصيص التخصص والـ Hero Section', 'Specialty & Hero Studio')}</b>
                  <p className="sub">
                    {t(
                      'غيّر التخصص، صورة المدرس، سنوات الخبرة، وعدد الطلاب مع معاينة حية.',
                      'Switch specialty, portrait, years of experience and student count with live preview.',
                    )}
                  </p>
                </div>
              </div>
              <Button type="button" size="sm" asChild>
                <Link href="/teacher/hero">{t('فتح استوديو الـ Hero', 'Open Hero Studio')}</Link>
              </Button>
            </div>
            <div className="row gap-4 flex-wrap">
              <Image
                unoptimized
                loading="eager"
                src={config.logo || '/mark.svg'}
                alt=""
                width={65}
                height={65}
              />
              <label className="btn btn-outline btn-sm">
                {t('رفع الشعار', 'Upload logo')}
                <input
                  type="file"
                  hidden
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => load(e.target.files?.[0])}
                />
              </label>
              {config.logo && (
                <Button variant="ghost" type="button" onClick={() => patch({ logo: '' })}>
                  {t('استعادة الأصلي', 'Restore default')}
                </Button>
              )}
            </div>
            <div className="two-cols">
              <label className="field">
                {t('اسم المدرس بالعربية', 'Arabic display name')}
                <input
                  className="control"
                  required
                  maxLength={32}
                  dir="rtl"
                  value={config.name.ar}
                  onChange={(e) => patch({ name: { ...config.name, ar: e.target.value } })}
                />
              </label>
              <label className="field">
                {t('الاسم بالإنجليزية', 'English name')}
                <input
                  dir="ltr"
                  className="control"
                  maxLength={38}
                  required
                  value={config.name.en}
                  onChange={(e) => patch({ name: { ...config.name, en: e.target.value } })}
                />
              </label>
            </div>
            <div className="stack gap-2">
              <b className="text-sm">{t('لون التمييز في الوضع الفاتح', 'Light theme accent')}</b>
              <div className="row flex-wrap">
                {['#6342ea', '#1954cf', '#6230b8', '#047665', '#a93258', '#9c4c12'].map((color) => (
                  <button
                    type="button"
                    key={color}
                    aria-label={color}
                    aria-pressed={config.color === color}
                    className="size-11 rounded-xl text-white grid place-items-center"
                    style={{ backgroundColor: color }}
                    onClick={() => patch({ color })}
                  >
                    {config.color === color && <Check size={22} />}
                  </button>
                ))}
              </div>
            </div>
            <label className="check">
              <input
                type="checkbox"
                checked={config.english}
                onChange={(e) => patch({ english: e.target.checked })}
              />
              {t('إتاحة التبديل للإنجليزية', 'Enable English language switch')}
            </label>
          </>
        )}
        {tab === 1 && (
          <>
            <h2 className="t3">{t('وسائل الدفع المتاحة', 'Available payment methods')}</h2>
            <p className="sub">
              {t(
                'وسائل دفع تجريبية فقط. اترك وسيلة واحدة على الأقل مفعّلة.',
                'Simulated checkout only. Enable at least one method.',
              )}
            </p>
            <div>
              {Object.entries(gatewayNames)
                .filter(([key]) => !['free', 'wallet', 'manual'].includes(key))
                .map(([key, name]) => (
                  <label className="check" key={key}>
                    <input
                      type="checkbox"
                      checked={config.gateways.includes(key)}
                      onChange={(e) =>
                        patch({
                          gateways: e.target.checked
                            ? [...config.gateways, key]
                            : config.gateways.filter((k) => k !== key),
                        })
                      }
                    />
                    {v(name)}
                  </label>
                ))}
            </div>
            <div className="two-cols border-t pt-4">
              <label className="field">
                {t('رقم فودافون كاش للتحويل', 'Vodafone Cash number')}
                <input
                  className="control"
                  dir="ltr"
                  maxLength={24}
                  value={config.vodafoneNumber}
                  onChange={(e) => patch({ vodafoneNumber: e.target.value })}
                  placeholder="010XXXXXXXX"
                />
              </label>
              <label className="field">
                {t('عنوان إنستا باي (IPA)', 'InstaPay handle (IPA)')}
                <input
                  className="control"
                  dir="ltr"
                  maxLength={80}
                  value={config.instapayHandle}
                  onChange={(e) => patch({ instapayHandle: e.target.value })}
                  placeholder="name@instapay"
                />
              </label>
            </div>
          </>
        )}
        {tab === 2 && (
          <>
            <div className="two-cols">
              <label className="field">
                {t('البريد للتواصل', 'Contact email')}
                <input
                  required
                  type="email"
                  dir="ltr"
                  className="control"
                  value={config.email}
                  onChange={(e) => patch({ email: e.target.value })}
                />
              </label>
              <label className="field">
                {t('واتساب بمفتاح البلد بدون +', 'WhatsApp with country code, no +')}
                <input
                  type="tel"
                  required
                  dir="ltr"
                  className="control"
                  value={config.phone}
                  pattern="[0-9]{9,15}"
                  onChange={(e) => patch({ phone: e.target.value })}
                />
              </label>
            </div>
            <Bilingual
              label={t('وصف محركات البحث', 'SEO description')}
              value={config.description}
              set={(description) => patch({ description })}
              limit={350}
            />
          </>
        )}
        {tab === 3 && (
          <>
            <h2 className="t3 row">
              <ShieldCheck />
              {t('حماية الحساب والمحتوى', 'Account and content security')}
            </h2>
            <label className="check">
              <input
                type="checkbox"
                checked={config.singleDevice}
                onChange={(e) => patch({ singleDevice: e.target.checked })}
              />
              {t(
                'منع استخدام الحساب على أكثر من جهاز في وقت واحد',
                'Limit concurrent access to a single device',
              )}
            </label>
            <p className="sub">
              {t(
                'روابط الوصول المؤقتة وعلامة الطالب المتحركة مفعّلة تلقائيًا.',
                'Expiring media links and the student watermark are always enabled.',
              )}
            </p>
            <div className="between flex-wrap gap-3 p-4 rounded-xl bg-panel border">
              <div className="row gap-3">
                <MonitorX className="text-danger" size={22} />
                <div>
                  <b className="text-sm">{t('إنهاء جميع جلسات الطلاب', 'Sign out all students')}</b>
                  <p className="sub">{t('يُستخدم عند الحاجة لإعادة تسجيل دخول كل الطلاب فورًا.', 'Forces all student devices to sign in again.')}</p>
                </div>
              </div>
              <ResetAllSessions />
            </div>
          </>
        )}
        <SaveButton busy={busy} />
      </form>
    </>
  );
}
