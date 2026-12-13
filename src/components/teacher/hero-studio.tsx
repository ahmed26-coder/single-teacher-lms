'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  ImagePlus,
  LoaderCircle,
  Monitor,
  Moon,
  Palette,
  RotateCcw,
  Save,
  Smartphone,
  Sparkles,
  Sun,
  Trophy,
  UserRound,
  UsersRound,
  Wand2,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { HeroSection } from '../hero-section';
import { useSave } from './tools';
import {
  SPECIALTIES,
  SPECIALTY_CATEGORIES,
  formatStat,
  getSpecialty,
  portraitUrl,
  resolveHeadline,
  type Specialty,
  type SpecialtyCategory,
} from '@/lib/specialties';
import type { Site } from '@/lib/model';
import { authHeaders } from '@/lib/client-session';
import { cn } from '@/lib/utils';
import '@/app/home.css';

const STAGE_PRESETS = [
  { ar: 'للمرحلة الثانوية', en: 'Secondary school' },
  { ar: 'للثانوية العامة والأزهرية', en: 'High school' },
  { ar: 'للمرحلة الإعدادية', en: 'Prep school' },
  { ar: 'للمرحلة الابتدائية', en: 'Primary school' },
  { ar: 'لجميع المراحل', en: 'All grades' },
  { ar: 'لطلاب الجامعات', en: 'University level' },
];

const EXTRA_SWATCHES = [
  '#6342ea',
  '#1d4ed8',
  '#0369a1',
  '#0e7490',
  '#0f766e',
  '#047857',
  '#15803d',
  '#b45309',
  '#92400e',
  '#9f1239',
  '#be123c',
  '#a21caf',
  '#7e22ce',
  '#3730a3',
];

function LiveHeroPreview({ site }: { site: Site }) {
  const { t, dark, lang } = useApp();
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [previewDark, setPreviewDark] = useState(dark);
  const frameRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(960);

  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const update = () => setWidth(el.clientWidth || 960);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const baseW = device === 'desktop' ? 1280 : 390;
  const baseH = device === 'desktop' ? 590 : 725;
  const scale = device === 'desktop' ? Math.min(1, width / baseW) : Math.min(1, Math.min(width, 390) / baseW);
  const scaledH = Math.round(baseH * scale);
  const scaledW = Math.round(baseW * scale);

  return (
    <section className="card overflow-hidden">
      <div className="between flex-wrap gap-2 px-4 py-3 border-b bg-panel">
        <div className="row gap-2">
          <span className="inline-block size-2.5 rounded-full bg-success animate-pulse" />
          <b className="text-sm">{t('معاينة حيّة للـ Hero Section', 'Live Hero preview')}</b>
          <span className="sub hidden sm:inline">
            · {t('تتحدّث فورًا أثناء التعديل', 'Updates instantly as you edit')}
          </span>
        </div>
        <div className="row gap-1.5">
          <Button
            type="button"
            size="icon"
            variant={device === 'desktop' ? 'soft' : 'ghost'}
            aria-label={t('معاينة حاسوب', 'Desktop preview')}
            aria-pressed={device === 'desktop'}
            onClick={() => setDevice('desktop')}
          >
            <Monitor size={18} />
          </Button>
          <Button
            type="button"
            size="icon"
            variant={device === 'mobile' ? 'soft' : 'ghost'}
            aria-label={t('معاينة جوال', 'Mobile preview')}
            aria-pressed={device === 'mobile'}
            onClick={() => setDevice('mobile')}
          >
            <Smartphone size={18} />
          </Button>
          <span className="h-6 w-px bg-border mx-1" aria-hidden="true" />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            aria-label={previewDark ? t('معاينة فاتحة', 'Light preview') : t('معاينة داكنة', 'Dark preview')}
            onClick={() => setPreviewDark((d) => !d)}
          >
            {previewDark ? <Sun size={18} /> : <Moon size={18} />}
          </Button>
        </div>
      </div>
      <div ref={frameRef} className="w-full overflow-hidden bg-panel flex justify-center">
        <div
          className={cn(
            'relative overflow-hidden',
            device === 'mobile' && 'my-4 rounded-[28px] border-4 border-slate-800/80 shadow-xl',
          )}
          style={{ width: scaledW, height: scaledH }}
        >
          <div
            dir={lang === 'ar' ? 'rtl' : 'ltr'}
            lang={lang}
            className={cn(
              'hero-preview-canvas',
              previewDark ? 'dark hero-preview-dark' : 'hero-preview-light',
              device === 'mobile' ? 'hero-force-mobile' : 'hero-force-desktop',
            )}
            style={{
              width: baseW,
              height: baseH,
              transform: `scale(${scale})`,
              transformOrigin: lang === 'ar' ? 'top right' : 'top left',
              position: 'absolute',
              top: 0,
              [lang === 'ar' ? 'right' : 'left']: 0,
            }}
          >
            <HeroSection site={site} preview previewDark={previewDark} />
          </div>
        </div>
      </div>
    </section>
  );
}

