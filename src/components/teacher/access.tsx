'use client';
import Image from 'next/image';
import { useState } from 'react';
import {
  Banknote, BadgeCheck, CalendarDays, Check, ChevronDown, CircleAlert, Clock3, HandCoins,
  History, LoaderCircle, Mail, PencilLine, Plus, Search, ShieldCheck, Trash2, UserCheck, Users,
  Wallet, X,
} from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from '../platform';
import { Avatar } from '../shared';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { DataTable, Stat } from '../dashboard';
import { currentMonth, dueAmount, fullyPaid, netSalary, PAYROLL_LABELS, payrollMonth, payrollTotals, validMonth } from '@/lib/payroll';
import { studentName } from '@/lib/model';
import { cn, exportCsv, trimSearch } from '@/lib/utils';

const money = (value: number) => `${value.toLocaleString('en-US')} EGP`;

type DirectoryAccount = { id: string; name: string; login: string; grade: number; active: boolean; avatar: number };

export function Access() {
  const { t, v, data, num, lang, grade, date, act: run } = useApp();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | 'active' | 'paused'>('all');
  const [month, setMonth] = useState(currentMonth());
  const [openPromote, setOpenPromote] = useState(false);
  const [candidateId, setCandidateId] = useState('');
  const [salaryId, setSalaryId] = useState('');
  const [payId, setPayId] = useState('');
  const [historyId, setHistoryId] = useState('');
  const [saving, setSaving] = useState(false);

  const staff = data.assistants.filter((a) => status === 'all' || (status === 'active') === a.active);
  const term = trimSearch(search);
  const directory: DirectoryAccount[] = data.students
    .filter((s) => s.id !== 'demo' && !s.id.startsWith('student'))
    .map((s) => ({ id: s.id, name: studentName(s, lang), login: s.login, grade: s.grade, active: s.active, avatar: s.avatar }));
  const results = directory.filter(
    (a) =>
      (!term || trimSearch(`${a.name} ${a.login}`).includes(term)) &&
      (status === 'all' || (status === 'active') === a.active),
  );
  const current = data.assistants.find((a) => a.id === salaryId);
  const totals = payrollTotals(data.assistants, month);

  const act = async (input: Record<string, unknown>, message: string) => {
    setSaving(true);
    const ok = !!(await run('staff', input));
    setSaving(false);
    if (ok) toast.success(message);
    return ok;
  };

  return (
    <div className="stack gap-5">
      <section className="payroll-summary">
        <div className="payroll-summary-head"><div className="row gap-2"><span className="ico"><Wallet size={22} /></span><div><b>{t('إجمالي رواتب المساعدين', 'Total assistant payroll')}</b><p className="sub">{t('ملخّص مالي شهر', 'Monthly summary for')} {month}</p></div></div>
          <label className="payroll-month"><CalendarDays size={15} /><input type="month" aria-label={t('شهر الرواتب', 'Payroll month')} value={month} max={currentMonth()} onChange={(e) => { if (validMonth(e.target.value)) setMonth(e.target.value); }} /></label>
        </div>
        <div className="payroll-summary-grid">
          <div><span>{v(PAYROLL_LABELS.base)}</span><b>{money(totals.base)}</b></div>
          <div><span>{v(PAYROLL_LABELS.bonus)}</span><b className="text-success">{money(totals.bonus)}</b></div>
          <div><span>{v(PAYROLL_LABELS.deductions)}</span><b className="text-danger">{money(totals.deductions)}</b></div>
          <div><span>{v(PAYROLL_LABELS.late)}</span><b className="text-danger">{money(totals.late)}</b></div>
          <div><span>{v(PAYROLL_LABELS.paid)}</span><b>{money(totals.paid)}</b></div>
          <div className="payroll-net"><span>{t('صافي الرواتب المستحق', 'Net payroll due')}</span><b>{money(totals.net)}</b></div>
          <div><span>{t('المتبقي بعد المدفوع', 'Remaining after payments')}</span><b className="text-primary">{money(totals.due)}</b></div>
        </div>
        <div className="payroll-summary-foot"><ShieldCheck size={16} />{t('البيانات المالية للمساعدين مرئية للمعلم فقط، ولا تُعرض في لوحة المساعد.', 'Assistant payroll is visible to the teacher only.')}
          <span className="ms-auto">{num(totals.staff)} {t('مساعد في هذا الشهر', 'staff this month')}</span></div>
      </section>

      <section className="card payroll-staff">
        <div className="between flex-wrap gap-2">
          <h2 className="t3">{t('المساعدون الحاليون', 'Current assistants')} ({data.assistants.length})</h2>
          <Button size="sm" onClick={() => { setCandidateId(''); setOpenPromote(true); }}>
            <Plus size={16} />{t('ترقية حساب إلى مساعد', 'Promote account')}
          </Button>
        </div>
        <div className="payroll-cards">
          {data.assistants.map((a) => {
            const net = netSalary(a.pay);
            return (
              <article key={a.id} className={cn('payroll-card', !a.active && 'is-paused')}>
                <div className="payroll-card-head">
                  <Avatar id={2} size={46} />
                  <div className="min-w-0">
                    <b>{a.name}</b>
                    <p dir="ltr">{a.contact}</p>
                  </div>
                  <span className={a.active ? 'badge green' : 'badge red'}>
                    {a.active ? t('نشط', 'Active') : t('موقوف', 'Paused')}
                  </span>
                </div>
                <div className="payroll-card-grid">
                  <div><span>{t('الراتب الأساسي', 'Base')}</span><b>{money(a.pay.base)}</b></div>
                  <div><span>{t('الخصم + التأخير', 'Deductions')}</span><b className="text-danger">{money(a.pay.deductions + a.pay.late)}</b></div>
                  <div><span>{t('المكافأة', 'Bonus')}</span><b className="text-success">{money(a.pay.bonus)}</b></div>
                  <div><span>{t('الصافي', 'Net')}</span><b className="text-primary">{money(net)}</b></div>
                </div>
                <div className="payroll-paid">
                  <div className="between text-xs">
                    <span>{t('المدفوع', 'Paid')}</span>
                    <b>{money(Math.min(a.pay.paid, net))} / {money(net)}</b>
                  </div>
                  <div className="meter"><span style={{ width: `${net ? Math.min(100, (a.pay.paid * 100) / net) : 100}%` }} /></div>
                </div>
                <div className="row flex-wrap gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => setSalaryId(a.id)}><PencilLine size={14} />{t('الراتب والخصم', 'Salary')}</Button>
                  <Button size="sm" variant="soft" disabled={!a.active || fullyPaid(a.pay)} onClick={() => setPayId(a.id)}><HandCoins size={15} />{t('صرف راتب', 'Pay salary')}</Button>
                  <Button size="sm" variant="ghost" onClick={() => setHistoryId(a.id)}><History size={15} />{t('السجل', 'History')}</Button>
                  <Button size="sm" variant="ghost" onClick={() => void act({ op: 'update', id: a.id, active: !a.active }, a.active ? t('تم إيقاف الحساب', 'Assistant paused') : t('تم تفعيل الحساب', 'Assistant activated'))}>
                    {a.active ? t('إيقاف', 'Pause') : t('تفعيل', 'Activate')}
                  </Button>
                  <Button size="icon" variant="ghost" className="text-danger" aria-label={t('إزالة من المساعدين', 'Remove assistant')} onClick={() => void act({ op: 'remove', id: a.id }, t('أُزيل من المساعدين', 'Removed from assistants'))}><Trash2 size={15} /></Button>
                </div>
              </article>
            );
          })}
          {!data.assistants.length && <p className="sub">{t('لم تتم ترقية أي حساب بعد.', 'No accounts promoted yet.')}</p>}
        </div>
      </section>

      <section className="card payroll-directory">
        <div className="between flex-wrap gap-3"><h2 className="t3">{t('كل الحسابات المسجّلة', 'All registered accounts')}</h2>
          <label className="control row max-w-full sm:max-w-80"><Search size={16} /><input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('ابحث بالاسم أو الإيميل…', 'Search name or email…')} /></label>
          <div className="tabs"><button type="button" className={cn('tab text-sm', status === 'all' && 'active')} onClick={() => setStatus('all')}>{t('الكل', 'All')}</button><button type="button" className={cn('tab text-sm', status === 'active' && 'active')} onClick={() => setStatus('active')}>{t('نشط', 'Active')}</button><button type="button" className={cn('tab text-sm', status === 'paused' && 'active')} onClick={() => setStatus('paused')}>{t('موقوف', 'Paused')}</button></div>
        </div>
        <div className="contain-x"><table className="table"><thead><tr><th>{t('الطالب / الحساب', 'Person')}</th><th>{t('البريد الإلكتروني', 'Email')}</th><th>{t('الصف', 'Year')}</th><th>{t('الحالة', 'Status')}</th><th>{t('الدور', 'Role')}</th><th>{t('إجراء', 'Action')}</th></tr></thead><tbody>
          {results.map((a) => { const isStaff = data.assistants.some((x) => x.accountId === a.id); return <tr key={a.id}><td><span className="row gap-2"><Avatar id={a.avatar} size={32} /><b>{a.name}</b></span></td><td dir="ltr">{a.login}</td><td>{grade(a.grade)}</td><td>{a.active ? t('نشط', 'Active') : t('موقوف', 'Suspended')}</td><td>{isStaff ? <span className="badge green"><UserCheck size={13} />{t('مساعد', 'Assistant')}</span> : <span className="badge">{t('طالب', 'Student')}</span>}</td><td>{isStaff ? <span className="row text-sm text-success"><Check size={15} />{t('معيّن بالفعل', 'Already staff')}</span> : <Button size="sm" variant="soft" disabled={!!data.assistants.find((x) => x.contact.toLowerCase() === a.login.toLowerCase())} onClick={() => { setCandidateId(a.id); setOpenPromote(true); }}><UserCheck size={14} />{t('تعيين مساعد', 'Make assistant')}</Button>}</td></tr>; })}
        </tbody></table>{!results.length && <p className="sub p-4">{t('لا توجد حسابات مطابقة للبحث.', 'No accounts match your search.')}</p>}</div>
        <p className="sub">{t('يُعرض هنا كل حساب مسجّل بالبريد الإلكتروني أو رقم الموبايل. ترقية الحساب تمنحه صلاحيات لوحة المعلم بدون صفحة المساعدين والرواتب.', 'Every registered email or mobile account appears here. Promotion grants the teacher dashboard except staff & payroll.')}</p>
      </section>

      <Modal open={openPromote} onClose={() => setOpenPromote(false)} title={t('تعيين حساب كمساعد', 'Promote account to assistant')}>
        <form className="stack" onSubmit={async (e) => { e.preventDefault(); if (await act({ op: 'promote', accountId: candidateId, permissions: { grading: true, moderation: true, support: true, students: true } }, t('تم تعيين المساعد', 'Assistant promoted'))) setOpenPromote(false); }}>
          <p className="sub">{t('اختر الحساب الذي تريد ترقيته. سيحتفظ بحسابه وكلمة مروره وسيصبح مساعدًا.', 'Choose an account to promote. It keeps its credentials and becomes an assistant.')}</p>
          <label className="field">{t('الحساب', 'Account')}<select className="control" required value={candidateId} onChange={(e) => setCandidateId(e.target.value)}><option value="">{t('اختر من الحسابات المسجّلة', 'Choose registered account')}</option>{directory.filter((a) => !data.assistants.some((x) => x.accountId === a.id)).map((a) => <option key={a.id} value={a.id}>{a.name} — {a.login}</option>)}</select></label>
          <label className="check"><input type="checkbox" defaultChecked />{t('منح صلاحيات إدارة الكورسات والاختبارات والطلاب', 'Allow course, exam and student management')}</label>
          <Button disabled={saving || !candidateId}><UserCheck size={16} />{t('تعيين كمساعد', 'Promote to assistant')}</Button>
        </form>
      </Modal>

      <Modal open={!!current} onClose={() => setSalaryId('')} title={current ? t('إدارة راتب', 'Payroll for') + ' ' + current.name : ''}>
        {current && <form className="stack" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await act({ op: 'salary', id: current.id, base: f.get('base'), deductions: f.get('deductions'), late: f.get('late'), bonus: f.get('bonus'), note: f.get('note'), month: f.get('month') }, t('تم حفظ الراتب', 'Salary saved'))) setSalaryId(''); }}>
          <div className="two-cols"><label className="field">{t('شهر الاستحقاق', 'Payroll month')}<input className="control" name="month" type="month" defaultValue={current.pay.month} max={currentMonth()} required /></label><label className="field">{t('الراتب الأساسي (ج.م)', 'Base salary (EGP)')}<input className="control" name="base" type="number" min={0} required defaultValue={current.pay.base} /></label>
            <label className="field">{t('الخصم الثابت (ج.م)', 'Fixed deduction (EGP)')}<input className="control" name="deductions" type="number" min={0} required defaultValue={current.pay.deductions} /></label><label className="field">{t('خصم التأخير (ج.م)', 'Lateness deduction (EGP)')}<input className="control" name="late" type="number" min={0} required defaultValue={current.pay.late} /></label>
            <label className="field">{t('المكافأة (ج.م)', 'Bonus (EGP)')}<input className="control" name="bonus" type="number" min={0} required defaultValue={current.pay.bonus} /></label><label className="field">{t('ملاحظة عن الخصم أو التأخير', 'Deduction / lateness note')}<input className="control" name="note" maxLength={400} defaultValue={current.pay.note} /></label></div>
          <p className="sub">{t('صافي الراتب = الأساسي + المكافأة − الخصم − التأخير. لا يمكن أن يتجاوز الخصم والتأخير صافي الراتب.', 'Net salary = base + bonus − deductions − lateness. Deductions cannot exceed net salary.')}</p>
          <Button disabled={saving}><Banknote size={16} />{t('حفظ بيانات الراتب', 'Save salary')}</Button>
        </form>}
      </Modal>

      <Modal open={!!payId} onClose={() => setPayId('')} title={t('صرف راتب', 'Pay salary')}>
        {payId && (() => { const a = data.assistants.find((x) => x.id === payId)!; const due = dueAmount(a.pay); return <form className="stack" onSubmit={async (e) => { e.preventDefault(); const f = new FormData(e.currentTarget); if (await act({ op: 'pay', id: a.id, amount: f.get('amount'), note: f.get('note'), month: a.pay.month }, t('تم تسجيل الدفعة', 'Payment recorded'))) setPayId(''); }}>
          <div className="payroll-due"><span>{t('المتبقي على', 'Remaining for')} {a.name}</span><b>{money(due)}</b></div>
          <label className="field">{t('مبلغ الدفعة (ج.م)', 'Payment amount (EGP)')}<input className="control" name="amount" type="number" required min={1} max={due || 1} step="0.01" defaultValue={due || ''} /></label>
          <label className="field">{t('ملاحظة الدفعة', 'Payment note')}<input className="control" name="note" maxLength={400} placeholder={t('مثال: دفعة أولى، سلفة…', 'e.g. first installment, advance…')} /></label>
          <Button disabled={saving || due <= 0}><HandCoins size={16} />{t('تأكيد الصرف', 'Confirm payment')}</Button>
        </form>; })()}
      </Modal>

      <Modal
        open={!!historyId}
        onClose={() => setHistoryId('')}
        title={t('سجل دفعات الراتب', 'Salary payment history')}
        className="max-w-[700px] !w-[94vw]"
      >
        {historyId &&
          (() => {
            const a = data.assistants.find((x) => x.id === historyId);
            if (!a) return null;
            return (
              <div className="stack gap-3">
                <div className="between"><b>{a.name}</b><span className="badge">{a.pay.month}</span></div>
                {a.payroll.length ? (
                  a.payroll.map((entry) => (
                    <div key={entry.id} className="payroll-entry">
                      <div>
                        <b>{money(entry.paid)}</b>
                        <p className="sub">{date(entry.date, true)} · {entry.author}</p>
                        {entry.note && <p className="text-sm">{entry.note}</p>}
                      </div>
                      <div className="row">
                        <Button size="icon" variant="ghost" aria-label={t('تعديل الدفعة', 'Edit payment')} onClick={() => { setPayId(a.id); setHistoryId(''); }}><PencilLine size={15} /></Button>
                        <Button size="icon" variant="ghost" className="text-danger" aria-label={t('حذف الدفعة', 'Delete payment')} onClick={() => void act({ op: 'payrollRemove', id: a.id, entryId: entry.id }, t('حُذفت الدفعة', 'Payment removed'))}><Trash2 size={15} /></Button>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="sub">{t('لا توجد دفعات مسجلة لهذا الشهر.', 'No payments recorded this month.')}</p>
                )}
                <Button variant="outline" size="sm" className="self-start" onClick={() => exportCsv([t('التاريخ', 'Date'), t('المبلغ', 'Amount'), t('الملاحظة', 'Note'), t('المسجل بواسطة', 'Recorded by')], a.payroll.map((e) => [e.date, e.paid, e.note || '', e.author]), `payroll-${a.contact}.csv`)}><Banknote size={15} />{t('تصدير السجل CSV', 'Export CSV')}</Button>
              </div>
            );
          })()}
      </Modal>
    </div>
  );
}
