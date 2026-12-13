'use client';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { ChevronDown, Ellipsis, ExternalLink, LogOut, type LucideIcon } from 'lucide-react';
import { useApp } from './platform';
import { Button } from './ui/button';
import { Modal } from './ui/dialog';
import { cn } from '@/lib/utils';
import { Avatar } from './shared';
import { dateKey, points, studentLevel, studentName } from '@/lib/model';
import { portraitUrl, resolveSubtitle } from '@/lib/specialties';
import './dashboard.css';

export type NavItem = {
  id: string;
  label: string;
  short?: string;
  icon: LucideIcon;
  badge?: number;
  group?: string;
};

export function Dashboard({
  base,
  nav,
  bottomIds,
  active,
  children,
  extra,
  subtitle,
}: {
  base: 'student' | 'teacher';
  nav: NavItem[];
  bottomIds?: string[];
  active: string;
  children: ReactNode;
  extra?: ReactNode;
  subtitle?: string;
}) {
  const { t, v, act, me, lang, grade, data, num } = useApp();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const owner = data.role === 'teacher';
  const learner = base === 'student';
  const item = nav.find((n) => n.id === active) || nav[0];
  const href = (n: NavItem) => `/${base}` + (n.id === 'home' ? '' : '/' + n.id);
  const lvl = learner && me ? studentLevel(points(me)) : null;

  // Group consecutive nav items by `group` label while keeping flat order for mobile bottom bar
  const groups: { label?: string; items: NavItem[] }[] = [];
  for (const n of nav) {
    const last = groups[groups.length - 1];
    if (last && last.label === n.group) last.items.push(n);
    else groups.push({ label: n.group, items: [n] });
  }

  const menu = (
    <div className="board-menu">
      <div className="row border-b pb-4 mb-2 px-1.5 gap-3">
        {learner && me ? (
          <div className="relative shrink-0">
            <Avatar id={me.avatar ?? 0} size={46} />
            {lvl && (
              <span
                className="absolute -bottom-1 -end-1 min-w-5 h-5 px-1 rounded-full bg-award text-[#432600] text-[11px] font-extrabold grid place-items-center border-2 border-background"
                title={v(lvl.current.title)}
              >
                {num(lvl.level)}
              </span>
            )}
          </div>
        ) : owner ? (
          <Image
            src={portraitUrl(data.site)}
            alt=""
            width={46}
            height={46}
            unoptimized
            className="size-[46px] rounded-full object-cover object-top bg-tint shrink-0 border border-border"
          />
        ) : (
          <span className="ico">
            <item.icon />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <b className="block truncate text-[15px]">
            {learner && me ? studentName(me, lang) : owner ? v(data.site.name) : t('المساعد', 'Assistant')}
          </b>
          <p className="sub truncate text-xs">
            {learner && me
              ? grade(me.grade)
              : owner
                ? v(resolveSubtitle(data.site))
                : t('صلاحيات محددة', 'Scoped access')}
          </p>
        </div>
      </div>

      {groups.map((g, gi) => (
        <div key={g.label || gi} className="stack gap-0.5">
          {g.label && <span className="board-group">{g.label}</span>}
          {g.items.map((n) => (
            <Link
              key={n.id}
              href={href(n)}
              className={cn('board-link', active === n.id && 'active')}
              onClick={() => setOpen(false)}
              aria-current={active === n.id ? 'page' : undefined}
            >
              <n.icon size={19} />
              <span className="truncate">{n.label}</span>
              {!!n.badge && <span className="ms-auto badge yellow text-xs py-0 px-2">{num(n.badge)}</span>}
            </Link>
          ))}
        </div>
      ))}

      <div className="border-t mt-3 pt-3 stack gap-1">
        <Link href="/" className="board-link" onClick={() => setOpen(false)}>
          <ExternalLink size={18} />
          <span>{t('عرض الموقع', 'View site')}</span>
        </Link>
        <button
          type="button"
          className="board-link text-danger w-full"
          onClick={async () => {
            if (await act('logout')) {
              setOpen(false);
              router.replace('/');
            }
          }}
        >
          <LogOut size={18} />
          <span>{t('تسجيل الخروج', 'Sign out')}</span>
        </button>
      </div>
    </div>
  );

  return (
    <main className="page board">
      <div className="wrap board-grid">
        <aside className="board-side card no-print">{menu}</aside>
        <div className="min-w-0 stack gap-6">
          <div className="between flex-wrap gap-3 no-print">
            <div>
              <h1 className="t1 text-[clamp(23px,2.3vw,31px)]">{item?.label}</h1>
              {subtitle && <p className="sub mt-0.5">{subtitle}</p>}
            </div>
            <div className="row flex-wrap gap-2">
              {extra}
              <Button variant="outline" className="lg:hidden" size="sm" onClick={() => setOpen(true)}>
                {t('القائمة', 'Menu')}
                <ChevronDown />
              </Button>
            </div>
          </div>
          {children}
        </div>
      </div>
      <nav className="board-bottom no-print" aria-label={t('تنقل اللوحة', 'Dashboard navigation')}>
        {(bottomIds ? bottomIds.map((id) => nav.find((n) => n.id === id)).filter((x): x is NavItem => !!x) : nav.slice(0, 4)).map((n) => (
          <Link key={n.id} href={href(n)} className={cn(active === n.id && 'active')}>
            <n.icon size={20} />
            <span>{n.short || n.label}</span>
          </Link>
        ))}
        <button type="button" onClick={() => setOpen(true)}>
          <Ellipsis size={20} />
          <span>{t('المزيد', 'More')}</span>
        </button>
      </nav>
      <Modal open={open} onClose={() => setOpen(false)} title={t('لوحة التحكم', 'Dashboard')} sheet>
        {menu}
      </Modal>
    </main>
  );
}

export function Stat({
  icon: Icon,
  tone = '',
  label,
  value,
  hint,
  delta,
  href,
  children,
}: {
  icon: LucideIcon;
  tone?: string;
  label: string;
  value: ReactNode;
  hint?: string;
  delta?: { value: string; positive?: boolean } | null;
  href?: string;
  children?: ReactNode;
}) {
  const inner = (
    <>
      <span className={cn('ico', tone)}>
        <Icon size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="sub font-bold truncate">{label}</p>
        <div className="row flex-wrap gap-1.5 mt-0.5">
          <h3 className="text-xl leading-tight">{value}</h3>
          {delta && (
            <span
              dir="ltr"
              className={cn(
                'text-[11px] font-extrabold px-1.5 py-0.5 rounded-md',
                delta.positive === false ? 'red' : 'green',
              )}
            >
              {delta.value}
            </span>
          )}
        </div>
        {hint && <p className="text-xs text-muted mt-0.5 truncate">{hint}</p>}
      </div>
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} className="card board-stat hover:border-primary/40 hover:-translate-y-0.5 transition">
        {inner}
      </Link>
    );
  }
  return <div className="card board-stat">{inner}</div>;
}

