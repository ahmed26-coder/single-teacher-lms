import assert from 'node:assert/strict';
import test from 'node:test';
import { seed } from '../src/lib/seed';
import { text, type Exam, type ExamAttempt, type Submission } from '../src/lib/model';
import {
  cairoDay,
  lateDays,
  parentAssessments,
  parentHomework,
  parentReport,
  parentView,
} from '../src/lib/parent';

const now = new Date('2026-12-13T12:00:00Z');
const setup = () => {
  const lib = seed();
  const child = lib.students[0];
  const homework = {
    id: 'fixed-homework',
    course: 'electricity',
    title: text('واجب اختبار', 'Test homework'),
    instructions: text('حل المسائل', 'Solve'),
    due: '2026-12-12',
    max: 20,
    created: '2026-12-01T12:00:00Z',
  };
  lib.assignments = [homework];
  lib.submissions = [];
  const exam: Exam = {
    id: 'fixed-exam',
    course: 'electricity',
    title: text('امتحان', 'Exam'),
    instructions: text(''),
    scope: { kind: 'all' },
    due: '2026-12-12',
    duration: 15,
    passScore: 60,
    showResults: 'after_publish',
    resultsPublished: false,
    published: true,
    created: '2026-12-01T12:00:00Z',
    questions: [
      {
        id: 'q1',
        type: 'mcq',
        prompt: text('Question'),
        options: [text('A'), text('B')],
        correct: 1,
        points: 10,
      },
    ],
  };
  lib.exams = [exam];
  lib.attempts = [];
  return { lib, child, homework, exam };
};
const submission = (student = 'demo'): Submission => ({
  id: 'submission1',
  student,
  course: 'electricity',
  assignment: 'fixed-homework',
  file: 'private-file',
  date: '2026-12-11T12:00:00Z',
});
const attempt = (extra: Partial<ExamAttempt> = {}): ExamAttempt => ({
  id: 'attempt1',
  student: 'demo',
  course: 'electricity',
  exam: 'fixed-exam',
  date: '2026-12-11T12:00:00Z',
  seconds: 100,
  answers: [1],
  status: 'graded',
  autoScore: 8,
  totalScore: 8,
  feedback: 'Private before release',
  ...extra,
});

test('Cairo deadlines include the entire due date', () => {
  assert.equal(cairoDay('2026-12-12T22:30:00Z'), '2026-12-13');
  assert.equal(lateDays('2026-12-13', now), 0);
  assert.equal(lateDays('2026-12-12', now), 1);
  assert.equal(lateDays(undefined, now), 0);
});

test('An unsubmitted assignment is overdue; another student’s upload cannot complete it', () => {
  const { lib, child } = setup();
  lib.submissions = [submission('student0')];
  const row = parentHomework(lib, child, now).find((x) => x.id === 'fixed-homework')!;
  assert.equal(row.status, 'overdue');
  assert.equal(row.daysLate, 1);
  assert.equal(row.submission, undefined);
});

test('Submitted work awaiting grading is not overdue, including late submissions', () => {
  const { lib, child } = setup();
  lib.submissions = [submission()];
  let row = parentHomework(lib, child, now).find((x) => x.id === 'fixed-homework')!;
  assert.equal(row.status, 'review');
  assert.equal(row.daysLate, 0);
  lib.submissions[0].date = '2026-12-13T10:00:00Z';
  row = parentHomework(lib, child, now).find((x) => x.id === 'fixed-homework')!;
  assert.equal(row.status, 'review');
  assert.equal(row.submittedLate, true);
});

test('Grades use the assignment maximum; zero is a real grade', () => {
  const { lib, child } = setup();
  lib.submissions = [{ ...submission(), mark: 17 }];
  let row = parentHomework(lib, child, now).find((x) => x.id === 'fixed-homework')!;
  assert.equal(row.percent, 85);
  lib.submissions[0].mark = 0;
  row = parentHomework(lib, child, now).find((x) => x.id === 'fixed-homework')!;
  assert.equal(row.status, 'graded');
  assert.equal(row.percent, 0);
});

