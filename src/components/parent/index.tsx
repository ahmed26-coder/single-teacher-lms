'use client';
import { useState, type ReactNode } from 'react';
import {
  ArrowLeft,
  Award,
  BellRing,
  BookOpen,
  CalendarCheck2,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronLeft,
  CircleCheck,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  FileCheck2,
  FileText,
  Flame,
  GraduationCap,
  Hourglass,
  Info,
  LayoutDashboard,
  LockKeyhole,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import { useApp } from '../platform';
import { Avatar, Empty, Progress, ReviewGate } from '../shared';
import { Button } from '../ui/button';
import { ActivityHeatmap, ProgressRing } from '../dashboard';
import {
  parentReport,
  HOMEWORK_STATUS,
  ASSESSMENT_STATUS,
  scoreGrade,
  type ParentHomework,
  type ParentAssessment,
  type HomeworkStatus,
  type AssessmentStatus,
} from '@/lib/parent';
import { lessons, streak, studentName, type Student } from '@/lib/model';
import { cn } from '@/lib/utils';
import './parent.css';

type Tab = 'overview' | 'courses' | 'homework' | 'assessments' | 'attendance';
type Report = ReturnType<typeof parentReport>;
type AssessmentFilter = 'all' | AssessmentStatus | 'failed';

export function ParentPortal() {
  const { data, me } = useApp();
  if (data.role !== 'parent' || !me) return <ReviewGate role="parent" />;
  return <ParentWorkspace child={me} />;
}

function ParentWorkspace({ child }: { child: Student }) {
  const { data, t, v, num, lang, grade, date, refresh } = useApp();
  const [tab, setTab] = useState<Tab>('overview');
  const [courseId, setCourseId] = useState('');
  const [hwFilter, setHwFilter] = useState<'all' | HomeworkStatus>('all');
  const [examFilter, setExamFilter] = useState<AssessmentFilter>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | 'exam' | 'quiz'>('all');
  const [refreshing, setRefreshing] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const report = parentReport(data, child, now, courseId);
  const allCourses = data.courses.filter((c) => child.courses.includes(c.id));
  const fullName = studentName(child, lang);

  const changeTab = (next: Tab) => {
    setTab(next);
    requestAnimationFrame(() =>
      document.getElementById('parent-sections')?.scrollIntoView({ block: 'start', behavior: 'smooth' }),
    );
  };
  const openHomework = (filter: 'all' | HomeworkStatus = 'all') => {
    setHwFilter(filter);
    changeTab('homework');
  };
  const openAssessments = (filter: AssessmentFilter = 'all') => {
    setExamFilter(filter);
    changeTab('assessments');
  };

  const tabs: { id: Tab; label: string; icon: LucideIcon; count?: number }[] = [
    { id: 'overview', label: t('نظرة عامة', 'Overview'), icon: LayoutDashboard },
    { id: 'courses', label: t('الكورسات', 'Courses'), icon: BookOpen, count: report.courses.length },
    {
      id: 'homework',
      label: t('الواجبات والتقديرات', 'Homework & grades'),
      icon: FileCheck2,
      count: report.homeworkDue,
    },
    { id: 'assessments', label: t('الاختبارات والنتائج', 'Tests & results'), icon: ClipboardList },
    { id: 'attendance', label: t('الحضور والنشاط', 'Attendance'), icon: CalendarCheck2 },
  ];

  return (
    <main className="page parent-page">
      <div className="wrap parent-wrap stack gap-6">
        <header className="between flex-wrap gap-3 parent-header">
          <div>
            <div className="row text-sm text-muted mb-1">
              <ShieldCheck size={16} className="text-primary" />
              {t('مساحة الأسرة', 'Family portal')}
              <ChevronLeft className="mirror" size={14} />
              <span>{t('متابعة الطالب', 'Student progress')}</span>
            </div>
            <h1 className="t1">{t('متابعة ولي الأمر', 'Parent overview')}</h1>
            <p className="sub mt-1">
              {t(
                'كل تفاصيل رحلة ابنك التعليمية في مكان واحد، بمتابعة فقط دون تعديل.',
                'Your child’s learning journey in one place. Read-only, up-to-date insights.',
              )}
            </p>
          </div>
          <div className="row flex-wrap gap-2">
            <span className="badge green">
              <ShieldCheck size={14} />
              {t('متابعة فقط', 'Read-only')}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={refreshing}
              onClick={async () => {
                setRefreshing(true);
                try {
                  await refresh();
                  setNow(Date.now());
                } finally {
                  setRefreshing(false);
                }
              }}
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
              {t('تحديث المتابعة', 'Refresh progress')}
            </Button>
          </div>
        </header>

        <section className="parent-student-card">
          <div className="parent-student-main">
            <div className="parent-avatar">
              <Avatar id={child.avatar || 0} size={70} />
              <i className={child.active ? 'bg-success' : 'bg-danger'} />
            </div>
            <div className="min-w-0">
              <span className="parent-hero-kicker">
                <GraduationCap size={15} />
                {t('الطالب الذي تتابعه', 'Your linked student')}
              </span>
              <h2>{fullName}</h2>
              <div className="row flex-wrap gap-x-3 gap-y-1 text-sm text-white/85">
                <span>{grade(child.grade)}</span>
                {child.studentNo && (
                  <>
                    <span className="parent-separator" />
                    <bdi dir="ltr">{child.studentNo}</bdi>
                  </>
                )}
                {child.province && (
                  <>
                    <span className="parent-separator" />
                    <span>{child.province}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="parent-hero-facts">
            <div>
              <Flame size={21} />
              <strong>{num(streak(child))}</strong>
              <span>{t('أيام تعلّم متتالية', 'day learning streak')}</span>
            </div>
            <div>
              <CalendarCheck2 size={21} />
              <strong>{num(child.days.length)}</strong>
              <span>{t('يوم حضور', 'active days')}</span>
            </div>
          </div>
        </section>

        {!child.active && (
          <div className="parent-info red">
            <TriangleAlert size={18} />
            <p>
              {t(
                'حساب الطالب موقوف حاليًا. يُرجى التواصل مع المعلم.',
                'This student account is suspended. Please contact the teacher.',
              )}
            </p>
          </div>
        )}

        <div className="parent-metrics">
          <ParentMetric
            icon={BookOpen}
            label={t('الكورسات المشترك فيها', 'Enrolled courses')}
            value={num(report.courses.length)}
            detail={t('كورسات ابنك فقط', 'Only your child’s courses')}
          />
          <ParentMetric
            icon={TrendingUp}
            tone="green"
            label={t('إجمالي التقدّم', 'Overall progress')}
            value={`${num(report.progress)}%`}
            detail={`${num(report.completedLessons)} ${t('من', 'of')} ${num(report.totalLessons)} ${t('درسًا', 'lessons')}`}
          />
          <ParentMetric
            icon={FileCheck2}
            tone="yellow"
            label={t('واجبات مطلوب تسليمها', 'Homework to submit')}
            value={num(report.homeworkDue)}
            detail={`${num(report.lateHomework.length)} ${t('منها متأخرة', 'overdue')}`}
          />
          <ParentMetric
            icon={Award}
            tone="blue"
            label={t('متوسط درجات الاختبارات', 'Average test score')}
            value={report.assessmentAverage !== undefined ? `${num(report.assessmentAverage)}%` : '—'}
            detail={t('النتائج المعلنة فقط', 'Released results only')}
          />
        </div>

        {report.overdue > 0 && (
          <section className="parent-overdue-banner" aria-label={t('تنبيه المتأخرات', 'Overdue alert')}>
            <span className="parent-alert-icon">
              <BellRing size={23} />
            </span>
            <div className="flex-1 min-w-0">
              <h2>{t('فيه حاجات محتاجة متابعة منك', 'A little follow-up is needed')}</h2>
              <p>
                {t(
                  `على الطالب ${num(report.overdue)} مهام فات موعدها: ${num(report.lateHomework.length)} واجبات و${num(report.lateAssessments.length)} اختبارات.`,
                  `${num(report.overdue)} past-due tasks: ${num(report.lateHomework.length)} homework assignments and ${num(report.lateAssessments.length)} tests.`,
                )}
              </p>
            </div>
            <div className="row flex-wrap gap-2">
              {report.lateHomework.length > 0 && (
                <Button variant="danger" size="sm" onClick={() => openHomework('overdue')}>
                  {t('الواجبات المتأخرة', 'Overdue homework')}
                  <ArrowLeft className="mirror" size={16} />
                </Button>
              )}
              {report.lateAssessments.length > 0 && (
                <Button variant="outline" size="sm" onClick={() => openAssessments('overdue')}>
                  {t('الاختبارات المتأخرة', 'Overdue tests')}
                </Button>
              )}
            </div>
          </section>
        )}

        <div className="parent-section-nav" id="parent-sections">
          <nav className="tabs parent-tabs" aria-label={t('أقسام متابعة ولي الأمر', 'Parent sections')}>
            {tabs.map((item) => (
              <button
                type="button"
                data-tab={item.id}
                key={item.id}
                aria-pressed={tab === item.id}
                className={cn('tab', tab === item.id && 'active')}
                onClick={() => setTab(item.id)}
              >
                <item.icon size={17} />
                {item.label}
                {item.count !== undefined && <span className="parent-tab-count">{num(item.count)}</span>}
              </button>
            ))}
          </nav>
          <label className="parent-course-select">
            <select
              className="control"
              aria-label={t('تصفية حسب الكورس', 'Filter by course')}
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            >
              <option value="">{t('كل كورسات الطالب', 'All enrolled courses')}</option>
              {allCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {v(c.title)}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="parent-content" data-parent-view={tab}>
          {tab === 'overview' && (
            <div className="parent-columns">
              <div className="stack gap-5">
                <Panel title={t('مطلوب من الطالب', 'What needs doing')} icon={BellRing}>
                  {report.overdue === 0 && (
                    <div className="parent-info green">
                      <CheckCircle2 size={19} />
                      <p>{t('ممتاز، لا توجد مهام تجاوزت موعدها.', 'Great, nothing is past its deadline.')}</p>
                    </div>
                  )}
                  {[...report.lateHomework, ...report.homework.filter((h) => h.status === 'todo' && h.due)]
                    .slice(0, 4)
                    .map((h) => (
                      <button
                        type="button"
                        className="parent-action-row"
                        key={h.id}
                        onClick={() => openHomework(h.status)}
                      >
                        <span className={cn('ico w-10 h-10', h.status === 'overdue' ? 'red' : 'yellow')}>
                          <FileCheck2 size={18} />
                        </span>
                        <span className="min-w-0 flex-1 text-start">
                          <b>{v(h.title)}</b>
                          <small>
                            {v(h.course.title)}
                            {h.due && ` · ${t('التسليم', 'Due')} ${date(h.due)}`}
                          </small>
                        </span>
                        <StatusPill status={h.status} kind="homework" />
                        <ChevronLeft className="mirror text-muted" size={16} />
                      </button>
                    ))}
                  {report.lateAssessments.slice(0, 2).map((a) => (
                    <button
                      type="button"
                      className="parent-action-row"
                      key={a.id}
                      onClick={() => openAssessments('overdue')}
                    >
                      <span className="ico red w-10 h-10">
                        <ClipboardList size={18} />
                      </span>
                      <span className="min-w-0 flex-1 text-start">
                        <b>{v(a.title)}</b>
                        <small>{v(a.course.title)}</small>
                      </span>
                      <StatusPill status="overdue" kind="assessment" />
                    </button>
                  ))}
                  <div className="parent-next-actions">
                    <button type="button" onClick={() => openHomework()}>
                      <FileCheck2 size={17} />
                      <span>
                        {num(report.homeworkDue)} {t('واجبات مطلوبة', 'homework to do')}
                      </span>
                      <ArrowLeft className="mirror" size={16} />
                    </button>
                    <button type="button" onClick={() => openAssessments('todo')}>
                      <ClipboardList size={17} />
                      <span>
                        {num(report.assessmentsDue)} {t('اختبارات لم يبدأها', 'tests not attempted')}
                      </span>
                      <ArrowLeft className="mirror" size={16} />
                    </button>
                  </div>
                </Panel>
                <Panel
                  title={t('تقدّم الكورسات', 'Course progress')}
                  action={t('التفاصيل', 'Details')}
                  onAction={() => changeTab('courses')}
                >
                  {report.courseProgress.length ? (
                    report.courseProgress.map(({ course, percent }) => (
                      <div className="parent-progress-row" key={course.id}>
                        <ProgressRing value={percent} size={60} stroke={6} />
                        <div className="min-w-0 flex-1">
                          <h3>{v(course.title)}</h3>
                          <p>
                            {num(lessons(course).filter((l) => child.done.includes(l.id)).length)} /{' '}
                            {num(lessons(course).length)} {t('دروس مكتملة', 'lessons completed')}
                          </p>
                        </div>
                        {percent === 100 && (
                          <span className="badge green">
                            <Check size={13} />
                            {t('مكتمل', 'Complete')}
                          </span>
                        )}
                      </div>
                    ))
                  ) : (
                    <InlineEmpty icon={BookOpen} text={t('لا توجد اشتراكات بعد', 'No enrolled courses yet')} />
                  )}
                </Panel>
              </div>
              <div className="stack gap-5">
                <Panel title={t('آخر التقديرات', 'Recent grades')} icon={Award}>
                  {report.gradedAssessments.length || report.gradedHomework.length ? (
                    [
                      ...report.gradedAssessments.map((a) => ({
                        id: a.id,
                        title: a.title,
                        percent: a.percent!,
                        day: a.date || '',
                        kind: 'assessment' as const,
                      })),
                      ...report.gradedHomework.map((h) => ({
                        id: h.id,
                        title: h.title,
                        percent: h.percent!,
                        day: h.submission?.date || '',
                        kind: 'homework' as const,
                      })),
                    ]
                      .sort((a, b) => b.day.localeCompare(a.day))
                      .slice(0, 5)
                      .map((r) => (
                        <button
                          type="button"
                          key={r.kind + r.id}
                          className="parent-action-row"
                          onClick={() =>
                            r.kind === 'homework' ? openHomework('graded') : openAssessments('graded')
                          }
                        >
                          <span className={cn('ico w-9 h-9', r.percent >= 60 ? 'green' : 'red')}>
                            {r.kind === 'homework' ? <FileCheck2 size={17} /> : <ClipboardCheck size={17} />}
                          </span>
                          <span className="flex-1 min-w-0 text-start">
                            <b>{v(r.title)}</b>
                            <small>{v(scoreGrade(r.percent))}</small>
                          </span>
                          <b className={cn('parent-percent', r.percent < 60 && 'text-danger')}>
                            {num(r.percent)}%
                          </b>
                        </button>
                      ))
                  ) : (
                    <InlineEmpty
                      icon={Award}
                      text={t('لم تُعلن درجات للطالب بعد', 'No results have been released yet')}
                    />
                  )}
                  <div className="parent-average">
                    <span>{t('متوسط الواجبات المصحّحة', 'Graded homework average')}</span>
                    <b>{report.homeworkAverage === undefined ? '—' : `${num(report.homeworkAverage)}%`}</b>
                  </div>
                </Panel>
                <Panel
                  title={t('حضور آخر ٢٨ يومًا', 'Last 28 days')}
                  icon={CalendarCheck2}
                  action={t('السجل', 'History')}
                  onAction={() => changeTab('attendance')}
                >
                  <ActivityHeatmap days={child.days} />
                </Panel>
                <div className="parent-info">
                  <Info size={18} />
                  <p>
                    {t(
                      '«بانتظار التصحيح» ليست مهمة متأخرة على الطالب. النتائج المؤجلة لا تظهر إلا بعد إعلان المعلم.',
                      'Awaiting grading is not a late task. Withheld results appear only when the teacher releases them.',
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {tab === 'courses' && (
            <div className="parent-course-grid">
              {report.courseProgress.length ? (
                report.courseProgress.map(({ course, percent }) => {
                  const hw = report.homework.filter((h) => h.course.id === course.id);
                  const assessments = report.assessments.filter((a) => a.course.id === course.id);
                  const late =
                    hw.filter((h) => h.status === 'overdue').length +
                    assessments.filter((a) => a.status === 'overdue').length;
                  return (
                    <section className="card parent-course-card" key={course.id}>
                      <div className="between flex-wrap gap-2">
                        <span className="badge">{grade(course.grade)}</span>
                        <span
                          className={cn(
                            'badge',
                            percent === 100 ? 'green' : course.published ? 'blue' : 'yellow',
                          )}
                        >
                          {percent === 100
                            ? t('مكتمل', 'Complete')
                            : course.published
                              ? t('قيد التعلّم', 'In progress')
                              : t('موقوف النشر', 'Unpublished')}
                        </span>
                      </div>
                      <div className="row gap-4">
                        <ProgressRing value={percent} size={74} stroke={7} />
                        <div className="min-w-0">
                          <h2 className="t3">{v(course.title)}</h2>
                          <p className="sub">
                            {num(lessons(course).filter((l) => child.done.includes(l.id)).length)}{' '}
                            {t('من', 'of')} {num(lessons(course).length)} {t('درسًا', 'lessons')}
                          </p>
                        </div>
                      </div>
                      <Progress value={percent} label={v(course.title)} />
                      <div className="parent-course-facts">
                        <span>
                          <FileCheck2 size={15} />
                          {num(hw.filter((h) => h.submission).length)} / {num(hw.length)}{' '}
                          {t('واجبات مسلّمة', 'homework submitted')}
                        </span>
                        <span>
                          <ClipboardCheck size={15} />
                          {num(assessments.filter((a) => a.date).length)} / {num(assessments.length)}{' '}
                          {t('اختبارات مؤدّاة', 'tests attempted')}
                        </span>
                      </div>
                      {late > 0 && (
                        <div className="parent-info red py-2">
                          <TriangleAlert size={16} />
                          <span>
                            {num(late)} {t('مهام متأخرة في هذا الكورس', 'overdue tasks in this course')}
                          </span>
                        </div>
                      )}
                      <div className="row flex-wrap gap-2 mt-auto">
                        <Button
                          size="sm"
                          variant="soft"
                          onClick={() => {
                            setCourseId(course.id);
                            openHomework();
                          }}
                        >
                          {t('متابعة الواجبات', 'View homework')}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setCourseId(course.id);
                            openAssessments();
                          }}
                        >
                          {t('متابعة الاختبارات', 'View tests')}
                        </Button>
                      </div>
                    </section>
                  );
                })
              ) : (
                <Empty
                  icon={BookOpen}
                  title={t('لم يشترك الطالب في أي كورس بعد', 'Your child has no courses yet')}
                />
              )}
            </div>
          )}

          {tab === 'homework' && (
            <div className="stack gap-4">
              <div className="parent-filter-line">
                <div className="tabs">
                  {(['all', 'todo', 'overdue', 'review', 'graded'] as const).map((f) => (
                    <button
                      type="button"
                      className={cn('tab text-sm', hwFilter === f && 'active')}
                      key={f}
                      onClick={() => setHwFilter(f)}
                    >
                      {f === 'all' ? t('الكل', 'All') : v(HOMEWORK_STATUS[f])}
                      <small>
                        {num(
                          f === 'all'
                            ? report.homework.length
                            : report.homework.filter((h) => h.status === f).length,
                        )}
                      </small>
                    </button>
                  ))}
                </div>
                <span className="sub">
                  {t('متوسط المصحّح:', 'Graded average:')}{' '}
                  <b className="text-primary">
                    {report.homeworkAverage === undefined ? '—' : `${num(report.homeworkAverage)}%`}
                  </b>
                </span>
              </div>
              {report.homework.filter((h) => hwFilter === 'all' || h.status === hwFilter).length ? (
                report.homework
                  .filter((h) => hwFilter === 'all' || h.status === hwFilter)
                  .map((h) => <HomeworkCard key={h.id} item={h} />)
              ) : (
                <Empty
                  icon={FileCheck2}
                  title={t('لا توجد واجبات بهذه الحالة', 'No homework in this category')}
                />
              )}
            </div>
          )}

          {tab === 'assessments' && (
            <div className="stack gap-4">
              <div className="card parent-exam-filter">
                <div className="tabs">
                  {(['all', 'exam', 'quiz'] as const).map((f) => (
                    <button
                      type="button"
                      className={cn('tab text-sm', typeFilter === f && 'active')}
                      key={f}
                      onClick={() => setTypeFilter(f)}
                    >
                      {f === 'all'
                        ? t('كل الاختبارات', 'All tests')
                        : f === 'exam'
                          ? t('الامتحانات الكاملة', 'Full exams')
                          : t('اختبارات الدروس', 'Lesson quizzes')}
                    </button>
                  ))}
                </div>
                <select
                  className="control"
                  aria-label={t('حالة الاختبار', 'Test status')}
                  value={examFilter}
                  onChange={(e) => setExamFilter(e.target.value as AssessmentFilter)}
                >
                  <option value="all">{t('كل الحالات', 'All statuses')}</option>
                  {(['todo', 'overdue', 'grading', 'waiting', 'graded'] as const).map((f) => (
                    <option key={f} value={f}>
                      {v(ASSESSMENT_STATUS[f])}
                    </option>
                  ))}
                  <option value="failed">{t('أقل من درجة النجاح', 'Below pass score')}</option>
                </select>
              </div>
              {report.assessments.filter(
                (a) =>
                  (typeFilter === 'all' || a.type === typeFilter) &&
                  (examFilter === 'all' ||
                    (examFilter === 'failed'
                      ? a.percent !== undefined && a.percent < a.passScore
                      : a.status === examFilter)),
              ).length ? (
                report.assessments
                  .filter(
                    (a) =>
                      (typeFilter === 'all' || a.type === typeFilter) &&
                      (examFilter === 'all' ||
                        (examFilter === 'failed'
                          ? a.percent !== undefined && a.percent < a.passScore
                          : a.status === examFilter)),
                  )
                  .map((a) => <AssessmentCard key={a.id} item={a} />)
              ) : (
                <Empty
                  icon={ClipboardList}
                  title={t('لا توجد اختبارات بهذه الحالة', 'No tests in this category')}
                />
              )}
              <div className="parent-info">
                <Info size={17} />
                <p>
                  {t(
                    'لا يُحسب الاختبار متأخرًا إلا إذا حدّد المعلم موعدًا للأداء وانقضى دون أداء الطالب. اختبارات الدروس بلا موعد لا تُحسب متأخرة.',
                    'A test is overdue only when its teacher-set deadline has passed without an attempt. Undated lesson quizzes are not overdue.',
                  )}
                </p>
              </div>
            </div>
          )}

          {tab === 'attendance' && (
            <div className="parent-columns">
              <Panel title={t('خريطة الحضور', 'Attendance map')} icon={CalendarCheck2}>
                <ActivityHeatmap days={child.days} count={28} />
                <div className="parent-info green">
                  <Flame size={18} />
                  <p>
                    {num(streak(child))} {t('أيام تعلّم متتالية', 'consecutive learning days')}
                  </p>
                </div>
              </Panel>
              <Panel title={t('سجل أيام التعلّم', 'Learning day history')} icon={CalendarClock}>
                {child.days.length ? (
                  <div className="parent-day-grid">
                    {[...new Set(child.days)]
                      .sort()
                      .reverse()
                      .map((d) => (
                        <span className="parent-day" key={d}>
                          <CircleCheck size={15} />
                          <time dateTime={d}>{date(d)}</time>
                        </span>
                      ))}
                  </div>
                ) : (
                  <InlineEmpty
                    icon={CalendarCheck2}
                    text={t('لا يوجد حضور مسجل حتى الآن', 'No attendance recorded yet')}
                  />
                )}
              </Panel>
            </div>
          )}
        </div>
        <p className="parent-updated">
          <RefreshCw size={13} />
          {t('آخر تحديث للبيانات:', 'Last updated:')} {date(new Date(now).toISOString(), true)}
          <span>· {t('المواعيد بتوقيت القاهرة', 'Deadlines use Cairo time')}</span>
        </p>
      </div>
    </main>
  );
}

function ParentMetric({
  icon: Icon,
  label,
  value,
  detail,
  tone = '',
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  tone?: string;
}) {
  return (
    <div className="card parent-metric">
      <span className={cn('ico w-11 h-11', tone)}>
        <Icon size={22} />
      </span>
      <div className="min-w-0">
        <p>{label}</p>
        <strong>{value}</strong>
        <small>{detail}</small>
      </div>
    </div>
  );
}
function Panel({
  title,
  icon: Icon,
  children,
  action,
  onAction,
}: {
  title: string;
  icon?: LucideIcon;
  children: ReactNode;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <section className="card parent-panel stack gap-4">
      <div className="between gap-3">
        <h2 className="t3 row gap-2">
          {Icon && <Icon className="text-primary" size={20} />}
          {title}
        </h2>
        {action && (
          <button type="button" className="link text-sm shrink-0" onClick={onAction}>
            {action}
            <ArrowLeft className="mirror" size={15} />
          </button>
        )}
      </div>
      {children}
    </section>
  );
}
function InlineEmpty({ icon: Icon, text }: { icon: LucideIcon; text: string }) {
  return (
    <div className="parent-inline-empty">
      <Icon size={24} />
      <p>{text}</p>
    </div>
  );
}
function StatusPill({
  kind,
  status,
}: { kind: 'homework'; status: HomeworkStatus } | { kind: 'assessment'; status: AssessmentStatus }) {
  const { v } = useApp();
  const tone =
    status === 'overdue'
      ? 'red'
      : status === 'graded'
        ? 'green'
        : status === 'todo'
          ? ''
          : status === 'waiting'
            ? 'blue'
            : 'yellow';
  const Icon =
    status === 'overdue'
      ? TriangleAlert
      : status === 'graded'
        ? CheckCircle2
        : status === 'waiting'
          ? LockKeyhole
          : status === 'review' || status === 'grading'
            ? Hourglass
            : Clock3;
  const label =
    kind === 'homework'
      ? HOMEWORK_STATUS[status as HomeworkStatus]
      : ASSESSMENT_STATUS[status as AssessmentStatus];
  return (
    <span className={cn('badge parent-status', tone)}>
      <Icon size={13} />
      {v(label)}
    </span>
  );
}
function HomeworkCard({ item: h }: { item: ParentHomework }) {
  const { t, v, num, date } = useApp();
  return (
    <article
      className={cn('card parent-result-card', h.status === 'overdue' && 'parent-is-overdue')}
      data-homework={h.id}
    >
      <div className="parent-result-main">
        <span className={cn('ico w-11 h-11', h.status === 'overdue' ? 'red' : '')}>
          <FileCheck2 size={22} />
        </span>
        <div className="flex-1 min-w-0">
          <span className="parent-eyebrow">{v(h.course.title)}</span>
          <h2>{v(h.title)}</h2>
          <p className="parent-result-description">{v(h.instructions)}</p>
          <div className="parent-result-dates">
            <span>
              <CalendarClock size={14} />
              {h.due
                ? `${t('آخر موعد:', 'Due:')} ${date(h.due)}`
                : t('تدريب مستمر · بدون موعد محدد', 'Ongoing practice · No deadline')}
            </span>
            {h.submission && (
              <span>
                <CheckCircle2 size={14} />
                {t('سُلّم:', 'Submitted:')} {date(h.submission.date, true)}
              </span>
            )}
          </div>
        </div>
        <div className="parent-result-state">
          <StatusPill kind="homework" status={h.status} />
          {h.daysLate > 0 && (
            <small className="text-danger font-bold">
              {t(`متأخر ${num(h.daysLate)} أيام`, `${num(h.daysLate)} day(s) overdue`)}
            </small>
          )}
          {h.submittedLate && (
            <span className="badge yellow text-xs">{t('تم التسليم متأخرًا', 'Submitted late')}</span>
          )}
        </div>
      </div>
      {h.percent !== undefined && h.submission?.mark !== undefined && (
        <div className="parent-grade-strip">
          <div className="row flex-wrap gap-3">
            <span className="parent-grade-icon">
              <Award size={22} />
            </span>
            <span>
              <small>{t('التقدير', 'Grade')}</small>
              <b>{v(scoreGrade(h.percent))}</b>
            </span>
            <span className="parent-grade-number">
              <bdi dir="ltr">
                {num(h.submission.mark)} / {num(h.max)}
              </bdi>
              <small>{num(h.percent)}%</small>
            </span>
          </div>
          {h.submission.feedback && (
            <div className="parent-feedback">
              <MessageSquareText size={17} />
              <p>
                <b>{t('ملاحظات المصحح:', 'Teacher feedback:')}</b> {h.submission.feedback}
              </p>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
function AssessmentCard({ item: a }: { item: ParentAssessment }) {
  const { t, v, num, date } = useApp();
  const fail = a.percent !== undefined && a.percent < a.passScore;
  return (
    <article
      className={cn('card parent-result-card', a.status === 'overdue' && 'parent-is-overdue')}
      data-assessment={a.id}
    >
      <div className="parent-result-main">
        <span className={cn('ico w-11 h-11', a.type === 'exam' ? '' : 'blue')}>
          <ClipboardList size={22} />
        </span>
        <div className="flex-1 min-w-0">
          <div className="row gap-2 flex-wrap mb-1">
            <span className="parent-eyebrow">{v(a.course.title)}</span>
            <span className="badge text-xs">
              {a.type === 'exam' ? t('امتحان كامل', 'Full exam') : t('اختبار درس', 'Lesson quiz')}
            </span>
          </div>
          <h2>{v(a.title)}</h2>
          <p className="sub">
            {v(a.scope)}
            {a.duration ? ` · ${num(a.duration)} ${t('دقيقة', 'minutes')}` : ''}
          </p>
          <div className="parent-result-dates">
            {a.date ? (
              <span>
                <CheckCircle2 size={14} />
                {t('تاريخ الأداء:', 'Attempted:')} {date(a.date, true)}
              </span>
            ) : (
              <span>
                <Clock3 size={14} />
                {t('لم يؤدِّ الطالب هذا الاختبار بعد', 'Your child has not attempted this test yet')}
              </span>
            )}
            {a.due && (
              <span>
                <CalendarClock size={14} />
                {t('آخر موعد:', 'Due:')} {date(a.due)}
              </span>
            )}
          </div>
        </div>
        <div className="parent-result-state">
          <StatusPill status={a.status} kind="assessment" />
          {a.daysLate > 0 && (
            <small className="text-danger font-bold">
              {num(a.daysLate)} {t('أيام تأخير', 'day(s) overdue')}
            </small>
          )}
          {a.submittedLate && (
            <span className="badge yellow text-xs">{t('أدّاه متأخرًا', 'Attempted late')}</span>
          )}
        </div>
      </div>
      {a.percent !== undefined ? (
        <div className="parent-grade-strip">
          <div className="between gap-3 flex-wrap">
            <div className="row gap-3">
              <span className={cn('parent-grade-icon', fail && 'red')}>
                <Award size={22} />
              </span>
              <span>
                <small>{t('التقدير النهائي', 'Final grade')}</small>
                <b>{v(scoreGrade(a.percent))}</b>
              </span>
              <span className={cn('badge', fail ? 'red' : 'green')}>
                {fail ? t('أقل من درجة النجاح', 'Below pass score') : t('ناجح', 'Passed')}
              </span>
            </div>
            <span className="parent-grade-number">
              <bdi dir="ltr">
                {num(a.earned ?? 0)} / {num(a.max)}
              </bdi>
              <small>{num(a.percent)}%</small>
            </span>
          </div>
          {a.feedback && (
            <div className="parent-feedback">
              <MessageSquareText size={17} />
              <p>
                <b>{t('ملاحظات المصحح:', 'Teacher feedback:')}</b> {a.feedback}
              </p>
            </div>
          )}
        </div>
      ) : (
        (a.status === 'grading' || a.status === 'waiting') && (
          <div className="parent-pending-note">
            <Info size={16} />
            {a.status === 'grading'
              ? t(
                  'تم التسليم. ينتظر السؤال المقالي تصحيح المعلم أو المساعد؛ لا توجد نتيجة نهائية بعد.',
                  'Submitted. The essay is awaiting teacher or assistant review; the final score is not available yet.',
                )
              : t(
                  'تم أداء الامتحان، والمعلم لم يعلن النتيجة بعد. لا تُحتسب في المتوسط حاليًا.',
                  'The exam has been submitted. The teacher has not released its result; it is not included in the average yet.',
                )}
          </div>
        )
      )}
    </article>
  );
}
