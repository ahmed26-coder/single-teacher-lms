import type { Copy } from './model';
import { text } from './model';

export type AssistantPay = {
  base: number; // Monthly base salary in EGP.
  deductions: number; // Fixed monthly deduction in EGP.
  late: number; // Fixed monthly lateness deduction in EGP.
  bonus: number; // Fixed monthly bonus in EGP.
  currency: string;
  paid: number; // Amount already paid for the current payroll record.
  month: string; // YYYY-MM covered by the current payroll record.
  note?: string;
};
export type PayrollEntry = {
  id: string;
  date: string;
  month: string;
  base: number;
  deductions: number;
  late: number;
  bonus: number;
  paid: number;
  note?: string;
  author: string;
};

export const EMPTY_PAY: AssistantPay = {
  base: 0,
  deductions: 0,
  late: 0,
  bonus: 0,
  currency: 'EGP',
  paid: 0,
  month: '',
};
export const EMPTY_PERMISSIONS = { grading: true, moderation: true, support: true, students: true };

export const payrollMonth = (now: Date | number | string = Date.now()): string =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit' })
    .format(new Date(now))
    .replace(/-(\d)$/, '-0$1');

export const currentMonth = (): string => payrollMonth(new Date());

export function validMonth(value: unknown): string | undefined {
  if (typeof value !== 'string' || !/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) return undefined;
  const y = +value.slice(0, 4);
  return y >= 2020 && y <= 2100 ? value : undefined;
}

/** Copy defaults into older assistant records without changing previously saved salaries. */
export function normalizeAssistant<T extends Partial<{ pay: AssistantPay; payroll: PayrollEntry[] }>>(
  record: T,
): T {
  const currentMonth = payrollMonth();
  const raw = record.pay;
  const amount = (value: unknown) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;
  record.pay = {
    base: amount(raw?.base),
    deductions: amount(raw?.deductions),
    late: amount(raw?.late),
    bonus: amount(raw?.bonus),
    currency: 'EGP',
    paid: amount(raw?.paid),
    month: validMonth(raw?.month) || currentMonth,
    note: typeof raw?.note === 'string' ? raw.note.slice(0, 400) : undefined,
  };
  record.payroll = Array.isArray(record.payroll) ? record.payroll.slice(0, 120) : [];
  return record;
}

export const netSalary = (pay: AssistantPay) =>
  Math.round((pay.base + pay.bonus - pay.deductions - pay.late) * 100) / 100;
export const dueAmount = (pay: AssistantPay) => Math.round((netSalary(pay) - pay.paid) * 100) / 100;
export const fullyPaid = (pay: AssistantPay) => dueAmount(pay) <= 0 && netSalary(pay) >= 0;

export const PAYROLL_LABELS: Record<string, Copy> = {
  base: text('الراتب الأساسي', 'Base salary'),
  bonus: text('المكافأة', 'Bonus'),
  deductions: text('الخصم الثابت', 'Fixed deduction'),
  late: text('خصم التأخير', 'Lateness deduction'),
  paid: text('المبلغ المدفوع', 'Amount paid'),
  net: text('صافي الراتب', 'Net salary'),
  due: text('المتبقي', 'Remaining'),
};

export function payrollTotals(
  staff: { pay: AssistantPay }[],
  month = currentMonth(),
): {
  base: number;
  bonus: number;
  deductions: number;
  late: number;
  paid: number;
  net: number;
  due: number;
  staff: number;
} {
  const selected = staff.filter((s) => s.pay.month === month);
  return selected.reduce(
    (total, s) => ({
      base: total.base + s.pay.base,
      bonus: total.bonus + s.pay.bonus,
      deductions: total.deductions + s.pay.deductions,
      late: total.late + s.pay.late,
      paid: total.paid + Math.min(s.pay.paid, netSalary(s.pay)),
      net: total.net + netSalary(s.pay),
      due: total.due + dueAmount(s.pay),
      staff: total.staff + 1,
    }),
    { base: 0, bonus: 0, deductions: 0, late: 0, paid: 0, net: 0, due: 0, staff: 0 },
  );
}

export const isPositive = (n: number) => Number.isFinite(n) && n >= 0;
