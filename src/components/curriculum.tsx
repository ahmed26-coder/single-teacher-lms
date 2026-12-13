'use client';
import * as A from '@radix-ui/react-accordion';
import { useRouter } from 'next/navigation';
import { CheckCircle2, ChevronDown, CirclePlay, LockKeyhole } from 'lucide-react';
import { toast } from 'sonner';
import { useApp } from './platform';
import { hasAccess, type Course, type Lesson } from '@/lib/model';
import { clock, cn } from '@/lib/utils';

export function Curriculum({
  course,
  active,
  onSelect,
}: {
  course: Course;
  active?: string;
  onSelect?: (l: Lesson) => void;
}) {
  const { data, me, t, v, num } = useApp();
  const router = useRouter();
  const student = data.role === 'student' ? me : undefined;
  const enrolled = student?.courses.includes(course.id);
  return (
    <A.Root
      type="multiple"
      className="divide-y"
      defaultValue={course.chapters
        .filter((g, i) => i === 0 || g.lessons.some((l) => l.id === active))
        .map((g) => g.id)}
    >
      {course.chapters.map((ch, i) => (
        <A.Item key={ch.id} value={ch.id}>
          <A.Header>
            <A.Trigger className="between w-full py-4 text-start text-[15px] leading-7">
              <span>
                <span className="text-primary">{num(i + 1)}. </span>
                {v(ch.title)} <small className="text-muted">({num(ch.lessons.length)})</small>
              </span>
              <ChevronDown size={18} className="turn" />
            </A.Trigger>
          </A.Header>
          <A.Content className="fold">
            <div className="stack gap-1 pb-3">
              {ch.lessons.map((l) => {
                const ready = hasAccess(course, l, data.role, student),
                  done = student?.done.includes(l.id);
                const Icon = done ? CheckCircle2 : ready ? CirclePlay : LockKeyhole;
                return (
                  <button
                    key={l.id}
                    className={cn(
                      'between w-full p-3 rounded-xl text-start text-sm leading-6 min-h-12 hover:bg-panel',
                      ready ? 'text-body' : 'text-muted',
                      l.id === active && 'text-primary bg-tint font-bold',
                    )}
                    aria-current={active === l.id ? 'step' : undefined}
                    onClick={() => {
                      if (ready) {
                        if (onSelect) onSelect(l);
                        else router.push(`/learn/${course.id}?lesson=${l.id}`);
                        return;
                      }
                      if (enrolled && course.gated) {
                        toast.info(
                          t(
                            'اجتز اختبار الدرس السابق بنسبة ٦٠٪ أولًا.',
                            'Pass the previous quiz with 60% first.',
                          ),
                        );
                        return;
                      }
                      if (active) {
                        router.push(`/courses/${course.id}#buy`);
                        return;
                      }
                      document.getElementById('buy')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      toast.info(t('اشترك في الكورس لفتح هذا الدرس', 'Enroll to unlock this lesson'));
                    }}
                  >
                    <span className="row gap-2">
                      <Icon size={18} className={done ? 'text-success' : ready ? 'text-primary' : ''} />
                      <span>{v(l.title)}</span>
                    </span>
                    <span className="row shrink-0 gap-2">
                      {l.preview && !enrolled && !active && (
                        <span className="text-xs font-bold text-success">{t('مجاني', 'Free')}</span>
                      )}
                      <span className="text-xs text-muted" dir="ltr">
                        {clock(l.seconds)}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </A.Content>
        </A.Item>
      ))}
    </A.Root>
  );
}