export function BoardHeading({
  title,
  href,
  linkLabel,
  children,
}: {
  title: string;
  href?: string;
  linkLabel?: string;
  children?: ReactNode;
}) {
  const { t } = useApp();
  return (
    <div className="between flex-wrap gap-2">
      <h2 className="t3">{title}</h2>
      {href && (
        <Link className="link text-sm" href={href}>
          {linkLabel || t('عرض الكل', 'View all')}
        </Link>
      )}
      {children}
    </div>
  );
}

export function ProgressRing({
  value,
  size = 76,
  stroke = 7,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const { num } = useApp();
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="relative grid place-items-center shrink-0" style={{ width: size, height: size }}>
      <svg className="absolute inset-0 -rotate-90" viewBox={`0 0 ${size} ${size}`} fill="none" strokeWidth={stroke}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="var(--line)" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="var(--brand)"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - clamped / 100)}
        />
      </svg>
      <b className="text-primary text-sm">{label ?? `${num(clamped)}%`}</b>
    </div>
  );
}

export function DonutChart({
  items,
  center,
}: {
  items: { label: string; value: number; color: string }[];
  center?: ReactNode;
}) {
  const { num } = useApp();
  const total = items.reduce((s, x) => s + x.value, 0);
  const r = 42;
  const circ = 2 * Math.PI * r;
  const segments = items.reduce<{ label: string; value: number; color: string; len: number; offset: number }[]>(
    (acc, it) => {
      const prev = acc[acc.length - 1];
      const offset = prev ? prev.offset + prev.len : 0;
      const len = total ? (it.value / total) * circ : 0;
      acc.push({ ...it, len, offset });
      return acc;
    },
    [],
  );
  return (
    <div className="flex items-center gap-5 flex-wrap">
      <div className="relative size-28 shrink-0 grid place-items-center">
        <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" fill="none" strokeWidth="13">
          <circle cx="50" cy="50" r={r} stroke="var(--line)" />
          {segments.map((s) =>
            s.len > 0 ? (
              <circle
                key={s.label}
                cx="50"
                cy="50"
                r={r}
                stroke={s.color}
                strokeDasharray={`${s.len} ${circ - s.len}`}
                strokeDashoffset={-s.offset}
              />
            ) : null,
          )}
        </svg>
        <div className="text-center leading-tight">{center ?? <b className="text-lg">{num(total)}</b>}</div>
      </div>
      <div className="stack gap-2 flex-1 min-w-36">
        {items.map((it) => (
          <div key={it.label} className="between text-sm gap-2">
            <span className="row gap-2 min-w-0">
              <i className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: it.color }} />
              <span className="truncate text-body">{it.label}</span>
            </span>
            <b className="shrink-0">
              {num(it.value)}{' '}
              <span className="text-xs text-muted font-normal">
                ({total ? num(Math.round((it.value * 100) / total)) : 0}%)
              </span>
            </b>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ActivityHeatmap({ days, count = 28 }: { days: string[]; count?: number }) {
  const { t, date } = useApp();
  const set = new Set(days);
  const [anchor] = useState(() => new Date());
  const cells = Array.from({ length: count }, (_, i) => {
    const d = new Date(anchor.getTime() - 86400000 * (count - 1 - i));
    const key = dateKey(d);
    return { key, active: set.has(key), today: i === count - 1 };
  });
  return (
    <div className="stack gap-2">
      <div className="grid grid-cols-7 gap-1.5" dir="ltr">
        {cells.map((c) => (
          <span
            key={c.key}
            title={`${date(c.key)} · ${c.active ? t('يوم نشاط', 'Active') : t('بدون نشاط', 'Inactive')}`}
            className={cn(
              'h-7 rounded-md border transition',
              c.active ? 'bg-primary border-primary/50' : 'bg-panel border-border',
              c.today && 'ring-2 ring-award ring-offset-1 ring-offset-background',
            )}
          />
        ))}
      </div>
      <div className="between text-xs text-muted">
        <span>{t('آخر ٢٨ يومًا', 'Last 28 days')}</span>
        <span className="row gap-1.5">
          <i className="size-2.5 rounded-xs bg-panel border" />
          {t('راحة', 'Rest')}
          <i className="size-2.5 rounded-xs bg-primary ms-2" />
          {t('نشاط', 'Active')}
        </span>
      </div>
    </div>
  );
}

export function DataTable({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="contain-x">
      <table className="table">
        <thead>
          <tr>
            {head.map((label, i) => (
              <th key={i}>{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
