'use client';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';

import { toast, Toaster } from 'sonner';
import { gradeName, type Copy, type Lang, type Snapshot, type ActionResult, type Student } from '@/lib/model';
import { themeStyleVars } from '@/lib/specialties';
import { REVIEW_MODE } from '@/lib/review';
import {
  authHeaders,
  clearClientSession,
  getSessionToken,
  getSpaceId,
  setClientSession,
} from '@/lib/client-session';

type App = {
  data: Snapshot;
  me?: Student;
  lang: Lang;
  dark: boolean;
  hydrating: boolean;
  reviewMode: boolean;
  toggleLang: () => void;
  toggleTheme: () => void;
  t: (a: string, b: string) => string;
  v: (value: Copy) => string;
  grade: (n: number) => string;
  num: (n: number) => string;
  money: (n: number) => string;
  date: (iso: string, withTime?: boolean) => string;
  authUrl: (url: string) => string;
  act: (action: string, input?: Record<string, unknown>, quiet?: boolean) => Promise<ActionResult | null>;
  refresh: () => Promise<void>;
};
const Context = createContext<App | null>(null);
export function useApp() {
  const app = useContext(Context);
  if (!app) throw Error('Missing platform');
  return app;
}
export function Platform({
  children,
  initial,
  language,
  theme,
}: {
  children: ReactNode;
  initial: Snapshot;
  language: Lang;
  theme: boolean;
}) {
  const [data, setData] = useState(initial);
  const [sessionToken, setSessionToken] = useState('');
  const [spaceId, setSpaceId] = useState('');
  // Start true when SSR rendered as visitor so protected pages don't flash 403
  // before we restore a session stored in Web Storage (e.g. inside cookie-blocked iframes).
  const [hydrating, setHydrating] = useState(initial.role === 'visitor');
  const version = useRef(0);
  const lastWrite = useRef(0);
  const path = usePathname();
  const [lang, setLang] = useState<Lang>(language);
  const [dark, setDark] = useState(theme);
  const t = (a: string, b: string) => (lang === 'ar' ? a : b);
  const v = (c: Copy) => c?.[lang] || c?.ar || '';
  const locale = t('ar-EG', 'en-US');
  const num = (n: number) => n.toLocaleString(locale);
  const date = (iso: string, withTime = false) =>
    new Date(iso).toLocaleString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: withTime ? 'numeric' : undefined,
      minute: withTime ? '2-digit' : undefined,
      timeZone: 'Africa/Cairo',
    });
  const me = data.students.find((s) => s.id === data.uid);

  const authUrl = useCallback(
    (url: string) => {
      if (!sessionToken && !spaceId) return url;
      const sep = url.includes('?') ? '&' : '?';
      const parts: string[] = [];
      if (sessionToken) parts.push(`s=${encodeURIComponent(sessionToken)}`);
      if (spaceId) parts.push(`sp=${encodeURIComponent(spaceId)}`);
      return `${url}${sep}${parts.join('&')}`;
    },
    [sessionToken, spaceId],
  );

  const refresh = useCallback(async () => {
    const revision = ++version.current;
    try {
      const response = await fetch('/api/platform', {
        cache: 'no-store',
        credentials: 'include',
        headers: authHeaders(),
      });
      if (response.ok) {
        const state: Snapshot = await response.json();
        if (version.current === revision) {
          // If server says visitor while we sent a session token, the session was revoked.
          if (state.role === 'visitor' && getSessionToken()) {
            clearClientSession();
            setSessionToken('');
          }
          setData(state);
        }
      }
    } catch {
      /* keep the existing view on a transient disconnect */
    }
  }, []);

  const act: App['act'] = async (action, input = {}, quiet = false) => {
    try {
      const res = await fetch('/api/platform', {
        method: 'POST',
        credentials: 'include',
        headers: authHeaders({ 'content-type': 'application/json' }),
        body: JSON.stringify({ action, input }),
      });
      const result: ActionResult = await res.json();
      if (result.session !== undefined) {
        if (result.session) {
          setClientSession(result.session, result.space);
          setSessionToken(result.session);
        } else {
          clearClientSession();
          setSessionToken('');
        }
      }
      if (result.space) {
        setClientSession(undefined, result.space);
        setSpaceId(result.space);
      }
      if (result.data) {
        version.current++;
        lastWrite.current = Date.now();
        setData(result.data);
        setHydrating(false);
      }
      if (result.conflict) return result;
      if (!res.ok || result.error) {
        if (!quiet)
          toast.error(
            result.error
              ? v(result.error)
              : t('راجع البيانات وحاول مرة أخرى', 'Check your details and try again'),
          );
        if (res.status === 401) void refresh();
        return null;
      }
      return result;
    } catch {
      if (!quiet) toast.error(t('تعذّر الاتصال. حاول مرة أخرى', 'Connection failed. Try again.'));
      return null;
    }
  };

  // Restore session/space from Web Storage on mount (handles browsers blocking 3rd-party cookies in iframes).
  useEffect(() => {
    let alive = true;
    const savedSession = getSessionToken();
    const savedSpace = getSpaceId();
    const timer = window.setTimeout(() => {
      if (!alive) return;
      if (savedSession) setSessionToken(savedSession);
      if (savedSpace) setSpaceId(savedSpace);
      if (initial.role === 'visitor' && (savedSession || savedSpace)) {
        void refresh().finally(() => {
          if (alive) setHydrating(false);
        });
      } else if (initial.role === 'visitor') {
        setHydrating(false);
      }
    }, 0);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [initial.role, refresh]);

  useEffect(() => {
    const root = document.documentElement;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.lang = lang;
    root.classList.toggle('dark', dark);
    const vars = themeStyleVars(data.site, dark);
    for (const [k, val] of Object.entries(vars)) root.style.setProperty(k, val);
    const mode = location.protocol === 'https:' ? 'Secure; SameSite=None; Partitioned' : 'SameSite=Lax';
    document.cookie = `language=${lang}; Path=/; Max-Age=31536000; ${mode}`;
    document.cookie = `theme=${dark ? 'dark' : 'light'}; Path=/; Max-Age=31536000; ${mode}`;
  }, [lang, dark, data.site]);

  // Review mode: entering any dashboard auto-signs in the matching demo role,
  // so no login/verification step is needed while reviewing the product.
  const entering = useRef('');
  const enterReviewRole = useEffectEvent((role: 'student' | 'teacher' | 'parent') =>
    act('demo', { role, takeover: true }, true),
  );
  useEffect(() => {
    if (!REVIEW_MODE) return;
    const target = path.startsWith('/teacher')
      ? 'teacher'
      : path.startsWith('/student') ||
          path.startsWith('/learn') ||
          path.startsWith('/quiz') ||
          path.startsWith('/exam')
        ? 'student'
        : path.startsWith('/parent')
          ? 'parent'
          : '';
    if (!target) return;
    const already =
      data.role === target || (target === 'teacher' && (data.role === 'assistant' || data.role === 'teacher'));
    if (already) return;
    const key = `${target}:${path}`;
    if (entering.current === key) return;
    entering.current = key;
    void enterReviewRole(target).finally(() => {
      entering.current = '';
    });
  }, [path, data.role]);

  useEffect(() => {
    if (data.role === 'visitor') return;
    const sync = () => {
      if (!document.hidden && Date.now() - lastWrite.current > 4000) void refresh();
    };
    const timer = window.setInterval(sync, 60000);
    const initialSync =
      /^\/(student|teacher|parent|success)/.test(path) && Date.now() - lastWrite.current > 4000
        ? window.setTimeout(sync, 450)
        : undefined;
    window.addEventListener('focus', sync);
    return () => {
      window.removeEventListener('focus', sync);
      window.clearInterval(timer);
      window.clearTimeout(initialSync);
    };
  }, [path, data.role, refresh]);

  useEffect(() => {
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production')
      void navigator.serviceWorker.register('/sw.js').catch(() => {});
  }, []);

  return (
    <Context.Provider
      value={{
        data,
        me,
        lang,
        dark,
        hydrating,
        reviewMode: REVIEW_MODE,
        toggleLang: () => setLang(lang === 'ar' ? 'en' : 'ar'),
        toggleTheme: () => setDark((d) => !d),
        t,
        v,
        grade: (g) => v(gradeName(g)),
        num,
        money: (n) => `${num(n)} ${t('ج.م', 'EGP')}`,
        date,
        authUrl,
        act,
        refresh,
      }}
    >
      {children}
      <Toaster
        position="bottom-center"
        dir={lang === 'ar' ? 'rtl' : 'ltr'}
        theme={dark ? 'dark' : 'light'}
        toastOptions={{ style: { fontFamily: 'var(--body)', fontSize: '15px' } }}
        richColors
        closeButton
      />
    </Context.Provider>
  );
}
