'use client';
import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Download,
  Mail,
  MessageCircle,
  MonitorX,
  Plus,
  Search,
  Send,
  Trash2,
  UserPlus,
  UserRound,
  UserX,
  UsersRound,
  Wallet,
} from 'lucide-react';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Modal } from '../ui/dialog';
import { DataTable, Stat } from '../dashboard';
import { Avatar, Empty, Progress } from '../shared';
import { ProfileFields } from '../auth';
import { OrderState, orderNo } from '../order-ui';
import { cn, exportCsv, trimSearch } from '@/lib/utils';
import { avgScore, lessons, pickCourse, points, progress, studentName } from '@/lib/model';
import { Confirm, SelectCourse, SelectGrade, Tabs, useSave } from './tools';

export function Students() {
  const { t, v, num, money, data, grade, lang, date } = useApp();
  const { busy, save } = useSave();
  const [q, setQ] = useState('');
  const [year, setYear] = useState(0);
  const [status, setStatus] = useState<'all' | 'active' | 'paused'>('all');
  const [courseFilter, setCourseFilter] = useState('');
  const [sort, setSort] = useState<'recent' | 'points' | 'done'>('recent');
  const [selected, setSelected] = useState('');
  const [profileTab, setProfileTab] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [enrollCid, setEnrollCid] = useState(data.courses[0]?.id || '');
  const [walletAmount, setWalletAmount] = useState('100');

  const list = data.students
    .filter(
      (s) =>
        (!year || s.grade === year) &&
        (status === 'all' || s.active === (status === 'active')) &&
        (!courseFilter || s.courses.includes(courseFilter)) &&
        trimSearch([s.name, s.login, s.en, s.parent, s.province].join(' ')).includes(trimSearch(q)),
    )
    .sort((a, b) =>
      sort === 'points'
        ? points(b) - points(a)
        : sort === 'done'
          ? b.done.length - a.done.length
          : b.joined.localeCompare(a.joined),
    );

  const person = data.students.find((s) => s.id === selected);
  const state = (ok: boolean) => (ok ? t('نشط', 'Active') : t('موقوف', 'Suspended'));
  const courses = data.courses.filter((c) => person?.courses.includes(c.id));
  const notEnrolled = data.courses.filter((c) => !person?.courses.includes(c.id));
  const personOrders = data.orders.filter((o) => o.student === person?.id);
  const activeCount = data.students.filter((s) => s.active).length;

  const exportData = () =>
    exportCsv(
      [
        t('الاسم', 'Name'),
        t('الحساب', 'Account'),
        t('ولي الأمر', 'Parent'),
        t('المحافظة', 'Area'),
        t('الصف', 'Year'),
        t('الحالة', 'Status'),
        t('الكورسات', 'Courses'),
        t('الدروس المكتملة', 'Lessons done'),
        t('متوسط الاختبارات %', 'Avg %'),
        t('المحفظة', 'Wallet'),
        t('النقاط', 'Points'),
        t('أيام الحضور', 'Attendance'),
      ],
      list.map((s) => [
        studentName(s, lang),
        s.login,
        s.parent,
        s.province,
        grade(s.grade),
        state(s.active),
        s.courses.length,
        s.done.length,
        avgScore(s),
        s.wallet,
        points(s),
        s.days.length,
      ]),
      'students.csv',
    );

  const wa = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    return `https://wa.me/${digits.startsWith('0') ? '2' + digits : digits}`;
  };

  return (
    <div className="stack gap-5">
      <div className="board-metrics">
        <Stat icon={UsersRound} label={t('إجمالي الطلاب', 'Total students')} value={num(data.students.length)} />
        <Stat icon={CheckCircle2} tone="green" label={t('طلاب نشطون', 'Active')} value={num(activeCount)} />
        <Stat icon={UserX} tone="red" label={t('حسابات موقوفة', 'Suspended')} value={num(data.students.length - activeCount)} />
        <Stat
          icon={Wallet}
          tone="blue"
          label={t('أرصدة المحافظ', 'Wallet balances')}
          value={money(data.students.reduce((s, u) => s + u.wallet, 0))}
        />
      </div>

      <section className="card padded stack gap-4">
        <div className="between flex-wrap gap-2">
          <div className="row font-bold">
            <UsersRound className="text-primary" size={20} />
            {t('دليل الطلاب', 'Student directory')} ({num(list.length)})
          </div>
          <div className="row flex-wrap gap-2">
            <Button size="sm" variant="outline" disabled={!list.length} onClick={() => setBulkOpen(true)}>
              <Mail size={16} />
              {t('رسالة جماعية', 'Bulk message')} ({num(list.length)})
            </Button>
            <Button size="sm" variant="outline" disabled={!list.length} onClick={exportData}>
              <Download size={16} />
              {t('تصدير CSV', 'Export CSV')}
            </Button>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              <UserPlus size={16} />
              {t('إضافة طالب', 'Add student')}
            </Button>
          </div>
        </div>

        <div className="stack gap-3">
          <label className="control row">
            <Search size={18} className="text-muted" />
            <input
              type="search"
              className="outline-none w-full"
              placeholder={t('ابحث بالاسم أو رقم الموبايل أو ولي الأمر أو المحافظة…', 'Search by name, phone, parent or area…')}
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            <SelectGrade id={year} set={setYear} all />
            <SelectCourse id={courseFilter} set={setCourseFilter} all />
            <select
              className="control"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'all' | 'active' | 'paused')}
              aria-label={t('الحالة', 'Status')}
            >
              <option value="all">{t('كل الحالات', 'All statuses')}</option>
              <option value="active">{t('نشط', 'Active')}</option>
              <option value="paused">{t('موقوف', 'Suspended')}</option>
            </select>
            <select
              className="control"
              value={sort}
              onChange={(e) => setSort(e.target.value as 'recent' | 'points' | 'done')}
              aria-label={t('الترتيب', 'Sort')}
            >
              <option value="recent">{t('الأحدث', 'Newest')}</option>
              <option value="points">{t('الأعلى نقاطًا', 'Top XP')}</option>
              <option value="done">{t('الأكثر إنجازًا', 'Most done')}</option>
            </select>
          </div>
        </div>

        {!list.length ? (
          <Empty title={t('لا يوجد طلاب بهذه البيانات', 'No matching students')} />
        ) : (
          <DataTable
            head={[
              t('الطالب', 'Student'),
              t('الصف', 'Year'),
              t('الكورسات', 'Courses'),
              t('التقدّم والنقاط', 'Progress & XP'),
              t('المحفظة', 'Wallet'),
              t('الحالة', 'Status'),
              t('الإجراءات', 'Actions'),
            ]}
          >
            {list.map((s) => (
              <tr key={s.id}>
                <td>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(s.id);
                      setProfileTab(0);
                    }}
                    className="row gap-2.5 text-start hover:text-primary"
                  >
                    <Avatar id={s.avatar ?? 0} size={36} />
                    <span>
                      <b className="block">{studentName(s, lang)}</b>
                      <small className="text-muted" dir="ltr">
                        {s.login}
                      </small>
                    </span>
                  </button>
                </td>
                <td>{grade(s.grade)}</td>
                <td>{num(s.courses.length)}</td>
                <td>
                  <span className="text-sm font-bold">
                    {num(s.done.length)} {t('درس', 'lessons')}
                  </span>
                  <small className="block text-muted">
                    {num(points(s))} {t('نقطة', 'XP')}
                    {Object.keys(s.results).length > 0 && ` · ${num(avgScore(s))}%`}
                  </small>
                </td>
                <td className="font-bold text-primary">{money(s.wallet)}</td>
                <td>
                  <span className={'badge ' + (s.active ? 'green' : 'red')}>{state(s.active)}</span>
                </td>
                <td>
                  <div className="row gap-1.5">
                    <Button
                      size="sm"
                      variant="soft"
                      onClick={() => {
                        setSelected(s.id);
                        setProfileTab(0);
                      }}
                    >
                      <UserRound size={15} />
                      {t('إدارة', 'Manage')}
                    </Button>
                    <Confirm
                      danger={s.active}
                      label={s.active ? t('إيقاف', 'Suspend') : t('تفعيل', 'Activate')}
                      onConfirm={() => save('active', { id: s.id })}
                    >
                      {s.active
                        ? t(
                            'سيتم إنهاء جلسة الطالب ومنع دخوله حتى إعادة التفعيل.',
                            'End this student’s session and block access until reactivation?',
                          )
                        : t('السماح للطالب بتسجيل الدخول مجددًا؟', 'Allow the student to sign in again?')}
                    </Confirm>
                  </div>
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </section>

      {/* Rich Tabbed Student Profile Modal */}
      <Modal
        open={!!person}
        onClose={() => setSelected('')}
        title={person ? studentName(person, lang) : ''}
        className="max-w-[680px] !w-[94vw]"
        sheet
      >
        {person && (
          <div className="stack gap-4">
            <Tabs
              selected={profileTab}
              onSelect={setProfileTab}
              items={[
                t('نظرة عامة', 'Overview'),
                t('الكورسات', 'Courses'),
                t('الدرجات', 'Grades'),
                t('المحفظة', 'Wallet'),
                t('مراسلة', 'Message'),
              ]}
            />

            {profileTab === 0 && (
              <div className="stack gap-4">
                <div className="bg-panel p-4 rounded-xl grid sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-muted block text-xs">{t('الصف والمحافظة', 'Year & area')}</span>
                    <b>
                      {grade(person.grade)} · {person.province}
                    </b>
                  </div>
                  <div>
                    <span className="text-muted block text-xs">{t('تاريخ الانضمام', 'Joined')}</span>
                    <b>{date(person.joined)}</b>
                  </div>
                  <div>
                    <span className="text-muted block text-xs">{t('رقم الطالب', 'Student number')}</span>
                    <b dir="ltr">{person.studentNo || '—'}</b>
                  </div>
                  <div>
                    <span className="text-muted block text-xs">{t('حساب الطالب', 'Account')}</span>
                    <b dir="ltr">{person.login}</b>
                  </div>
                  <div>
                    <span className="text-muted block text-xs">{t('رقم ولي الأمر', 'Parent phone')}</span>
                    <b dir="ltr">{person.parent}</b>
                  </div>
                  <div>
                    <span className="text-muted block text-xs">{t('الحضور والنقاط', 'Attendance & XP')}</span>
                    <b>
                      {num(person.days.length)} {t('يوم', 'days')} · {num(points(person))} {t('نقطة', 'XP')}
                    </b>
                  </div>
                  <div>
                    <span className="text-muted block text-xs">{t('رصيد المحفظة', 'Wallet')}</span>
                    <b className="text-primary">{money(person.wallet)}</b>
                  </div>
                </div>
                <div className="row flex-wrap gap-2">
                  {/^[+]?[0-9]{8,15}$/.test(person.login) && (
                    <Button size="sm" variant="outline" asChild>
                      <a href={wa(person.login)} target="_blank" rel="noreferrer">
                        <MessageCircle size={16} />
                        {t('واتساب الطالب', 'WhatsApp student')}
                      </a>
                    </Button>
                  )}
                  <Button size="sm" variant="outline" asChild>
                    <a href={wa(person.parent)} target="_blank" rel="noreferrer">
                      <MessageCircle size={16} />
                      {t('واتساب ولي الأمر', 'WhatsApp parent')}
                    </a>
                  </Button>
                  <Button
                    size="sm"
                    variant="soft"
                    disabled={busy}
                    onClick={() =>
                      void save(
                        'resetDevice',
                        { id: person.id },
                        t('تم فك ربط الجهاز وإنهاء الجلسات النشطة', 'Active sessions cleared'),
                      )
                    }
                  >
                    <MonitorX size={16} />
                    {t('فك ربط الجهاز', 'Reset device')}
                  </Button>
                </div>
              </div>
            )}

            {profileTab === 1 && (
              <div className="stack gap-4">
                {notEnrolled.length > 0 && (
                  <div className="row flex-wrap gap-2 p-3 rounded-xl bg-wash">
                    <select
                      className="control flex-1 min-w-44"
                      value={notEnrolled.some((c) => c.id === enrollCid) ? enrollCid : notEnrolled[0].id}
                      onChange={(e) => setEnrollCid(e.target.value)}
                    >
                      {notEnrolled.map((c) => (
                        <option key={c.id} value={c.id}>
                          {v(c.title)}
                        </option>
                      ))}
                    </select>
                    <Button
                      size="sm"
                      disabled={busy}
                      onClick={() =>
                        void save(
                          'enrollStudent',
                          {
                            student: person.id,
                            course: notEnrolled.some((c) => c.id === enrollCid) ? enrollCid : notEnrolled[0].id,
                            op: 'add',
                          },
                          t('تم تفعيل الكورس للطالب', 'Course activated'),
                        )
                      }
                    >
                      <Plus size={16} />
                      {t('تفعيل يدوي', 'Enroll')}
                    </Button>
                  </div>
                )}
                {courses.length ? (
                  courses.map((c) => {
                    const hasCert = data.certificates.some((a) => a.student === person.id && a.course === c.id);
                    return (
                      <div key={c.id} className="stack gap-2 p-3 rounded-xl border">
                        <div className="between gap-2 flex-wrap">
                          <b className="text-sm">{v(c.title)}</b>
                          <span className="text-primary font-bold text-sm">{num(progress(c, person))}%</span>
                        </div>
                        <Progress value={progress(c, person)} />
                        <div className="row flex-wrap gap-2 pt-1">
                          {!hasCert && (
                            <Button
                              size="sm"
                              variant="soft"
                              disabled={busy}
                              onClick={() =>
                                void save(
                                  'issueCert',
                                  { student: person.id, course: c.id },
                                  t('تم إصدار الشهادة', 'Certificate issued'),
                                )
                              }
                            >
                              <Award size={15} />
                              {t('منح شهادة', 'Issue cert')}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-danger"
                            disabled={busy}
                            onClick={() =>
                              void save(
                                'enrollStudent',
                                { student: person.id, course: c.id, op: 'remove' },
                                t('تم إلغاء الاشتراك', 'Enrollment removed'),
                              )
                            }
                          >
                            <Trash2 size={15} />
                            {t('إلغاء الاشتراك', 'Unenroll')}
                          </Button>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="sub">{t('الطالب غير مشترك في أي كورس بعد.', 'No enrollments yet.')}</p>
                )}
              </div>
            )}

            {profileTab === 2 && (
              <div className="stack gap-2">
                {Object.entries(person.results).length ? (
                  Object.entries(person.results).map(([id, score]) => {
                    const c = data.courses.find((x) => lessons(x).some((l) => l.id === id));
                    const l = c && lessons(c).find((x) => x.id === id);
                    return (
                      <div className="between p-3 rounded-xl bg-panel text-sm" key={id}>
                        <div>
                          <b className="block">{l ? v(l.title) : id}</b>
                          <small className="text-muted">{c && v(c.title)} · {date(score.date)}</small>
                        </div>
                        <span className={cn('badge', score.score >= 60 ? 'green' : 'red')}>{num(score.score)}%</span>
                      </div>
                    );
                  })
                ) : (
                  <p className="sub">{t('لم يؤدِّ الطالب اختبارات بعد.', 'No quiz attempts yet.')}</p>
                )}
              </div>
            )}

            {profileTab === 3 && (
              <div className="stack gap-4">
                <div className="between p-4 rounded-xl bg-wash">
                  <span className="text-sm font-bold">{t('الرصيد الحالي', 'Current balance')}</span>
                  <b className="text-2xl text-primary">{money(person.wallet)}</b>
                </div>
                <div className="row flex-wrap gap-2">
                  <input
                    className="control flex-1 min-w-28"
                    type="number"
                    dir="ltr"
                    min={1}
                    max={100000}
                    value={walletAmount}
                    onChange={(e) => setWalletAmount(e.target.value)}
                  />
                  <Button
                    size="sm"
                    disabled={busy}
                    onClick={() =>
                      void save(
                        'walletAdjust',
                        { student: person.id, delta: Math.abs(Number(walletAmount) || 0) },
                        t('تم شحن المحفظة', 'Wallet credited'),
                      )
                    }
                  >
                    + {t('إضافة رصيد', 'Credit')}
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busy || person.wallet <= 0}
                    onClick={() =>
                      void save(
                        'walletAdjust',
                        { student: person.id, delta: -Math.abs(Number(walletAmount) || 0) },
                        t('تم خصم الرصيد', 'Wallet debited'),
                      )
                    }
                  >
                    − {t('خصم', 'Debit')}
                  </Button>
                </div>
                {personOrders.length > 0 && (
                  <div className="stack gap-2">
                    <b className="text-sm">{t('سجل طلبات الطالب', 'Order history')}</b>
                    {personOrders.map((o) => {
                      const c = pickCourse(data, o.course);
                      return (
                        <div key={o.id} className="between text-xs p-2.5 rounded-xl bg-panel">
                          <span>
                            #{orderNo(o)} · {c && v(c.title)}
                          </span>
                          <span className="row gap-2">
                            <b>{money(o.price)}</b>
                            <OrderState status={o.status} />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {profileTab === 4 && (
              <form
                className="stack"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  if (
                    await save(
                      'broadcast',
                      {
                        kind: 'message',
                        to: person.id,
                        title: new FormData(form).get('title'),
                        content: new FormData(form).get('content'),
                      },
                      t('تم إرسال الرسالة', 'Message sent'),
                    )
                  )
                    form.reset();
                }}
              >
                <input
                  className="control"
                  name="title"
                  maxLength={120}
                  placeholder={t('عنوان الرسالة (اختياري)', 'Subject (optional)')}
                />
                <textarea
                  required
                  className="control"
                  name="content"
                  rows={4}
                  maxLength={1200}
                  placeholder={t('اكتب رسالة خاصة للطالب…', 'Write a private message…')}
                />
                <Button disabled={busy}>
                  <Send size={16} />
                  {t('إرسال الرسالة', 'Send message')}
                </Button>
              </form>
            )}
          </div>
        )}
      </Modal>

      {/* Add Student Modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title={t('إضافة طالب جديد', 'Add new student')} sheet>
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = Object.fromEntries(new FormData(e.currentTarget));
            if (await save('addStudent', f, t('تمت إضافة الطالب', 'Student added'))) setAddOpen(false);
          }}
        >
          <ProfileFields />
          <label className="field">
            {t('رقم موبايل الطالب أو البريد', 'Student phone or email')}
            <input name="login" className="control" dir="ltr" required minLength={5} maxLength={120} />
          </label>
          <label className="field">
            {t('تفعيل كورس مباشرة (اختياري)', 'Enroll in course (optional)')}
            <select name="course" className="control" defaultValue="">
              <option value="">{t('بدون كورس حاليًا', 'None for now')}</option>
              {data.courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {v(c.title)}
                </option>
              ))}
            </select>
          </label>
          <Button disabled={busy}>
            <UserPlus size={17} />
            {t('حفظ الطالب', 'Save student')}
          </Button>
        </form>
      </Modal>

      {/* Bulk Message Modal */}
      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title={`${t('رسالة جماعية إلى', 'Message')} ${num(list.length)} ${t('طالب', 'students')}`}
      >
        <form
          className="stack"
          onSubmit={async (e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            if (
              await save(
                'broadcast',
                {
                  kind: 'message',
                  recipients: list.map((s) => s.id),
                  title: f.get('title'),
                  content: f.get('content'),
                },
                t('تم إرسال الرسالة للطلاب المحددين', 'Bulk message sent'),
              )
            )
              setBulkOpen(false);
          }}
        >
          <p className="sub">
            {t(
              'ستصل الرسالة لكل الطلاب الظاهرين في القائمة الحالية حسب الفلاتر المختارة.',
              'This message will be sent to all students matching your current filters.',
            )}
          </p>
          <input name="title" className="control" required maxLength={120} placeholder={t('عنوان الرسالة', 'Subject')} />
          <textarea
            name="content"
            className="control"
            rows={4}
            required
            maxLength={2000}
            placeholder={t('نص الرسالة…', 'Message body…')}
          />
          <Button disabled={busy}>
            <Send size={17} />
            {t('إرسال للجميع', 'Send to all')}
          </Button>
        </form>
      </Modal>
    </div>
  );
}
