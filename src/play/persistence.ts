import { clamp } from '../math';
import { cues, Progress } from '../story/score';
const key = 'it.sanvero.normal-service.v1';
export type Preferences = {
  volume: number;
  music: number;
  speed: number;
  quality: number;
  text: number;
  motion: boolean;
  grain: boolean;
  marks: boolean;
};
const defaults: Preferences = {
  volume: 76,
  music: 61,
  speed: 1,
  quality: 1,
  text: 1,
  motion: true,
  grain: true,
  marks: true,
};
interface NativeHandler {
  postMessage(message: unknown): void;
}
declare global {
  interface Window {
    webkit?: { messageHandlers?: { radio?: NativeHandler } };
    __local?: Record<string, string>;
  }
}
export const native = () => window.webkit?.messageHandlers?.radio;
function read<T>(id: string): T | undefined {
  try {
    const data = window.__local?.[id] ?? localStorage.getItem(id);
    if (!data) return;
    return JSON.parse(data);
  } catch {
    return;
  }
}
function write(id: string, p: unknown) {
  try {
    const value = JSON.stringify(p);
    if (native()) {
      (window.__local ??= {})[id] = value;
      native()!.postMessage({ kind: 'save', id, value });
      return true;
    }
    localStorage.setItem(id, value);
    return true;
  } catch {
    return false;
  }
}
export function load() {
  const p = read<Progress>(key);
  if (!p || !Number.isInteger(p.step) || p.step < 0 || p.step >= cues.length || !p.answers || !Array.isArray(p.seen))
    return;
  if (!Array.isArray(p.position) || p.position.length !== 4 || !p.position.every(Number.isFinite))
    p.position = undefined;
  if (!Number.isFinite(p.seconds)) p.seconds = 0;
  p.seen = p.seen.filter((i) => typeof i === 'string');
  if (
    p.completed &&
    (!p.completed.answers || !Array.isArray(p.completed.seen) || p.completed.seen.some((i) => typeof i !== 'string'))
  )
    p.completed = undefined;
  return p;
}
export function save(p: Progress) {
  return write(key, p);
}
export function loadPrefs() {
  const saved = read<Partial<Preferences>>(key + '.settings') ?? {};
  const prefs = { ...defaults };
  for (const name of ['volume', 'music', 'speed', 'quality', 'text'] as const) {
    const value = saved[name];
    if (typeof value === 'number')
      prefs[name] = clamp(
        value,
        name === 'speed' ? 0.4 : name === 'text' ? 1 : 0,
        name === 'quality' ? 2 : name === 'speed' ? 2.4 : name === 'text' ? 1.3 : 100,
      );
  }
  for (const name of ['motion', 'grain', 'marks'] as const)
    if (typeof saved[name] === 'boolean') prefs[name] = saved[name];
  return prefs;
}
export function savePrefs(p: Preferences) {
  write(key + '.settings', p);
}
