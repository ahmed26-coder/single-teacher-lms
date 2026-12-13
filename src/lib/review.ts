/**
 * Review mode (temporary).
 *
 * While this is ON, every dashboard opens instantly with no login, no 403 page,
 * no enrollment checks and no single-device conflicts — so the owner can review
 * the whole product in detail, then turn security back on with one switch.
 *
 * Turn it OFF (production) by setting in .env:
 *   NEXT_PUBLIC_REVIEW_MODE=off
 */
export const REVIEW_MODE = (process.env.NEXT_PUBLIC_REVIEW_MODE ?? 'on').toLowerCase() !== 'off';

// Actions that only make sense for a student workspace.
export const STUDENT_ACTIONS = new Set([
  'buy',
  'favorite',
  'task',
  'goal',
  'redeem',
  'ticket',
  'profile',
  'password',
  'submit',
  'note',
  'position',
  'complete',
  'quiz',
  'mark',
  'coupon',
  'post',
  'submitExam',
]);

// Actions that only make sense for the teacher / owner workspace.
export const TEACHER_ACTIONS = new Set([
  'settings',
  'course',
  'publish',
  'duplicateCourse',
  'deleteCourse',
  'question',
  'assignment',
  'remove',
  'active',
  'addStudent',
  'enrollStudent',
  'walletAdjust',
  'resetDevice',
  'issueCert',
  'revokeCert',
  'staff',
  'broadcast',
  'schedule',
  'recording',
  'pack',
  'discount',
  'generate',
  'decision',
  'grade',
  'answer',
  'moderate',
  'ticketReply',
  'ticketStatus',
  'exam',
  'examPublish',
  'gradeExam',
]);
