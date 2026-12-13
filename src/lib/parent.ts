import {
  attemptPercent,
  examPoints,
  lessons,
  progress,
  scopeLabel,
  text,
  type Copy,
  type Course,
  type Exam,
  type ExamAttempt,
  type Library,
  type Student,
  type Submission,
} from './model';

export type HomeworkStatus = 'todo' | 'overdue' | 'review' | 'graded';
export type AssessmentStatus = 'todo' | 'overdue' | 'grading' | 'waiting' | 'graded';

export const HOMEWORK_STATUS: Record<HomeworkStatus, Copy> = {
  todo: text('مطلوب تسليمه', 'To submit'),
  overdue: text('متأخر عن التسليم', 'Overdue'),
  review: text('بانتظار التصحيح', 'Awaiting grading'),
  graded: text('تم التصحيح', 'Graded'),
};
export const ASSESSMENT_STATUS: Record<AssessmentStatus, Copy> = {
  todo: text('لم يبدأ بعد', 'Not attempted'),
  overdue: text('تجاوز موعد الاختبار', 'Overdue'),
  grading: text('بانتظار تصحيح المقالي', 'Essay awaiting grading'),
  waiting: text('بانتظار إعلان النتيجة', 'Awaiting result release'),
  graded: text('النتيجة معلنة', 'Result available'),
};

// Dates without a time remain valid through the END of that day in Cairo.
export function cairoDay(value: Date | number | string = new Date()): string {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}
export function deadlineDay(value?: string): string {
  if (!value) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  return cairoDay(value);
}
export function lateDays(due: string | undefined, now: Date | number | string): number {
  const end = deadlineDay(due);
  const today = cairoDay(now);
  if (!end || !today || end >= today) return 0;
  return Math.max(
    1,
    Math.round((Date.parse(today + 'T12:00:00Z') - Date.parse(end + 'T12:00:00Z')) / 86400000),
  );
}
export function scoreGrade(percent: number): Copy {
  if (percent >= 85) return text('ممتاز', 'Excellent');
  if (percent >= 75) return text('جيد جدًا', 'Very good');
  if (percent >= 65) return text('جيد', 'Good');
  if (percent >= 50) return text('مقبول', 'Pass');
  return text('يحتاج تحسين', 'Needs improvement');
}
export const canSeeExamResult = (exam: Exam, attempt?: ExamAttempt): boolean =>
  !!attempt && attempt.status === 'graded' && (exam.showResults === 'instant' || exam.resultsPublished);

export type ParentHomework = {
  id: string;
  course: Course;
  title: Copy;
  instructions: Copy;
  due?: string;
  max: number;
  submission?: Submission;
  status: HomeworkStatus;
  percent?: number;
  daysLate: number;
  submittedLate: boolean;
};
export type ParentAssessment = {
  id: string;
  course: Course;
  title: Copy;
  type: 'exam' | 'quiz';
  scope: Copy;
  due?: string;
  date?: string;
  duration?: number;
  status: AssessmentStatus;
  max: number;
  earned?: number;
  percent?: number;
  passScore: number;
  feedback?: string;
  daysLate: number;
  submittedLate: boolean;
};

