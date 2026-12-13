const SESSION_KEY = 'lms_session_token';
const SPACE_KEY = 'lms_space_id';

// In-memory fallback so sessions still work even if both third-party cookies
// and Web Storage are blocked in a strict sandboxed preview iframe.
let memSession = '';
let memSpace = '';

function readStorage(key: string): string {
  if (typeof window === 'undefined') return '';
  try {
    const v = window.localStorage.getItem(key);
    if (v) return v;
  } catch {}
  try {
    const v = window.sessionStorage.getItem(key);
    if (v) return v;
  } catch {}
  return '';
}

function writeStorage(key: string, value: string) {
  if (typeof window === 'undefined') return;
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {}
  try {
    if (value) window.sessionStorage.setItem(key, value);
    else window.sessionStorage.removeItem(key);
  } catch {}
}

export function getSessionToken(): string {
  if (memSession) return memSession;
  const stored = readStorage(SESSION_KEY);
  if (stored) memSession = stored;
  return memSession;
}

export function getSpaceId(): string {
  if (memSpace) return memSpace;
  const stored = readStorage(SPACE_KEY);
  if (stored) memSpace = stored;
  return memSpace;
}

export function setClientSession(token?: string, space?: string) {
  if (token !== undefined) {
    memSession = token;
    writeStorage(SESSION_KEY, token);
  }
  if (space !== undefined && space) {
    memSpace = space;
    writeStorage(SPACE_KEY, space);
  }
}

export function clearClientSession() {
  memSession = '';
  writeStorage(SESSION_KEY, '');
}

export function authHeaders(extra?: Record<string, string>): Record<string, string> {
  const out: Record<string, string> = { ...(extra || {}) };
  const s = getSessionToken();
  const sp = getSpaceId();
  if (s) out['x-lms-session'] = s;
  if (sp) out['x-lms-space'] = sp;
  return out;
}