async function processPortrait(file: File): Promise<{ blob: Blob; hasAlpha: boolean }> {
  const img = await createImageBitmap(file);
  const maxW = 900;
  const maxH = 1200;
  const ratio = Math.min(1, maxW / img.width, maxH / img.height);
  const w = Math.max(1, Math.round(img.width * ratio));
  const h = Math.max(1, Math.round(img.height * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, w, h);
  img.close();

  // Sample corners & top edge to detect transparent cutout portraits automatically
  const sample = (x: number, y: number) => ctx.getImageData(x, y, 1, 1).data[3];
  const pad = Math.min(8, Math.floor(Math.min(w, h) / 10));
  const alphas = [
    sample(pad, pad),
    sample(w - 1 - pad, pad),
    sample(pad, Math.floor(h / 2)),
    sample(w - 1 - pad, Math.floor(h / 2)),
    sample(Math.floor(w / 2), pad),
  ];
  const hasAlpha = alphas.filter((a) => a < 210).length >= 2;

  const mime = hasAlpha ? 'image/png' : 'image/webp';
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error('encode failed'))),
      mime,
      hasAlpha ? undefined : 0.9,
    );
  });
  // If PNG is too large (>5MB), convert to WebP preserving alpha
  if (blob.size > 5 * 1024 * 1024) {
    const webp = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('encode failed'))), 'image/webp', 0.9);
    });
    return { blob: webp, hasAlpha };
  }
  return { blob, hasAlpha };
}

