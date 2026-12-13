'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Award, CheckCircle2, Download, ExternalLink, Headphones, Plus, RotateCcw, Search, Send } from 'lucide-react';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { Empty } from '../shared';
import { DataTable, Stat } from '../dashboard';
import { cn, exportCsv, trimSearch } from '@/lib/utils';
import { studentName } from '@/lib/model';
import { Confirm, Tabs, useSave } from './tools';

export function SupportDesk() {
  const { t, data, date, num, v } = useApp();
  const { save, busy } = useSave();
  const [tab, setTab] = useState(0);
  const [activeId, setActiveId] = useState('');
  const [reply, setReply] = useState('');
  const cats: Record<string, string> = {
    academic: t('دراسي', 'Academic'),
    payment: t('دفع', 'Payment'),
    technical: t('تقني', 'Technical'),
    other: t('أخرى', 'Other'),
  };

  const list = data.tickets.filter((tk) =>
    tab === 0 ? tk.status === 'open' : tab === 1 ? tk.status === 'resolved' : true,
  );
  const current = list.find((x) => x.id === activeId) || list[0];

  return (
    <div className="stack gap-5">
      <div className="board-metrics-3">
        <Stat icon={Headphones} tone="yellow" label={t('تذاكر مفتوحة', 'Open tickets')} value={num(data.tickets.filter((x) => x.status === 'open').length)} />
        <Stat icon={CheckCircle2} tone="green" label={t('تم حلّها', 'Resolved')} value={num(data.tickets.filter((x) => x.status === 'resolved').length)} />
        <Stat icon={Headphones} label={t('الإجمالي', 'Total')} value={num(data.tickets.length)} />
      </div>

      <Tabs items={[t('مفتوحة', 'Open'), t('تم الحل', 'Resolved'), t('الكل', 'All')]} selected={tab} onSelect={setTab} />

      {list.length ? (
        <div className="grid gap-5 lg:grid-cols-[0.9fr_1.4fr] items-start">
          <div className="stack gap-2">
            {list.map((tk) => (
              <button
                key={tk.id}
                type="button"
                onClick={() => setActiveId(tk.id)}
                className={cn(
                  'card p-4 text-start stack gap-1.5 transition',
                  current?.id === tk.id && 'border-primary border-2 bg-wash',
                )}
              >
                <div className="between gap-2">
                  <span className="badge text-xs">{cats[tk.category]}</span>
                  <span className={cn('badge text-xs', tk.status === 'resolved' ? 'green' : 'yellow')}>
                    {tk.status === 'resolved' ? t('تم الحل', 'Resolved') : t('مفتوحة', 'Open')}
                  </span>
                </div>
                <b className="text-sm truncate">{tk.subject}</b>
                <span className="text-xs text-muted">
                  {tk.name} · {date(tk.date, true)}
                </span>
              </button>
            ))}
          </div>
          {current && (
            <section className="card padded stack gap-4">
              <div className="between flex-wrap gap-2 border-b pb-3">
                <div>
                  <h2 className="t4">{current.subject}</h2>
                  <p className="sub">
                    {current.name} · {cats[current.category]}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={busy}
                  onClick={() =>
                    void save('ticketStatus', {
                      id: current.id,
                      status: current.status === 'open' ? 'resolved' : 'open',
                    })
                  }
                >
                  {current.status === 'open' ? <CheckCircle2 size={16} /> : <RotateCcw size={16} />}
                  {current.status === 'open' ? t('تحديد كمحلولة', 'Mark resolved') : t('إعادة فتح', 'Reopen')}
                </Button>
              </div>
              <div className="stack gap-3 max-h-96 overflow-y-auto">
                {current.messages.map((m, i) => (
                  <div
                    key={i}
                    className={cn(
                      'p-3.5 rounded-2xl max-w-[88%] text-sm',
                      m.from === 'teacher' ? 'bg-tint self-start' : 'bg-panel self-end border',
                    )}
                  >
                    <b className="text-xs block mb-1 text-primary">
                      {m.from === 'teacher' ? v(data.site.name) : current.name}
                    </b>
                    <p className="whitespace-pre-wrap break-words">{m.text}</p>
                    <small className="text-[11px] text-muted block mt-1">{date(m.date, true)}</small>
                  </div>
                ))}
              </div>
              <form
                className="stack gap-2 border-t pt-3"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!reply.trim() || busy) return;
                  if (await save('ticketReply', { id: current.id, message: reply }, t('تم إرسال الرد', 'Reply sent')))
                    setReply('');
                }}
              >
                <textarea
                  className="control"
                  rows={3}
                  required
                  maxLength={1800}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder={t('اكتب ردك للطالب…', 'Write your reply…')}
                />
                <div className="row flex-wrap gap-2">
                  <Button disabled={busy}>
                    <Send size={16} />
                    {t('إرسال الرد', 'Send reply')}
                  </Button>
                  <Button
                    type="button"
                    variant="soft"
                    disabled={busy || !reply.trim()}
                    onClick={async () => {
                      if (
                        await save(
                          'ticketReply',
                          { id: current.id, message: reply, resolve: true },
                          t('تم الرد وإغلاق التذكرة', 'Replied & resolved'),
                        )
                      )
                        setReply('');
                    }}
                  >
                    <CheckCircle2 size={16} />
                    {t('رد وإغلاق التذكرة', 'Reply & resolve')}
                  </Button>
                </div>
              </form>
            </section>
          )}
        </div>
      ) : (
        <Empty icon={Headphones} title={t('لا توجد تذاكر في هذا القسم', 'No tickets here')} />
      )}
    </div>
  );
}

