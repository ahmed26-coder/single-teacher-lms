'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState, type FormEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  BookOpenCheck,
  Eye,
  EyeOff,
  GraduationCap,
  LoaderCircle,
  MonitorSmartphone,
  Presentation,
  UserCheck,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { homeFor } from './shell';
import { Modal } from './ui/dialog';
import { Button } from './ui/button';
import { grades, type Role, type Student } from '@/lib/model';
import { getSpecialty, portraitUrl, resolveHeadline } from '@/lib/specialties';
import { safePath } from '@/lib/utils';

const provinces =
  'القاهرة|الجيزة|الإسكندرية|الشرقية|الدقهلية|القليوبية|البحيرة|المنوفية|الغربية|كفر الشيخ|الفيوم|بني سويف|المنيا|أسيوط|سوهاج|قنا|الأقصر|أسوان|أسماعيلية|السويس|بورسعيد|دمياط|مطروح|شمال سيناء|جنوب سيناء|الوادي الجديد|البحر الأحمر'.split(
    '|',
  );
const cities =
  'Cairo|Giza|Alexandria|Sharqia|Dakahlia|Qalyubia|Beheira|Monufia|Gharbia|Kafr El Sheikh|Fayoum|Beni Suef|Minya|Assiut|Sohag|Qena|Luxor|Aswan|Ismailia|Suez|Port Said|Damietta|Matrouh|North Sinai|South Sinai|New Valley|Red Sea'.split(
    '|',
  );
