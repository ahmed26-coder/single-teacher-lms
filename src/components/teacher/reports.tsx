'use client';
import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  CircleDollarSign,
  Download,
  Send,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useApp } from '../platform';
import { Button } from '../ui/button';
import { Avatar, Progress } from '../shared';
import { BoardHeading, DataTable, Stat } from '../dashboard';
import { avgScore, dateKey, lessons, pickCourse, points, progress, studentName } from '@/lib/model';
import { exportCsv } from '@/lib/utils';
import { useSave } from './tools';

export function Reports() {
  const { data, t, v, num, money, lang, grade } = useApp();
  const { save, busy } = useSave();
  const [now] = useState(() => Date.now());
  const cutoff = dateKey(new Date(now - 86400000 * 7));

  const paidOrders = data.orders.filter((o) => o.status === 'paid');
  const refundedOrders = data.orders.filter((o) => o.status === 'refunded');
  const totalRev = paidOrders.reduce((s, o) => s + o.price, 0);
  const totalRefund = refundedOrders.reduce((s, o) => s + o.price, 0);

  const allEnrollments = data.students.flatMap((s) =>
    s.courses.map((cid) => ({ s, c: pickCourse(data, cid) })).filter((x) => !!x.c),
  );
  const avgCompletion = allEnrollments.length
    ? Math.round(allEnrollments.reduce((acc, x) => acc + progress(x.c!, x.s), 0) / allEnrollments.length)
    : 0;

  const allResults = data.students.flatMap((s) => Object.values(s.results));
  const passRate = allResults.length
    ? Math.round((allResults.filter((r) => r.score >= 60).length * 100) / allResults.length)
    : 0;
  const avgQuiz = allResults.length
    ? Math.round(allResults.reduce((a, b) => a + b.score, 0) / allResults.length)
    : 0;

  const courseStats = data.courses.map((c) => {
    const enrolled = data.students.filter((s) => s.courses.includes(c.id));
    const rev = paidOrders
      .filter((o) => o.items.includes(c.id))
      .reduce((s, o) => s + Math.round(o.price / Math.max(1, o.items.length)), 0);
    const comp = enrolled.length
      ? Math.round(enrolled.reduce((s, u) => s + progress(c, u), 0) / enrolled.length)
      : 0;
    const cLessons = new Set(lessons(c).map((l) => l.id));
    const cScores = enrolled.flatMap((u) =>
      Object.entries(u.results)
        .filter(([lid]) => cLessons.has(lid))
        .map(([, r]) => r.score),
    );
    const quizAvg = cScores.length ? Math.round(cScores.reduce((a, b) => a + b, 0) / cScores.length) : 0;
    const certs = data.certificates.filter((a) => a.course === c.id).length;
    return { c, enrolled: enrolled.length, rev, comp, quizAvg, hasQuiz: cScores.length > 0, certs };
  });

  const atRisk = data.students
    .filter((s) => s.active)
    .map((s) => {
      const lastDay = [...s.days].sort().pop() || '';
      const inactive = !lastDay || lastDay < cutoff;
      const lowScore = Object.keys(s.results).length > 0 && avgScore(s) < 60;
      return { s, inactive, lowScore, lastDay, avg: avgScore(s) };
    })
    .filter((x) => x.inactive || x.lowScore);

  const topStudents = [...data.students].filter((s) => s.active).sort((a, b) => points(b) - points(a)).slice(0, 6);

  const exportCourses = () =>
    exportCsv(
      [t('الكورس', 'Course'), t('الصف', 'Year'), t('المشتركون', 'Enrolled'), t('الإيرادات', 'Revenue'), t('متوسط الإكمال %', 'Completion %'), t('متوسط الاختبارات %', 'Quiz avg %'), t('الشهادات', 'Certs')],
      courseStats.map((x) => [v(x.c.title), grade(x.c.grade), x.enrolled, x.rev, x.comp, x.hasQuiz ? x.quizAvg : '-', x.certs]),
      'courses-report.csv',
    );

  const exportGrades = () => {
    const rows: (string | number)[][] = [];
    for (const s of data.students) {
      for (const [lid, r] of Object.entries(s.results)) {
        const c = data.courses.find((x) => lessons(x).some((l) => l.id === lid));
        const l = c && lessons(c).find((x) => x.id === lid);
        rows.push([studentName(s, lang), grade(s.grade), c ? v(c.title) : '', l ? v(l.title) : lid, r.score, r.date.slice(0, 10)]);
      }
    }
    exportCsv([t('الطالب', 'Student'), t('الصف', 'Year'), t('الكورس', 'Course'), t('الدرس', 'Lesson'), t('الدرجة %', 'Score %'), t('التاريخ', 'Date')], rows, 'grades-report.csv');
  };

  const exportPayments = () =>
    exportCsv(
      [t('رقم الطلب', 'Order'), t('الطالب', 'Student'), t('الكورس', 'Course'), t('المبلغ', 'Amount'), t('الطريقة', 'Method'), t('الحالة', 'Status'), t('التاريخ', 'Date')],
      data.orders.map((o) => {
        const s = data.students.find((x) => x.id === o.student);
        const c = pickCourse(data, o.course);
        return [o.id.slice(0, 8), s ? studentName(s, lang) : o.student, c ? v(c.title) : o.course, o.price, o.method, o.status, o.date.slice(0, 10)];
      }),
      'payments-report.csv',
    );

  return (
    <div className="stack gap-6">
      {/* Export bar */}
      <section className="card p-4 between flex-wrap gap-3">
        <div>
          <b className="text-sm">{t('تصدير التقارير الجاهزة (CSV / Excel)', 'Export reports (CSV / Excel)')}</b>
          <p className="sub">{t('حمّل ملفات منظمة للطلاب والدرجات والكورسات والمدفوعات.', 'Download clean spreadsheets for your records.')}</p>
        </div>
        <div className="row flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={exportCourses}>
            <Download size={15} />
            {t('الكورسات', 'Courses')}
          </Button>
          <Button size="sm" variant="outline" onClick={exportGrades}>
            <Download size={15} />
            {t('الدرجات', 'Grades')}
          </Button>
          <Button size="sm" variant="outline" onClick={exportPayments}>
            <Download size={15} />
            {t('المدفوعات', 'Payments')}
          </Button>
        </div>
      </section>

      <div className="board-metrics">
        <Stat icon={CircleDollarSign} tone="green" label={t('صافي الإيرادات', 'Net revenue')} value={money(totalRev)} hint={`${t('مسترد:', 'Refunded:')} ${money(totalRefund)}`} />
        <Stat icon={TrendingUp} tone="blue" label={t('معدل الإكمال', 'Avg completion')} value={`${num(avgCompletion)}%`} />
        <Stat icon={CheckCircle2} tone="green" label={t('نسبة النجاح', 'Quiz pass rate')} value={`${num(passRate)}%`} hint={`${t('المتوسط:', 'Avg:')} ${num(avgQuiz)}%`} />
        <Stat icon={Award} tone="yellow" label={t('الشهادات', 'Certificates')} value={num(data.certificates.length)} />
      </div>

      {/* Course Performance Table */}
      <section className="card padded stack gap-4">
        <BoardHeading title={t('تقرير أداء الكورسات', 'Course performance report')} />
        <DataTable
          head={[
            t('الكورس', 'Course'),
            t('الصف', 'Year'),
            t('المشتركون', 'Enrolled'),
            t('الإيرادات', 'Revenue'),
            t('متوسط الإكمال', 'Completion'),
            t('متوسط الاختبارات', 'Quiz avg'),
            t('الشهادات', 'Certs'),
          ]}
        >
          {courseStats.map((x) => (
            <tr key={x.c.id}>
              <td className="font-bold">{v(x.c.title)}</td>
              <td>{grade(x.c.grade)}</td>
              <td>{num(x.enrolled)}</td>
              <td className="text-success font-bold">{money(x.rev)}</td>
              <td className="min-w-32">
                <div className="row gap-2">
                  <div className="flex-1">
                    <Progress value={x.comp} />
                  </div>
                  <span className="text-xs font-bold">{num(x.comp)}%</span>
                </div>
              </td>
              <td>{x.hasQuiz ? `${num(x.quizAvg)}%` : '—'}</td>
              <td>{num(x.certs)}</td>
            </tr>
          ))}
        </DataTable>
      </section>

      <div className="board-split">
        {/* At-Risk Students */}
        <section className="card padded stack gap-4">
          <h2 className="t3 row gap-2">
            <AlertTriangle className="text-ambertext" size={20} />
            {t('طلاب يحتاجون متابعة', 'Students needing attention')} ({num(atRisk.length)})
          </h2>
          {atRisk.length ? (
            atRisk.map(({ s, inactive, lowScore, avg }) => (
              <div key={s.id} className="between flex-wrap gap-3 border-t pt-3">
                <div className="row gap-3 min-w-0">
                  <Avatar id={s.avatar ?? 0} size={38} />
                  <div className="min-w-0">
                    <b className="text-sm block truncate">{studentName(s, lang)}</b>
                    <div className="row flex-wrap gap-1 mt-0.5">
                      {inactive && <span className="badge yellow text-[11px]">{t('غائب +٧ أيام', 'Inactive 7d+')}</span>}
                      {lowScore && (
                        <span className="badge red text-[11px]">
                          {t('متوسط', 'Avg')} {num(avg)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="soft"
                  disabled={busy}
                  onClick={() =>
                    void save(
                      'broadcast',
                      {
                        kind: 'message',
                        to: s.id,
                        title: t('متابعة من المدرس', 'Check-in from your teacher'),
                        content: t(
                          'أهلًا يا بطل! لاحظت إنك محتاج ترجع تراجع الدروس الأخيرة. لو في أي نقطة واقفة معاك ابعتلي في أي وقت وأنا معاك.',
                          'Hi! Checking in to encourage you to revisit your recent lessons. Message me anytime if you need help.',
                        ),
                      },
                      t('تم إرسال رسالة تحفيزية', 'Encouragement sent'),
                    )
                  }
                >
                  <Send size={15} />
                  {t('رسالة تحفيز', 'Nudge')}
                </Button>
              </div>
            ))
          ) : (
            <p className="sub">{t('ممتاز! كل الطلاب نشطون ودرجاتهم جيدة.', 'Great! All students are active and doing well.')}</p>
          )}
        </section>

        {/* Top Students */}
        <section className="card padded stack gap-3">
          <h2 className="t3 row gap-2">
            <Trophy className="text-award" size={20} />
            {t('أوائل المنصة', 'Top performers')}
          </h2>
          {topStudents.map((s, i) => (
            <div key={s.id} className="between border-t pt-3">
              <div className="row gap-3 min-w-0">
                <b className="w-5 text-center text-ambertext">{num(i + 1)}</b>
                <Avatar id={s.avatar ?? i} size={36} />
                <div className="min-w-0">
                  <b className="text-sm block truncate">{studentName(s, lang)}</b>
                  <p className="text-xs text-muted">
                    {grade(s.grade)} · {num(s.done.length)} {t('درس', 'lessons')}
                  </p>
                </div>
              </div>
              <span className="badge yellow">
                {num(points(s))} {t('نقطة', 'pts')}
              </span>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