export function CertificatesManager() {
  const { t, v, data, date, num, lang } = useApp();
  const { save, busy } = useSave();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);

  const list = data.certificates.filter((c) =>
    trimSearch(`${c.name} ${c.title.ar} ${c.title.en} ${c.id}`).includes(trimSearch(q)),
  );

  return (
    <div className="stack gap-5">
      <section className="card p-4 between flex-wrap gap-3">
        <div className="row gap-3">
          <span className="ico yellow">
            <Award />
          </span>
          <div>
            <b className="text-sm">{t('إدارة الشهادات الصادرة', 'Issued certificates')}</b>
            <p className="sub">
              {num(data.certificates.length)} {t('شهادة موثّقة برمز QR', 'QR-verified certificates')}
            </p>
          </div>
        </div>
        <div className="row flex-wrap gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={!list.length}
            onClick={() =>
              exportCsv(
                [t('الرمز', 'Code'), t('الطالب', 'Student'), t('الكورس', 'Course'), t('التاريخ', 'Date')],
                list.map((c) => [c.id.slice(0, 8).toUpperCase(), c.name, v(c.title), c.date.slice(0, 10)]),
                'certificates.csv',
              )
            }
          >
            <Download size={15} />
            {t('تصدير CSV', 'Export CSV')}
          </Button>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus size={16} />
            {t('إصدار شهادة يدويًا', 'Issue certificate')}
          </Button>
        </div>
      </section>

      <label className="control row max-w-md">
        <Search size={18} className="text-muted" />
        <input
          type="search"
          className="outline-none w-full"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('ابحث باسم الطالب أو الكورس أو الرمز…', 'Search student, course or code…')}
        />
      </label>

      {list.length ? (
        <section className="card p-3">
          <DataTable head={[t('الرمز', 'ID'), t('الطالب', 'Student'), t('الكورس', 'Course'), t('تاريخ الإصدار', 'Issued'), t('الإجراءات', 'Actions')]}>
            {list.map((c) => (
              <tr key={c.id}>
                <td dir="ltr" className="font-mono text-xs font-bold">
                  #{c.id.slice(0, 8).toUpperCase()}
                </td>
                <td className="font-bold">{c.name}</td>
                <td>{v(c.title)}</td>
                <td>{date(c.date)}</td>
                <td>
                  <div className="row gap-1.5">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/certificate/${c.id}`} target="_blank">
                        <ExternalLink size={15} />
                        {t('عرض', 'View')}
                      </Link>
                    </Button>
                    <Confirm
                      label={t('إلغاء', 'Revoke')}
                      danger
                      disabled={busy}
                      onConfirm={() => save('revokeCert', { id: c.id }, t('تم إلغاء الشهادة', 'Certificate revoked'))}
                    >
                      {t('سيتم إلغاء الشهادة وتعطيل رابط التحقق الخاص بها.', 'This revokes the certificate and its verification link.')}
                    </Confirm>
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        </section>
      ) : (
        <Empty icon={Award} title={t('لا توجد شهادات مطابقة', 'No certificates found')} />
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={t('إصدار شهادة تقدير يدوية', 'Issue manual certificate')}>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            if (await save('issueCert', f, t('تم إصدار الشهادة بنجاح', 'Certificate issued'))) setOpen(false);
          }}
        >
          <label className="field">
            {t('الطالب', 'Student')}
            <select name="student" className="control" required>
              {data.students.map((s) => (
                <option key={s.id} value={s.id}>
                  {studentName(s, lang)}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            {t('الكورس', 'Course')}
            <select name="course" className="control" required>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {v(c.title)}
                </option>
              ))}
            </select>
          </label>
          <Button disabled={busy}>
            <Award size={17} />
            {t('إصدار الشهادة', 'Issue certificate')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