export function parentHomework(
  lib: Library,
  child: Student,
  now: Date | number = Date.now(),
): ParentHomework[] {
  const courses = lib.courses.filter((c) => child.courses.includes(c.id));
  const mine = lib.submissions
    .filter((s) => s.student === child.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const rows: ParentHomework[] = [];
  const used = new Set<string>();

  const add = (
    id: string,
    course: Course,
    title: Copy,
    instructions: Copy,
    due: string | undefined,
    max: number,
    submission?: Submission,
  ) => {
    if (submission) used.add(submission.id);
    const days = submission ? 0 : lateDays(due, now);
    const percent =
      submission?.mark !== undefined
        ? Math.max(0, Math.min(100, Math.round((submission.mark * 100) / Math.max(1, max))))
        : undefined;
    rows.push({
      id,
      course,
      title,
      instructions,
      due,
      max,
      submission,
      percent,
      status: submission?.mark !== undefined ? 'graded' : submission ? 'review' : days ? 'overdue' : 'todo',
      daysLate: days,
      submittedLate: !!submission && !!due && cairoDay(submission.date) > deadlineDay(due),
    });
  };

  for (const course of courses) {
    for (const a of lib.assignments.filter((a) => a.course === course.id)) {
      const submission = mine.find((s) => s.course === course.id && s.assignment === a.id);
      add(a.id, course, a.title, a.instructions, a.due, a.max || 100, submission);
    }
    // Mirrors the ongoing per-course practice task shown in Student → Homework.
    const practice = mine.find((s) => s.course === course.id && !s.assignment);
    add(
      `practice-${course.id}`,
      course,
      text('الواجب التطبيقي للكورس', 'Course practice task'),
      text(
        'تطبيق عملي على فكرة من الكورس؛ هذا التدريب ليس له موعد تسليم محدد.',
        'Practice a course concept. This ongoing task has no fixed deadline.',
      ),
      undefined,
      100,
      practice,
    );
  }
  // Retain historical grades even if the teacher removed an assignment after grading it.
  for (const s of mine) {
    if (used.has(s.id)) continue;
    const course = courses.find((c) => c.id === s.course);
    if (course)
      add(`history-${s.id}`, course, text('واجب سابق', 'Previous assignment'), text('', ''), undefined, 100, s);
  }
  const priority: Record<HomeworkStatus, number> = { overdue: 0, todo: 1, review: 2, graded: 3 };
  return rows.sort(
    (a, b) => priority[a.status] - priority[b.status] || (a.due || '9999').localeCompare(b.due || '9999'),
  );
}

export function parentAssessments(
  lib: Library,
  child: Student,
  now: Date | number = Date.now(),
): ParentAssessment[] {
  const courses = lib.courses.filter((c) => child.courses.includes(c.id));
  const rows: ParentAssessment[] = [];
  for (const exam of lib.exams.filter((e) => e.published)) {
    const course = courses.find((c) => c.id === exam.course);
    if (!course) continue;
    const attempt = lib.attempts
      .filter((a) => a.student === child.id && a.exam === exam.id)
      .sort((a, b) => b.date.localeCompare(a.date))[0];
    const days = attempt ? 0 : lateDays(exam.due, now);
    const visible = canSeeExamResult(exam, attempt);
    const percent = visible && attempt ? Math.max(0, Math.min(100, attemptPercent(exam, attempt))) : undefined;
    const max = examPoints(exam);
    const earned =
      visible && attempt
        ? (attempt.totalScore ?? attempt.autoScore) + (attempt.essayMarks || []).reduce((a, b) => a + b, 0)
        : undefined;
    rows.push({
      id: exam.id,
      course,
      title: exam.title,
      type: 'exam',
      scope: scopeLabel(exam, course),
      due: exam.due,
      date: attempt?.date,
      duration: exam.duration,
      status: !attempt
        ? days
          ? 'overdue'
          : 'todo'
        : attempt.status === 'pending'
          ? 'grading'
          : visible
            ? 'graded'
            : 'waiting',
      max,
      earned,
      percent,
      passScore: exam.passScore,
      feedback: visible ? attempt?.feedback : undefined,
      daysLate: days,
      submittedLate: !!attempt && !!exam.due && cairoDay(attempt.date) > deadlineDay(exam.due),
    });
  }
  for (const course of courses) {
    for (const l of lessons(course)) {
      const result = child.results[l.id];
      const hasQuestions = lib.questions.some(
        (q) => q.course === course.id && (!q.lesson || q.lesson === l.id),
      );
      if (!result && !hasQuestions) continue;
      rows.push({
        id: `quiz-${l.id}`,
        course,
        title: l.title,
        type: 'quiz',
        scope: text('اختبار درس قصير', 'Lesson quiz'),
        date: result?.date,
        status: result ? 'graded' : 'todo',
        max: 100,
        earned: result?.score,
        percent: result?.score,
        passScore: 60,
        daysLate: 0,
        submittedLate: false,
      });
    }
  }
  const priority: Record<AssessmentStatus, number> = { overdue: 0, todo: 1, grading: 2, waiting: 3, graded: 4 };
  return rows.sort(
    (a, b) => priority[a.status] - priority[b.status] || (a.due || '9999').localeCompare(b.due || '9999'),
  );
}

export function parentReport(lib: Library, child: Student, now: Date | number = Date.now(), courseId = '') {
  const courses = lib.courses.filter((c) => child.courses.includes(c.id) && (!courseId || c.id === courseId));
  const homework = parentHomework(lib, child, now).filter((h) => !courseId || h.course.id === courseId);
  const assessments = parentAssessments(lib, child, now).filter((a) => !courseId || a.course.id === courseId);
  const lateHomework = homework.filter((h) => h.status === 'overdue');
  const lateAssessments = assessments.filter((a) => a.status === 'overdue');
  const gradedHomework = homework.filter((h) => h.percent !== undefined);
  const gradedAssessments = assessments.filter((a) => a.percent !== undefined);
  const average = (scores: number[]) =>
    scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : undefined;
  const totalLessons = courses.reduce((n, c) => n + lessons(c).length, 0);
  const completedLessons = courses.reduce(
    (n, c) => n + lessons(c).filter((l) => child.done.includes(l.id)).length,
    0,
  );
  const courseProgress = courses.map((course) => ({ course, percent: progress(course, child) }));
  return {
    courses,
    courseProgress,
    homework,
    assessments,
    lateHomework,
    lateAssessments,
    gradedHomework,
    gradedAssessments,
    overdue: lateHomework.length + lateAssessments.length,
    homeworkDue: homework.filter((h) => h.status === 'todo' || h.status === 'overdue').length,
    assessmentsDue: assessments.filter((a) => a.status === 'todo' || a.status === 'overdue').length,
    homeworkAverage: average(gradedHomework.map((h) => h.percent!)),
    assessmentAverage: average(gradedAssessments.map((a) => a.percent!)),
    completedLessons,
    totalLessons,
    progress: totalLessons ? Math.round((completedLessons * 100) / totalLessons) : 0,
  };
}

/** Read-only child-specific payload; never leaks another student's records or unreleased marks. */
export function parentView(lib: Library, child: Student): Library {
  const enrolled = new Set(child.courses);
  const courses = lib.courses.filter((c) => enrolled.has(c.id));
  const quizIds = new Set(courses.flatMap(lessons).map((l) => l.id));
  const exams = lib.exams.filter((e) => e.published && enrolled.has(e.course));
  const safeChild: Student = {
    ...child,
    wallet: 0,
    notes: {},
    tasks: [],
    positions: {},
    favorites: [],
    read: [],
    results: Object.fromEntries(
      Object.entries(child.results)
        .filter(([id]) => quizIds.has(id))
        .map(([id, result]) => [id, { ...result, answers: [] }]),
    ),
  };
  return {
    ...lib,
    students: [safeChild],
    courses: courses.map((c) => ({
      ...c,
      chapters: c.chapters.map((ch) => ({
        ...ch,
        lessons: ch.lessons.map((l) => ({ ...l, body: text('', ''), video: undefined, pdf: undefined })),
      })),
    })),
    assignments: lib.assignments.filter((a) => enrolled.has(a.course)).map((a) => ({ ...a, file: undefined })),
    submissions: lib.submissions
      .filter((s) => s.student === child.id && enrolled.has(s.course))
      .map((s) => ({ ...s, file: '', feedback: s.mark !== undefined ? s.feedback : undefined })),
    exams: exams.map((e) => ({
      ...e,
      questions: e.questions.map((q) => ({
        ...q,
        prompt: text('', ''),
        options: [],
        correct: -1,
        modelAnswer: undefined,
      })),
    })),
    attempts: lib.attempts
      .filter((a) => a.student === child.id && exams.some((e) => e.id === a.exam))
      .map((a) => {
        const e = exams.find((e) => e.id === a.exam)!;
        const released = canSeeExamResult(e, a);
        return {
          ...a,
          answers: [],
          autoScore: released ? a.autoScore : 0,
          totalScore: released ? a.totalScore : undefined,
          essayMarks: released ? a.essayMarks : undefined,
          feedback: released ? a.feedback : undefined,
        };
      }),
    questions: lib.questions
      .filter((q) => enrolled.has(q.course))
      .map((q) => ({
        ...q,
        prompt: text('', ''),
        options: [],
        correct: -1,
        feedback: text('', ''),
        modelAnswer: undefined,
      })),
    orders: [],
    codes: [],
    tickets: [],
    assistants: [],
    activity: [],
    posts: [],
    packs: [],
    events: [],
    certificates: lib.certificates.filter((c) => c.student === child.id),
  };
}
