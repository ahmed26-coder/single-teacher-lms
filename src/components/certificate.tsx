'use client';
import { useSyncExternalStore, useState } from 'react';
import Image from 'next/image';
import { Award, BadgeCheck, Download, GraduationCap, Printer, Share2, Sparkles } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { Button } from './ui/button';
import { SpecialtyDoodle, SpecialtyOrbit } from './hero-art';
import { getSpecialty, heroStyleVars, portraitUrl } from '@/lib/specialties';
import type { Certificate, Copy } from '@/lib/model';
import './certificate.css';

const subscribe = () => () => {};

/** Certificate styled after the site hero: halo, orbit drawing, 3D specialty icon, doodle & teacher portrait. */
export function CertificateView({ cert: c, teacher }: { cert: Certificate; teacher: Copy }) {
  const { t, v, date, data } = useApp();
  const site = data.site;
  const studentNo =
    c.studentNo || data.students.find((s) => s.id === c.student || s.name === c.name)?.studentNo || '';
  const spec = getSpecialty(site.specialty);
  const origin = useSyncExternalStore(subscribe, () => window.location.origin, () => '');
  const url = origin ? origin + '/certificate/' + c.id : '';

  async function load(src: string): Promise<HTMLImageElement | null> {
    try {
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.src = src;
      await img.decode();
      return img;
    } catch {
      return null;
    }
  }

  async function save() {
    const canvas = document.createElement('canvas');
    canvas.width = 1754;
    canvas.height = 1240;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    await document.fonts.ready;
    const p = spec.palette;
    // Background gradient (hero palette)
    const g = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(0.55, '#fffdf9');
    g.addColorStop(1, '#f6f4ff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Halo
    const halo = ctx.createLinearGradient(1150, 120, 1720, 720);
    halo.addColorStop(0, p.brandLight);
    halo.addColorStop(1, p.brandLine);
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(1400, 640, 360, 0, Math.PI * 2);
    ctx.fill();
    // Border
    ctx.strokeStyle = p.brand;
    ctx.lineWidth = 10;
    ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(56, 56, canvas.width - 112, canvas.height - 112);

    const [icon, portrait, logo] = await Promise.all([
      load(spec.icon),
      load(portraitUrl(site)),
      load(site.logo || '/mark.svg'),
    ]);
    if (icon) ctx.drawImage(icon, 90, 300, 190, 190);
    if (portrait) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(1400, 660, 250, 0, Math.PI * 2);
      ctx.clip();
      const ratio = Math.max(500 / portrait.width, 500 / portrait.height);
      const w = portrait.width * ratio, h = portrait.height * ratio;
      ctx.drawImage(portrait, 1400 - w / 2, 660 - h / 2, w, h);
      ctx.restore();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(1400, 660, 250, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (logo) ctx.drawImage(logo, 100, 90, 96, 96);

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    const line = (text: string, size: number, y: number, color = '#121937', weight = 700) => {
      ctx.fillStyle = color;
      ctx.font = `${weight} ${size}px "Cairo Variable","Inter Variable",sans-serif`;
      ctx.fillText(text, 810, y, 1220);
    };
    line(t('شهادة إتمام وتقدير', 'Certificate of completion'), 62, 250, p.brand, 850);
    line(t('تُمنح هذه الشهادة للطالب', 'Presented to'), 30, 320, '#555978', 500);
    line(c.name, 72, 420);
    line(t('لإتمام', 'for completing'), 28, 490, '#555978', 500);
    line(v(c.title), 46, 556, p.brand, 800);
    line(v(c.message), 26, 630, '#4a4f6b', 500);
    line(`${t('رقم الطالب', 'Student No.')}: ${studentNo || '—'}`, 24, 700, '#6b708c', 600);
    line(`${v(teacher)}  ·  ${date(c.date)}`, 28, 790, '#121937', 700);
    line(`${t('رقم التحقق', 'Verification')}: ${c.id.slice(0, 8).toUpperCase()}`, 22, 1150, '#7b8098', 500);
    const qr = document.getElementById('verify-qr') as HTMLCanvasElement | null;
    if (qr) ctx.drawImage(qr, 1430, 1000, 190, 190);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'certificate-' + c.id.slice(0, 8) + '.png';
    a.click();
  }

  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: v(c.title), url });
      else {
        await navigator.clipboard.writeText(url);
        toast.success(t('تم نسخ رابط التحقق', 'Verification link copied'));
      }
    } catch (e) {
      if ((e as Error).name !== 'AbortError') toast.error(t('لم يتم النسخ', 'Could not copy'));
    }
  }

  return (
    <main className="page">
      <div className="wrap max-w-[1060px] stack gap-6">
        <div className="between flex-wrap no-print">
          <span className="badge green">
            <BadgeCheck size={18} />
            {t('شهادة موثّقة', 'Verified certificate')}
          </span>
          <div className="row flex-wrap">
            <Button size="sm" disabled={!url} onClick={save}>
              <Download size={16} />
              {t('تحميل', 'Download')}
            </Button>
            <Button size="sm" variant="outline" onClick={share}>
              <Share2 size={16} />
              {t('مشاركة', 'Share')}
            </Button>
            <Button size="icon" variant="outline" aria-label={t('طباعة', 'Print')} onClick={() => window.print()}>
              <Printer size={17} />
            </Button>
          </div>
        </div>

        <article className="diploma" style={heroStyleVars(site) as React.CSSProperties}>
          <div className="diploma-grid" aria-hidden="true" />
          <div className="diploma-frame">
            <header className="diploma-head">
              <div className="row gap-2">
                <Image unoptimized src={site.logo || '/mark.svg'} width={54} height={54} alt="" />
                <div>
                  <b className="block leading-tight">{v(site.name)}</b>
                  <small>{t('شهادة إتمام وتقدير', 'Certificate of completion')}</small>
                </div>
              </div>
              <span className="badge">
                <Sparkles size={14} />
                {v(getSpecialty(site.specialty).label)}
              </span>
            </header>

            <div className="diploma-body">
              <div className="diploma-copy">
                <div className="diploma-title">
                  {t('شهادة إتمام وتقدير', 'Certificate of completion')}
                </div>
                <p className="diploma-light">{t('تُمنح هذه الشهادة للطالب', 'Presented to')}</p>
                <h1 className="diploma-name">{c.name}</h1>
                <p className="diploma-light">{t('لإتمامه بنجاح', 'for successfully completing')}</p>
                <h2 className="diploma-course">{v(c.title)}</h2>
                <p className="diploma-note">{v(c.message)}</p>

                <div className="diploma-meta">
                  <span>
                    <b>{t('رقم الطالب', 'Student No.')}</b>
                    <bdi dir="ltr">{studentNo || '—'}</bdi>
                  </span>
                  <span>
                    <b>{t('تاريخ الإصدار', 'Issued')}</b>
                    {date(c.date)}
                  </span>
                  <span>
                    <b>{t('رقم التحقق', 'Verification')}</b>
                    <bdi dir="ltr">#{c.id.slice(0, 8).toUpperCase()}</bdi>
                  </span>
                </div>

                <div className="diploma-foot">
                  <div className="row gap-2.5">
                    <Image src={portraitUrl(site)} alt="" width={48} height={48} unoptimized className="size-12 rounded-full object-cover object-top border-2 border-white" />
                    <div className="text-start">
                      <b className="block text-[13px] leading-tight">{v(teacher)}</b>
                      <small className="text-[11px] text-muted">{t('مدرّس المادة', 'Course teacher')}</small>
                    </div>
                  </div>
                  {url && <QRCodeCanvas value={url} id="verify-qr" size={200} className="!w-20 !h-20" level="M" marginSize={3} />}
                </div>
              </div>

              <div className="diploma-art" aria-hidden="true">
                <div className="diploma-halo" />
                <SpecialtyOrbit id={spec.id} />
                <SpecialtyDoodle id={spec.id} style={{ width: '42%', top: '6%', insetInlineEnd: '4%' }} />
                <Image src={spec.icon} alt="" width={spec.iconW} height={spec.iconH} unoptimized className="diploma-icon" />
                <Image src={portraitUrl(site)} alt="" width={560} height={760} unoptimized className="diploma-portrait" />
                <div className="diploma-seal">
                  <Award size={22} />
                  <b dir="ltr">{c.id.slice(0, 4).toUpperCase()}</b>
                </div>
              </div>
            </div>

            <footer className="diploma-ribbon">
              <GraduationCap size={16} />
              {t('شهادة موثّقة برمز تحقق إلكتروني · يمكن التحقق منها في أي وقت', 'Digitally verified · Public verification link')}
              <bdi dir="ltr" className="font-bold">{c.id.slice(0, 8).toUpperCase()}</bdi>
            </footer>
          </div>
        </article>
      </div>
    </main>
  );
}