test('No-deadline exams and lesson quizzes are not reported as overdue', () => {
  const { lib, child, exam } = setup();
  exam.due = undefined;
  assert.equal(parentAssessments(lib, child, now).find((x) => x.id === exam.id)!.status, 'todo');
  assert.ok(
    parentAssessments(lib, child, now)
      .filter((x) => x.type === 'quiz')
      .every((x) => x.daysLate === 0),
  );
});

test('Undelivered full exams with past deadlines are overdue', () => {
  const { lib, child, exam } = setup();
  assert.equal(parentAssessments(lib, child, now).find((x) => x.id === exam.id)!.status, 'overdue');
});

test('Withheld and ungraded essay results are not visible or included in grade averages', () => {
  const { lib, child, exam } = setup();
  lib.attempts = [attempt()];
  let row = parentAssessments(lib, child, now).find((x) => x.id === exam.id)!;
  assert.equal(row.status, 'waiting');
  assert.equal(row.percent, undefined);
  assert.equal(row.feedback, undefined);
  exam.resultsPublished = true;
  lib.attempts[0].status = 'pending';
  row = parentAssessments(lib, child, now).find((x) => x.id === exam.id)!;
  assert.equal(row.status, 'grading');
  assert.equal(row.percent, undefined);
});

test('Released results display their earned points and percentage', () => {
  const { lib, child, exam } = setup();
  lib.attempts = [attempt()];
  exam.resultsPublished = true;
  const row = parentAssessments(lib, child, now).find((x) => x.id === exam.id)!;
  assert.equal(row.status, 'graded');
  assert.equal(row.percent, 80);
  assert.equal(row.earned, 8);
  assert.equal(row.max, 10);
});

test('Parent projection contains only the linked child and masks hidden marks and answers', () => {
  const { lib, child, exam } = setup();
  lib.attempts = [attempt(), attempt({ id: 'other', student: 'student0' })];
  lib.submissions = [{ ...submission(), mark: 17, feedback: 'Good work' }, submission('student0')];
  const safe = parentView(lib, child);
  assert.deepEqual(
    safe.students.map((s) => s.id),
    [child.id],
  );
  assert.deepEqual(safe.students[0].notes, {});
  assert.deepEqual(safe.students[0].tasks, []);
  assert.equal(safe.students[0].wallet, 0);
  assert.equal(safe.attempts.length, 1);
  assert.equal(safe.attempts[0].totalScore, undefined);
  assert.equal(safe.attempts[0].autoScore, 0);
  assert.equal(safe.attempts[0].feedback, undefined);
  assert.deepEqual(safe.attempts[0].answers, []);
  assert.equal(safe.submissions.length, 1);
  assert.equal(safe.submissions[0].file, '');
  assert.equal(safe.submissions[0].feedback, 'Good work');
  assert.equal(safe.exams.find((e) => e.id === exam.id)!.questions[0].correct, -1);
  for (const key of ['orders', 'codes', 'tickets', 'assistants', 'activity', 'posts', 'packs'] as const) {
    assert.equal(safe[key].length, 0);
  }
});

test('Unenrolled courses and unpublished exams never pollute the parent report', () => {
  const { lib, child, exam } = setup();
  lib.exams.push({ ...exam, id: 'other-course-exam', course: 'light' });
  exam.published = false;
  const report = parentReport(lib, child, now);
  assert.ok(report.courses.every((c) => child.courses.includes(c.id)));
  assert.ok(report.assessments.every((a) => a.type !== 'exam'));
  const filtered = parentReport(lib, child, now, 'waves');
  assert.ok(filtered.homework.every((h) => h.course.id === 'waves'));
  assert.ok(filtered.assessments.every((a) => a.course.id === 'waves'));
});