export function ProfileFields({ me }: { me?: Student }) {
  const { t, grade } = useApp();
  return (
    <>
      <label className="field">
        {t('اسم الطالب بالكامل', 'Full student name')}
        <input
          name="name"
          required
          minLength={2}
          maxLength={65}
          autoComplete="name"
          className="control"
          placeholder={t('الاسم كما سيظهر في الشهادة', 'Name for your certificate')}
          defaultValue={me?.name}
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="field">
          {t('الصف الدراسي', 'School year')}
          <select name="grade" required defaultValue={me?.grade || ''} className="control">
            <option value="" disabled>
              {t('اختر الصف', 'Select year')}
            </option>
            {grades.map((n) => (
              <option value={n} key={n}>
                {grade(n)}
              </option>
            ))}
          </select>
        </label>
        <label className="field">
          {t('المحافظة', 'Governorate')}
          <select required name="province" defaultValue={me?.province || ''} className="control">
            <option value="" disabled>
              {t('اختر المحافظة', 'Select area')}
            </option>
            {provinces.map((p, i) => (
              <option value={p} key={p}>
                {t(p, cities[i])}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="field">
        {t('رقم الطالب / كود الطالب', 'Student number / ID')}
        <input
          name="studentNo"
          className="control"
          dir="ltr"
          required
          minLength={3}
          maxLength={24}
          pattern="[A-Za-z0-9\-\/]+"
          placeholder="AY-2026-0001"
          defaultValue={me?.studentNo}
        />
        <small className="text-muted">
          {t('الرقم المطبوع على بطاقة الطالب أو كود السنتر.', 'The number printed on your student card.')}
        </small>
      </label>
      <label className="field">
        {t('رقم ولي الأمر', 'Parent’s mobile')}
        <input
          dir="ltr"
          required
          className="control text-start"
          type="tel"
          pattern="[+]?[0-9]{8,15}"
          placeholder="01XXXXXXXXX"
          name="parent"
          maxLength={16}
          defaultValue={me?.parent}
        />
      </label>
    </>
  );
}
export function Auth({ mode }: { mode: 'login' | 'register' | 'forgot' }) {
  const { act, t, data, v } = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const register = mode === 'register',
    recover = mode === 'forgot';
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [inbox, setInbox] = useState('');
  const [login, setLogin] = useState('');
  const [google, setGoogle] = useState(false);
  const [conflict, setConflict] = useState<{ action: string; input: Record<string, unknown> } | null>(null);
  const next = safePath(params.get('next'), '');
  const suffix = next ? '?next=' + encodeURIComponent(next) : '';
  const title = register
    ? t('أنشئ حسابك', 'Create an account')
    : recover
      ? t('استعادة كلمة المرور', 'Reset your password')
      : t('أهلًا بعودتك', 'Welcome back');
  async function run(action: string, input: Record<string, unknown>) {
    if (busy) return;
    setBusy(true);
    const r = await act(action, input);
    setBusy(false);
    if (!r) return;
    if (r.conflict) {
      setConflict({ action, input });
      return;
    }
    if (r.code) {
      setInbox(r.code);
      toast.success(t('رمز الاستعادة متاح في صندوق التجربة', 'Your demo recovery code is ready'));
      return;
    }
    if (action === 'reset') {
      toast.success(t('تم تغيير كلمة المرور', 'Password changed'));
      router.replace('/login' + suffix);
      return;
    }
    if (r.data) {
      const role = r.data.role;
      toast.success(register ? t('تم إنشاء حسابك', 'Account created') : t('تم تسجيل الدخول', 'Signed in'));
      setConflict(null);
      setGoogle(false);
      router.replace(role === 'student' && next ? next : homeFor(role));
    }
  }
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    void run(recover && inbox ? 'reset' : mode, { ...fields, login: login.trim() });
  };
  const demos: [Role, string, typeof GraduationCap][] = [
    ['student', t('طالب', 'Student'), GraduationCap],
    ['teacher', t('المدرس', 'Teacher'), Presentation],
    ['assistant', t('مساعد', 'Assistant'), UserCheck],
    ['parent', t('ولي الأمر', 'Parent'), Users],
  ];
  return (
    <main className="page min-h-[calc(100dvh-var(--nav))] flex items-center">
      <div className="wrap max-w-[1040px] card overflow-hidden grid md:grid-cols-[1.18fr_.82fr]">
        <div className="p-5 sm:p-9 lg:p-12">
          <h1 className="t1 text-[30px]">{title}</h1>
          <p className="sub mt-1 mb-5">
            {recover
              ? t(
                  'أدخل بيانات الحساب للوصول إلى صندوق الاستعادة التجريبي.',
                  'Use your original browser to open your demo recovery inbox.',
                )
              : register
                ? t('سجّل كطالب وابدأ أول درس اليوم.', 'Sign up as a student to start learning.')
                : t('سجّل الدخول لتتابع من حيث توقفت.', 'Sign in to pick up where you left off.')}
          </p>
          <form className="stack gap-3" onSubmit={submit}>
            {register && <ProfileFields />}
            <label className="field">
              {t('رقم الموبايل أو البريد الإلكتروني', 'Mobile number or email')}
              <input
                autoComplete="username"
                type="text"
                dir="auto"
                autoCapitalize="none"
                required
                name="login"
                minLength={5}
                maxLength={120}
                className="control"
                readOnly={!!inbox}
                value={login}
                onChange={(e) => setLogin(e.target.value)}
                placeholder={t('أدخل رقمك أو بريدك الإلكتروني', 'Enter your phone or email')}
              />
            </label>
            {inbox && (
              <>
                <p className="bg-wash text-primary rounded-xl p-3 text-sm">
                  {t(
                    'صندوق تجريبي · لم تُرسل رسالة حقيقية. الرمز صالح ١٠ دقائق:',
                    'Demo inbox · No email sent. Code valid for 10 minutes:',
                  )}{' '}
                  <strong dir="ltr">{inbox}</strong>
                </p>
                <label className="field">
                  {t('رمز التحقق', 'Verification code')}
                  <input
                    name="code"
                    className="control"
                    inputMode="numeric"
                    required
                    autoComplete="one-time-code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                  />
                </label>
              </>
            )}
            {(!recover || inbox) && (
              <label className="field">
                {inbox ? t('كلمة المرور الجديدة', 'New password') : t('كلمة المرور', 'Password')}
                <span className="row control py-0 pe-1">
                  <input
                    autoComplete={register || recover ? 'new-password' : 'current-password'}
                    required
                    minLength={8}
                    maxLength={128}
                    name="password"
                    placeholder={t('٨ أحرف على الأقل', 'At least 8 characters')}
                    className="outline-none flex-1 w-full text-[15px]"
                    type={show ? 'text' : 'password'}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={t('إظهار أو إخفاء كلمة المرور', 'Toggle password visibility')}
                    onClick={() => setShow(!show)}
                  >
                    {show ? <EyeOff /> : <Eye />}
                  </Button>
                </span>
              </label>
            )}
            {mode === 'login' && (
              <Link className="link self-end text-sm -my-2" href={'/forgot' + suffix}>
                {t('نسيت كلمة المرور؟', 'Forgot password?')}
              </Link>
            )}
            <Button className="mt-1 min-h-12" disabled={busy}>
              {busy ? (
                <LoaderCircle className="animate-spin" />
              ) : recover ? (
                inbox ? (
                  t('تغيير كلمة المرور', 'Change password')
                ) : (
                  t('طلب رمز الاستعادة', 'Request code')
                )
              ) : register ? (
                t('إنشاء حساب', 'Create account')
              ) : (
                t('تسجيل الدخول', 'Sign in')
              )}
              <ArrowLeft className="mirror" />
            </Button>
            {!recover && (
              <Button type="button" variant="outline" onClick={() => setGoogle(true)} disabled={busy}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" strokeWidth="4">
                  <path stroke="#4285f4" d="M12 12h9q0 4-3 7" />
                  <path stroke="#34a853" d="M18 19a9 9 0 0 1-14-3" />
                  <path stroke="#fbbc05" d="M4 16a9 9 0 0 1 0-8" />
                  <path stroke="#ea4335" d="M4 8a9 9 0 0 1 14-3" />
                </svg>
                {t('المتابعة باستخدام Google', 'Continue with Google')}
              </Button>
            )}
          </form>
          <div className="text-center text-sm mt-2">
            {mode === 'login'
              ? t('ليس لديك حساب؟', 'New here?')
              : !recover
                ? t('لديك حساب؟', 'Already signed up?')
                : ''}{' '}
            <Link className="link" href={(mode === 'login' ? '/register' : '/login') + suffix}>
              {mode === 'login' ? t('إنشاء حساب', 'Sign up') : t('تسجيل الدخول', 'Sign in')}
            </Link>
          </div>
          {mode === 'login' && (
            <section className="pt-4 border-t mt-2">
              <h2 className="text-sm text-muted mb-3">{t('دخول تجريبي سريع', 'Quick demo access')}</h2>
              <div className="grid grid-cols-2 gap-2">
                {demos.map(([r, title, Icon]) => (
                  <Button
                    key={r}
                    size="sm"
                    variant={r === 'student' || r === 'teacher' ? 'soft' : 'outline'}
                    disabled={busy}
                    onClick={() => run('demo', { role: r, takeover: true })}
                  >
                    <Icon />
                    {title}
                  </Button>
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className="relative hidden md:flex flex-col text-center items-center bg-wash p-8 pt-14 overflow-hidden">
          <span className="ico mb-4">
            <BookOpenCheck />
          </span>
          <h2 className="t2 text-primary leading-snug">{v(resolveHeadline(data.site))}</h2>
          <h3 className="t3 mt-1">
            {t('مع', 'with')} {v(data.site.name)}
          </h3>
          <div className="absolute bg-tint rounded-full w-[114%] aspect-square top-[42%]" />
          <Image
            src={getSpecialty(data.site.specialty).icon}
            alt=""
            width={80}
            height={75}
            unoptimized
            className="absolute top-[42%] end-[7%] w-[19%] h-auto -rotate-12"
          />
          <Image
            src={portraitUrl(data.site)}
            alt={v(data.site.name)}
            height={1041}
            width={605}
            unoptimized
            className={
              data.site.portrait && !data.site.portraitCutout
                ? 'absolute top-[44%] w-[68%] aspect-square rounded-full object-cover object-top border-4 border-white/80 shadow-lg'
                : 'absolute top-[38%] h-[80%] max-w-[89%] object-top object-cover w-auto'
            }
          />
        </aside>
      </div>
      <Modal
        open={google}
        onClose={() => setGoogle(false)}
        title={t('حساب Google تجريبي', 'Demo Google account')}
      >
        <p className="sub">
          {t(
            'هذه محاكاة لتسجيل الدخول باستخدام Google. لا نطلب بيانات حسابك الحقيقي.',
            'A simulated Google sign-in. No real Google credentials are requested.',
          )}
        </p>
        <Button className="mt-4 w-full" disabled={busy} onClick={() => run('google', {})}>
          {t('المتابعة كـ نور أحمد', 'Continue as Nour Ahmed')}
        </Button>
      </Modal>
      <Modal
        open={!!conflict}
        onClose={() => setConflict(null)}
        title={t('هناك جهاز آخر متصل', 'Another device is signed in')}
      >
        <div className="stack">
          <MonitorSmartphone className="text-primary" size={36} />
          <p>
            {t(
              'يمكنك استخدام حسابك على جهاز واحد. هل تريد إنهاء الجلسة القديمة ومتابعة الدخول هنا؟',
              'Your account allows one device. End the other session and sign in here?',
            )}
          </p>
          <Button
            disabled={busy}
            onClick={() => {
              if (conflict) void run(conflict.action, { ...conflict.input, takeover: true });
            }}
          >
            {t('إنهاء الجلسة الأخرى', 'End other session')}
          </Button>
        </div>
      </Modal>
      {data.role !== 'visitor' && (
        <Link href={homeFor(data.role)} className="sr-only">
          {t('العودة لحسابي', 'Back to my account')}
        </Link>
      )}
    </main>
  );
}
