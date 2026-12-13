'use client';
import { useState } from 'react';
import { CheckCircle2, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { useApp } from '@/components/platform';
import { Button } from '@/components/ui/button';
import { Crumbs } from '@/components/shared';
export default function Contact() {
  const {
    t,
    act,
    data: { site },
  } = useApp();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  return (
    <main className="page">
      <div className="wrap">
        <Crumbs items={[[t('تواصل معنا', 'Contact')]]} />
        <div className="grid md:grid-cols-[1fr_1.2fr] gap-10 md:gap-20 mt-9">
          <div>
            <span className="ico mb-3">
              <MessageCircle />
            </span>
            <h1 className="t1">{t('تواصل معنا', 'Get in touch')}</h1>
            <p className="text-muted mt-3 mb-6">
              {t(
                'عندك سؤال عن الكورسات أو محتاج مساعدة في حسابك؟ ابعت لنا رسالة.',
                'Have a course question or need account help? Send a message.',
              )}
            </p>
            <div className="stack items-start gap-2">
              <a className="link" href={`mailto:${site.email}`}>
                <Mail size={19} />
                <bdi>{site.email}</bdi>
              </a>
              <a className="link" href={`tel:+${site.phone}`}>
                <Phone size={19} />
                <span dir="ltr">+{site.phone}</span>
              </a>
              <Button variant="outline" asChild className="mt-3">
                <a href={`https://wa.me/${site.phone}`} target="_blank" rel="noreferrer">
                  <MessageCircle />
                  {t('محادثة واتساب', 'Chat on WhatsApp')}
                </a>
              </Button>
            </div>
          </div>
          {sent ? (
            <div className="card padded flex flex-col justify-center text-center items-center gap-4">
              <CheckCircle2 size={52} className="text-success" />
              <h2 className="t3">{t('وصلت رسالتك للمدرس', 'Your teacher received your message')}</h2>
              <Button variant="outline" onClick={() => setSent(false)}>
                {t('إرسال رسالة أخرى', 'Send another')}
              </Button>
            </div>
          ) : (
            <form
              className="card padded stack"
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                const fields = Object.fromEntries(new FormData(e.currentTarget));
                const res = await act('post', { ...fields, kind: 'contact' });
                setBusy(false);
                if (res) setSent(true);
              }}
            >
              <h2 className="t3">{t('أرسل رسالة', 'Send a message')}</h2>
              <label className="field">
                {t('الاسم', 'Name')}
                <input required minLength={2} maxLength={70} className="control" name="name" />
              </label>
              <label className="field">
                {t('رقم الموبايل أو البريد الإلكتروني', 'Mobile number or email')}
                <input className="control" required name="contact" minLength={5} maxLength={120} />
              </label>
              <label className="field">
                {t('رسالتك', 'Message')}
                <textarea className="control" name="content" rows={5} minLength={3} maxLength={1800} required />
              </label>
              <Button disabled={busy}>
                <Send size={20} />
                {t('إرسال الرسالة', 'Send message')}
              </Button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