export function HeroStudio() {
  const { t, v, data } = useApp();
  const [config, setConfig] = useState<Site>(data.site);
  const [category, setCategory] = useState<'all' | SpecialtyCategory>('all');
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const { save, busy } = useSave();

  const patch = (obj: Partial<Site>) => setConfig((old) => ({ ...old, ...obj }));
  const activeSpec = getSpecialty(config.specialty);
  const dirty = JSON.stringify(config) !== JSON.stringify(data.site);

  const selectSpecialty = (spec: Specialty) => {
    setConfig((old) => {
      const isDefaultHero = SPECIALTIES.some(
        (s) => s.defaultHero.ar === old.hero.ar && s.defaultHero.en === old.hero.en,
      );
      return {
        ...old,
        specialty: spec.id,
        color: spec.palette.brand,
        hero: isDefaultHero ? spec.defaultHero : old.hero,
      };
    });
  };

  const uploadPortrait = async (file?: File) => {
    if (!file || uploading) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 6 * 1024 * 1024) {
      toast.error(t('اختر صورة PNG أو JPG أو WebP حتى ٦ ميجابايت', 'Choose a PNG, JPG or WebP up to 6 MB'));
      return;
    }
    setUploading(true);
    try {
      const { blob, hasAlpha } = await processPortrait(file);
      const ext = blob.type === 'image/png' ? 'png' : 'webp';
      const form = new FormData();
      form.set('kind', 'portrait');
      form.set('file', new File([blob], `portrait.${ext}`, { type: blob.type }));
      const res = await fetch('/api/upload', { method: 'POST', credentials: 'include', headers: authHeaders(), body: form });
      if (!res.ok) throw new Error('upload failed');
      const out = (await res.json()) as { id: string };
      patch({ portrait: out.id, portraitCutout: hasAlpha });
      toast.success(
        hasAlpha
          ? t('تم رفع الصورة (مفرّغة بدون خلفية)', 'Portrait uploaded (transparent cutout)')
          : t('تم رفع الصورة داخل إطار دائري أنيق', 'Portrait uploaded (framed circle mode)'),
      );
    } catch {
      toast.error(t('تعذّر رفع الصورة، حاول مجددًا.', 'Could not upload photo. Please try again.'));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: Site = {
      ...config,
      experience: Math.max(0, Math.min(70, Math.floor(Number(config.experience) || 0))),
      studentsCount: Math.max(0, Math.min(10000000, Math.floor(Number(config.studentsCount) || 0))),
      rating: /^[1-5](\.[0-9])?$/.test(config.rating.trim()) ? config.rating.trim() : '4.9',
    };
    const res = await save(
      'settings',
      { site: cleaned },
      t('تم تفعيل الـ Hero الجديد في الصفحة الرئيسية!', 'New Hero activated on your homepage!'),
    );
    if (res?.data) setConfig(res.data.site);
  };

  const filtered = category === 'all' ? SPECIALTIES : SPECIALTIES.filter((s) => s.category === category);
  const autoHeadline = resolveHeadline({ ...config, headline: { ar: '', en: '' } });

  return (
    <form className="stack gap-6" onSubmit={handleSubmit}>
      {/* Top action banner */}
      <div className="card p-4 between flex-wrap gap-3">
        <div className="row gap-3">
          <span className="ico">
            <Sparkles />
          </span>
          <div>
            <h2 className="t4">{t('تخصيص واجهة المنصة (Hero Section)', 'Customize your Hero Section')}</h2>
            <p className="sub">
              {t(
                'اختر تخصصك، اكتب اسمك وأرقامك، ارفع صورتك — وسيتم تفعيل التصميم الخاص بمادتك فورًا.',
                'Pick your specialty, enter your name and stats, upload your portrait — your custom hero activates right away.',
              )}
            </p>
          </div>
        </div>
        <div className="row flex-wrap gap-2">
          {dirty && <span className="badge yellow">{t('تعديلات غير محفوظة', 'Unsaved changes')}</span>}
          <Button type="button" variant="outline" size="sm" asChild>
            <Link href="/">
              <ExternalLink size={17} />
              {t('عرض الرئيسية', 'View homepage')}
            </Link>
          </Button>
          <Button type="submit" disabled={busy || uploading}>
            <Save size={18} />
            {t('حفظ وتفعيل', 'Save & activate')}
          </Button>
        </div>
      </div>

      {/* Live Preview */}
      <LiveHeroPreview site={config} />

      {/* Step 1: Specialty Picker */}
      <section className="card padded stack gap-5">
        <div className="between flex-wrap gap-3">
          <div>
            <h3 className="t3 row gap-2">
              <span className="badge">1</span>
              {t('اختر تخصصك الدراسي', 'Choose your specialty')}
            </h3>
            <p className="sub mt-1">
              {t(
                'لكل تخصص تصميم Hero متكامل بنفس الأسلوب: أيقونة 3D، رسم توضيحي، ألوان، وعنوان جاهز.',
                'Every specialty has a complete matching Hero: 3D icon, hand-drawn doodle, palette and headline.',
              )}
            </p>
          </div>
          <div className="tabs">
            {SPECIALTY_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={cn('tab text-sm', category === cat.id && 'active')}
                aria-pressed={category === cat.id}
                onClick={() => setCategory(cat.id)}
              >
                {v(cat.label)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
          {filtered.map((spec) => {
            const selected = config.specialty === spec.id;
            return (
              <button
                key={spec.id}
                type="button"
                aria-pressed={selected}
                onClick={() => selectSpecialty(spec)}
                className={cn(
                  'relative flex flex-col items-center text-center gap-2.5 p-3.5 rounded-2xl border transition-all',
                  selected
                    ? 'border-2 shadow-md -translate-y-0.5'
                    : 'border-border bg-background hover:-translate-y-0.5 hover:shadow-sm',
                )}
                style={
                  selected
                    ? {
                        borderColor: spec.palette.brand,
                        background: `color-mix(in srgb, ${spec.palette.brand} 7%, var(--surface))`,
                      }
                    : undefined
                }
              >
                {selected && (
                  <span
                    className="absolute top-2 end-2 size-6 rounded-full text-white grid place-items-center shadow-sm"
                    style={{ backgroundColor: spec.palette.brand }}
                  >
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
                <span
                  className="size-16 rounded-full grid place-items-center p-2 shrink-0"
                  style={{ background: spec.palette.halo }}
                >
                  <Image
                    src={spec.icon}
                    alt=""
                    width={52}
                    height={52}
                    unoptimized
                    className="max-h-12 w-auto object-contain drop-shadow"
                  />
                </span>
                <span className="text-sm font-bold leading-snug">{v(spec.label)}</span>
              </button>
            );
          })}
        </div>

        {config.specialty === 'custom' && (
          <div className="two-cols p-4 rounded-2xl bg-wash border border-border">
            <label className="field">
              {t('اسم التخصص بالعربية', 'Custom subject (Arabic)')}
              <input
                className="control"
                dir="rtl"
                required
                maxLength={42}
                placeholder={t('مثال: اللغة الإيطالية / المحاسبة', 'e.g. اللغة الإيطالية')}
                value={config.customSubject.ar}
                onChange={(e) => patch({ customSubject: { ...config.customSubject, ar: e.target.value } })}
              />
            </label>
            <label className="field">
              {t('اسم التخصص بالإنجليزية', 'Custom subject (English)')}
              <input
                className="control"
                dir="ltr"
                maxLength={42}
                placeholder="e.g. Italian / Accounting"
                value={config.customSubject.en}
                onChange={(e) => patch({ customSubject: { ...config.customSubject, en: e.target.value } })}
              />
            </label>
          </div>
        )}
      </section>

      {/* Step 2 & 3 side by side */}
      <div className="grid gap-6 xl:grid-cols-[1.25fr_.75fr] items-start">
        {/* Teacher Identity & Stats */}
        <section className="card padded stack gap-5">
          <h3 className="t3 row gap-2">
            <span className="badge">2</span>
            {t('بيانات المدرس والأرقام', 'Teacher details & stats')}
          </h3>

          <div className="two-cols">
            <label className="field">
              <span className="row gap-1.5">
                <UserRound size={16} className="text-primary" />
                {t('اسم المدرس بالعربية', 'Teacher name (Arabic)')}
              </span>
              <input
                className="control"
                required
                maxLength={32}
                dir="rtl"
                placeholder="أ. أحمد ياسين"
                value={config.name.ar}
                onChange={(e) => patch({ name: { ...config.name, ar: e.target.value } })}
              />
            </label>
            <label className="field">
              {t('اسم المدرس بالإنجليزية', 'Teacher name (English)')}
              <input
                className="control"
                required
                maxLength={38}
                dir="ltr"
                placeholder="Ahmed Yassin"
                value={config.name.en}
                onChange={(e) => patch({ name: { ...config.name, en: e.target.value } })}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="field">
              <span className="row gap-1.5">
                <Trophy size={16} className="text-ambertext" />
                {t('سنوات الخبرة', 'Years of experience')}
              </span>
              <input
                className="control"
                type="number"
                dir="ltr"
                min={0}
                max={70}
                required
                value={config.experience}
                onChange={(e) => patch({ experience: Number(e.target.value) })}
              />
              <small className="text-muted">
                {t('يظهر كـ:', 'Displays as:')} <bdi dir="ltr">{formatStat(config.experience)}</bdi>{' '}
                {t('سنة', 'years')}
              </small>
            </label>
            <label className="field">
              <span className="row gap-1.5">
                <UsersRound size={16} className="text-primary" />
                {t('عدد الطلاب', 'Number of students')}
              </span>
              <input
                className="control"
                type="number"
                dir="ltr"
                min={0}
                max={10000000}
                step={1}
                required
                value={config.studentsCount}
                onChange={(e) => patch({ studentsCount: Number(e.target.value) })}
              />
              <small className="text-muted">
                {t('يظهر كـ:', 'Displays as:')} <bdi dir="ltr">{formatStat(config.studentsCount)}</bdi>
              </small>
            </label>
            <label className="field">
              {t('التقييم (من 5)', 'Rating (out of 5)')}
              <input
                className="control"
                type="text"
                dir="ltr"
                inputMode="decimal"
                pattern="[1-5](\.[0-9])?"
                required
                value={config.rating}
                onChange={(e) => patch({ rating: e.target.value })}
              />
              <small className="text-muted">
                {t('يظهر كـ:', 'Displays as:')} <bdi dir="ltr">{config.rating || '4.9'}/5</bdi>
              </small>
            </label>
          </div>

          <div className="stack gap-2">
            <div className="two-cols">
              <label className="field">
                {t('المرحلة الدراسية · العربية', 'Stage badge · Arabic')}
                <input
                  className="control"
                  dir="rtl"
                  required
                  maxLength={48}
                  value={config.stage.ar}
                  onChange={(e) => patch({ stage: { ...config.stage, ar: e.target.value } })}
                />
              </label>
              <label className="field">
                {t('المرحلة الدراسية · English', 'Stage badge · English')}
                <input
                  className="control"
                  dir="ltr"
                  required
                  maxLength={48}
                  value={config.stage.en}
                  onChange={(e) => patch({ stage: { ...config.stage, en: e.target.value } })}
                />
              </label>
            </div>
            <div className="row flex-wrap gap-1.5">
              {STAGE_PRESETS.map((preset) => (
                <button
                  key={preset.ar}
                  type="button"
                  onClick={() => patch({ stage: preset })}
                  className={cn(
                    'text-xs font-bold px-3 py-1.5 rounded-full border transition',
                    config.stage.ar === preset.ar
                      ? 'bg-tint text-primary border-primary/40'
                      : 'bg-panel text-muted hover:text-primary',
                  )}
                >
                  {v(preset)}
                </button>
              ))}
            </div>
          </div>

          <div className="two-cols">
            <label className="field">
              {t('عنوان الـ Hero الرئيسي (اختياري)', 'Hero headline (optional)')}
              <input
                className="control"
                dir="rtl"
                maxLength={42}
                placeholder={autoHeadline.ar}
                value={config.headline.ar}
                onChange={(e) => patch({ headline: { ...config.headline, ar: e.target.value } })}
              />
            </label>
            <label className="field">
              {t('العنوان بالإنجليزية (اختياري)', 'Headline in English (optional)')}
              <input
                className="control"
                dir="ltr"
                maxLength={42}
                placeholder={autoHeadline.en}
                value={config.headline.en}
                onChange={(e) => patch({ headline: { ...config.headline, en: e.target.value } })}
              />
            </label>
          </div>

          <div className="stack gap-2">
            <div className="between flex-wrap">
              <b className="text-sm">{t('رسالة الترحيب أسفل العنوان', 'Hero intro message')}</b>
              <button
                type="button"
                className="link text-xs"
                onClick={() => patch({ hero: activeSpec.defaultHero })}
              >
                <Wand2 size={15} />
                {t('استخدم النص المقترح للتخصص', 'Use specialty suggestion')}
              </button>
            </div>
            <label className="field">
              <span className="text-xs text-muted">{t('بالعربية', 'Arabic')}</span>
              <textarea
                className="control"
                dir="rtl"
                rows={2}
                required
                maxLength={280}
                value={config.hero.ar}
                onChange={(e) => patch({ hero: { ...config.hero, ar: e.target.value } })}
              />
            </label>
            <label className="field">
              <span className="text-xs text-muted">English</span>
              <textarea
                className="control"
                dir="ltr"
                rows={2}
                required
                maxLength={280}
                value={config.hero.en}
                onChange={(e) => patch({ hero: { ...config.hero, en: e.target.value } })}
              />
            </label>
          </div>
        </section>

        {/* Portrait & Accent Color */}
        <div className="stack gap-6">
          <section className="card padded stack gap-4">
            <h3 className="t3 row gap-2">
              <span className="badge">3</span>
              {t('صورة المدرس', 'Teacher portrait')}
            </h3>

            <div
              className="relative mx-auto w-56 h-56 rounded-full overflow-hidden grid place-items-center"
              style={{ background: activeSpec.palette.halo }}
            >
              <Image
                src={portraitUrl(config)}
                alt={v(config.name)}
                width={260}
                height={320}
                unoptimized
                className={
                  !config.portraitCutout
                    ? 'w-[90%] h-[90%] rounded-full object-cover object-top border-4 border-white/85 bg-white/40'
                    : config.portrait
                      ? 'w-[88%] h-[96%] object-contain object-bottom mt-auto'
                      : 'w-[76%] h-auto object-cover object-top translate-y-10'
                }
              />
            </div>

            <input
              ref={fileRef}
              type="file"
              hidden
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => {
                void uploadPortrait(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                void uploadPortrait(e.dataTransfer.files?.[0]);
              }}
              className={cn(
                'flex flex-col items-center justify-center gap-1.5 p-4 rounded-2xl border border-dashed border-primary/50 text-primary hover:bg-wash transition',
                dragOver && 'bg-tint',
              )}
            >
              {uploading ? <LoaderCircle className="animate-spin" /> : <ImagePlus />}
              <b className="text-sm">
                {uploading
                  ? t('جارٍ رفع الصورة…', 'Uploading photo…')
                  : t('ارفع صورتك أو اسحبها هنا', 'Upload or drop your photo')}
              </b>
              <small className="text-muted" dir="ltr">
                PNG / JPG / WebP · 6 MB
              </small>
            </button>

            <div className="stack gap-2">
              <b className="text-sm">{t('طريقة عرض الصورة', 'Portrait display mode')}</b>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  aria-pressed={config.portraitCutout}
                  onClick={() => patch({ portraitCutout: true })}
                  className={cn(
                    'p-3 rounded-xl border text-xs font-bold text-center transition',
                    config.portraitCutout
                      ? 'bg-tint text-primary border-primary'
                      : 'bg-panel text-muted hover:text-foreground',
                  )}
                >
                  {t('مفرّغة (بدون خلفية)', 'Cutout (no bg)')}
                </button>
                <button
                  type="button"
                  aria-pressed={!config.portraitCutout}
                  onClick={() => patch({ portraitCutout: false })}
                  className={cn(
                    'p-3 rounded-xl border text-xs font-bold text-center transition',
                    !config.portraitCutout
                      ? 'bg-tint text-primary border-primary'
                      : 'bg-panel text-muted hover:text-foreground',
                  )}
                >
                  {t('إطار دائري (بخلفية)', 'Circle frame')}
                </button>
              </div>
              <p className="sub text-xs">
                {t(
                  'لأفضل نتيجة مثل التصميم الأصلي، ارفع صورة PNG بخلفية شفافة. ولو صورتك بخلفية عادية اختر «إطار دائري».',
                  'For the signature floating look, upload a transparent PNG. For regular photos, choose Circle frame.',
                )}
              </p>
            </div>

            {config.portrait && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="self-start"
                onClick={() => patch({ portrait: '', portraitCutout: true })}
              >
                <RotateCcw size={16} />
                {t('استعادة الصورة الافتراضية', 'Restore default portrait')}
              </Button>
            )}
          </section>

          <section className="card padded stack gap-4">
            <div className="between flex-wrap">
              <h3 className="t3 row gap-2">
                <Palette size={20} className="text-primary" />
                {t('لون الهوية', 'Accent color')}
              </h3>
              {config.color.toLowerCase() !== activeSpec.palette.brand.toLowerCase() && (
                <button
                  type="button"
                  className="link text-xs"
                  onClick={() => patch({ color: activeSpec.palette.brand })}
                >
                  <RotateCcw size={14} />
                  {t('لون التخصص الافتراضي', 'Specialty default')}
                </button>
              )}
            </div>
            <div className="row flex-wrap gap-2">
              {EXTRA_SWATCHES.map((color) => (
                <button
                  type="button"
                  key={color}
                  aria-label={color}
                  aria-pressed={config.color.toLowerCase() === color.toLowerCase()}
                  className="size-10 rounded-xl text-white grid place-items-center shadow-sm"
                  style={{ backgroundColor: color }}
                  onClick={() => patch({ color })}
                >
                  {config.color.toLowerCase() === color.toLowerCase() && <Check size={19} strokeWidth={3} />}
                </button>
              ))}
              <label
                className="size-10 rounded-xl border border-dashed border-border grid place-items-center cursor-pointer overflow-hidden relative"
                title={t('لون مخصص', 'Custom color')}
              >
                <span className="text-xs font-bold">+</span>
                <input
                  type="color"
                  className="absolute inset-0 opacity-0 cursor-pointer"
                  value={config.color}
                  onChange={(e) => patch({ color: e.target.value })}
                />
              </label>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom save bar */}
      <div className="card p-4 between flex-wrap gap-3">
        <p className="sub">
          {t('التخصص النشط:', 'Active specialty:')}{' '}
          <b className="text-foreground">{v(activeSpec.label)}</b>
        </p>
        <div className="row gap-2 flex-wrap">
          {dirty && (
            <Button type="button" variant="outline" onClick={() => setConfig(data.site)}>
              <RotateCcw size={17} />
              {t('تراجع', 'Reset')}
            </Button>
          )}
          <Button type="submit" size="lg" disabled={busy || uploading}>
            <Save size={19} />
            {t('حفظ وتفعيل في الصفحة الرئيسية', 'Save & activate on homepage')}
          </Button>
        </div>
      </div>
    </form>
  );
}
