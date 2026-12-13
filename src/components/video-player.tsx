'use client';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import {
  FastForward,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useApp } from './platform';
import { courseImage, studentName, type Course, type Lesson } from '@/lib/model';
import { authHeaders } from '@/lib/client-session';
import { clock, cn } from '@/lib/utils';
import './player.css';

type Props = { course: Course; lesson: Lesson; autoplay?: boolean; onEnd?: () => void };
export const mediaLink = (course: Course, lesson: Lesson, kind = 'video', quality = '720') =>
  `/api/media?${new URLSearchParams({ c: course.id, l: lesson.id, kind, quality })}`;
export function VideoPlayer(props: Props) {
  return <Clip key={props.lesson.id} {...props} />;
}
function Clip({ course, lesson, autoplay = false, onEnd }: Props) {
  const { data, me, t, v, lang, authUrl } = useApp();
  const video = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const student = data.role === 'student' ? me : undefined;
  const key = `physics:${student?.id || 'guest'}:${lesson.id}`;
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [settings, setSettings] = useState(false);
  const [full, setFull] = useState(false);
  const [muted, setMuted] = useState(false);
  const [quality, setQuality] = useState('720');
  const [rate, setRate] = useState(1);
  const [duration, setDuration] = useState(lesson.seconds);
  const [time, setTime] = useState(0);
  const [error, setError] = useState(false);
  const [hide, setHide] = useState(false);
  const lastSent = useRef(0);
  const timeout = useRef<number | undefined>(undefined);
  const preserve = useRef<number | undefined>(undefined);
  const wantPlay = useRef(autoplay);
  const show = () => {
    setHide(false);
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => setHide(true), 2900);
  };
  const save = (force = false, node = video.current) => {
    if (!node || !node.currentTime || !Number.isFinite(node.duration)) return;
    const pos = node.ended || node.duration - node.currentTime < 0.35 ? 0 : Math.floor(node.currentTime);
    try {
      localStorage.setItem(key, String(pos));
    } catch {}
    if (!student?.courses.includes(course.id) || (!force && Date.now() - lastSent.current < 8000)) return;
    lastSent.current = Date.now();
    void fetch('/api/platform', {
      method: 'POST',
      credentials: 'include',
      headers: authHeaders({ 'content-type': 'application/json' }),
      keepalive: true,
      body: JSON.stringify({ action: 'position', input: { course: course.id, id: lesson.id, position: pos } }),
    }).catch(() => {});
  };
  const saveAtExit = useEffectEvent((node: HTMLVideoElement | null) => save(true, node));
  const switchQuality = (event: React.MouseEvent<HTMLButtonElement>) => {
    const q = event.currentTarget.value;
    if (q !== quality) {
      preserve.current = time;
      wantPlay.current = playing;
      setQuality(q);
    }
    setSettings(false);
  };
  useEffect(() => {
    const elem = video.current,
      holder = frame.current;
    const end = () => setFull(document.fullscreenElement === holder);
    const exit = () => saveAtExit(elem);
    document.addEventListener('fullscreenchange', end);
    window.addEventListener('pagehide', exit);
    return () => {
      window.clearTimeout(timeout.current);
      document.removeEventListener('fullscreenchange', end);
      window.removeEventListener('pagehide', exit);
      if (elem) {
        if (!elem.paused) exit();
        elem.pause();
      }
    };
  }, []);
  const toggle = () => {
    const node = video.current;
    if (!node) return;
    setSettings(false);
    show();
    if (node.paused)
      void node.play().catch(() => {
        setPlaying(false);
      });
    else node.pause();
  };
  const fullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (frame.current?.requestFullscreen) await frame.current.requestFullscreen();
      else setFull(!full);
    } catch {
      setFull(!full);
    }
    show();
  };
  const jump = (by: number) => {
    const node = video.current;
    if (node) node.currentTime = Math.max(0, Math.min(node.duration || duration, node.currentTime + by));
    show();
  };
  const lines = v(lesson.body).split(/\.\s+/).filter(Boolean);
  const segment = Math.min(lines.length - 1, Math.floor((time / Math.max(1, duration)) * lines.length));
  return (
    <div
      ref={frame}
      tabIndex={0}
      className={cn('clip', full && 'clip-full', playing && hide && !settings && 'hide-controls')}
      onMouseMove={show}
      onTouchStart={show}
      onFocus={show}
      onKeyDown={(e) => {
        if (e.currentTarget !== e.target) return;
        if (e.key === ' ' || e.key === 'k') {
          e.preventDefault();
          toggle();
        }
        if (e.key === 'ArrowLeft') jump(-5);
        if (e.key === 'ArrowRight') jump(5);
        if (e.key === 'f') void fullscreen();
        if (e.key === 'Escape' && full) setFull(false);
      }}
    >
      <video
        ref={video}
        className="clip-video"
        src={authUrl(mediaLink(course, lesson, 'video', quality))}
        poster={courseImage(course)}
        playsInline
        preload="metadata"
        disablePictureInPicture
        controlsList="nodownload"
        onContextMenu={(e) => e.preventDefault()}
        onClick={toggle}
        onDoubleClick={fullscreen}
        onError={() => setError(true)}
        onLoadedMetadata={(e) => {
          const el = e.currentTarget;
          setError(false);
          if (Number.isFinite(el.duration)) setDuration(el.duration);
          let pos = student?.positions[lesson.id] || 0;
          try {
            pos = Number(localStorage.getItem(key) ?? pos);
          } catch {}
          el.currentTime = Math.max(0, Math.min(preserve.current ?? pos, el.duration || duration));
          preserve.current = undefined;
          el.playbackRate = rate;
          if (wantPlay.current) {
            wantPlay.current = false;
            void el.play().catch(() => setPlaying(false));
          }
        }}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
          show();
        }}
        onPause={() => {
          setPlaying(false);
          save(true);
        }}
        onTimeUpdate={(e) => {
          setTime(e.currentTarget.currentTime);
          if (!e.currentTarget.paused) save();
        }}
        onEnded={() => {
          setStarted(false);
          setPlaying(false);
          save(true);
          onEnd?.();
        }}
      />
      {started && !lesson.video && lines.length > 0 && (
        <div className="lesson-slide">
          <div className="slide-txt">
            <b>{v(lesson.title)}</b>
            <p key={segment}>{lines[segment]}</p>
            <div>
              {lines.map((_, i) => (
                <i key={i} className={i === segment ? 'now' : ''} />
              ))}
            </div>
          </div>
        </div>
      )}
      {!started && !error && (
        <div
          className="video-poster"
          style={{ backgroundImage: `linear-gradient(#0d103b20,#0b0f32a0),url(${courseImage(course)})` }}
        >
          <button className="center-play" onClick={toggle} aria-label={t('تشغيل الدرس', 'Play lesson')}>
            <Play size={26} fill="currentColor" />
          </button>
        </div>
      )}
      {student && (
        <span className="watermark">
          {studentName(student, lang)} · {student.login}
        </span>
      )}
      <div className="clip-tools" dir="ltr">
        <input
          className="clip-seek"
          type="range"
          min={0}
          max={duration}
          value={Math.min(time, duration)}
          step=".1"
          onChange={(e) => {
            if (video.current) video.current.currentTime = Number(e.target.value);
            show();
          }}
          aria-label={t('موضع الفيديو', 'Seek video')}
          style={{ background: `linear-gradient(90deg,#9178ff ${(100 * time) / duration}%,#ffffff63 0)` }}
        />
        <div className="clip-controls">
          <button aria-label={playing ? t('إيقاف', 'Pause') : t('تشغيل', 'Play')} onClick={toggle}>
            {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          </button>
          <button aria-label={t('إرجاع ١٠ ثوانٍ', 'Back 10 seconds')} onClick={() => jump(-10)}>
            <RotateCcw />
          </button>
          <button
            className="long-controls"
            aria-label={t('تقديم ١٠ ثوانٍ', 'Forward 10 seconds')}
            onClick={() => jump(10)}
          >
            <FastForward />
          </button>
          <button
            onClick={() => {
              if (video.current) video.current.muted = !muted;
              setMuted(!muted);
            }}
            aria-label={t('الصوت', 'Sound')}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
          <span>
            {clock(time)} / {clock(duration)}
          </span>
          <button
            className="ms-auto"
            onClick={() => setSettings(!settings)}
            aria-expanded={settings}
            aria-label={t('السرعة والجودة', 'Speed and quality')}
          >
            <Settings2 />
          </button>
          <button onClick={fullscreen} aria-label={t('ملء الشاشة', 'Fullscreen')}>
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
      </div>
      {settings && (
        <div className="clip-options">
          <div className="between">
            <b>{t('سرعة التشغيل', 'Playback speed')}</b>
            <button aria-label={t('إغلاق', 'Close')} onClick={() => setSettings(false)}>
              <X size={17} />
            </button>
          </div>
          <div className="row gap-1" dir="ltr">
            {[0.5, 1, 1.25, 1.5, 2].map((r) => (
              <button
                key={r}
                className={r === rate ? 'on' : ''}
                onClick={() => {
                  if (video.current) video.current.playbackRate = r;
                  setRate(r);
                }}
              >
                {r}×
              </button>
            ))}
          </div>
          <b>{t('الجودة', 'Quality')}</b>
          <div className="row">
            {lesson.video ? (
              <span>{t('الأصلية', 'Original')}</span>
            ) : (
              ['720', '480'].map((q) => (
                <button key={q} className={q === quality ? 'on' : ''} value={q} onClick={switchQuality}>
                  {q}p
                </button>
              ))
            )}
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 grid place-content-center bg-slate-950 text-center gap-2 p-3">
          <p>
            {t(
              'تعذّر تحميل الفيديو. تحقّق من اتصالك وصلاحية الاشتراك.',
              'Video unavailable. Check your connection and enrollment.',
            )}
          </p>
          <button
            className="underline py-2"
            onClick={() => {
              setError(false);
              video.current?.load();
            }}
          >
            {t('حاول مجددًا', 'Retry')}
          </button>
        </div>
      )}
    </div>
  );
}
