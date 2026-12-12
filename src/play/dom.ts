export const byId = (id: string) => document.getElementById(id)!;
export function div(className: string, parent?: HTMLElement, html = '') {
  const e = document.createElement('div');
  e.className = className;
  e.innerHTML = html;
  parent?.appendChild(e);
  return e;
}
export const esc = (txt: string) => txt.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
export function rich(txt: string) {
  return esc(txt)
    .replace(/\*([^*]*)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]/g, '<b>$1</b>');
}
export const bird =
  '<svg viewBox="0 0 90 72" fill="currentColor" aria-hidden="true"><path d="M2 19Q23 19 40 29Q54 12 81 4Q76 15 56 33Q66 31 69 37L78 40L68 41Q57 49 37 44L14 64L1 39L26 37Q8 30 2 19Z"/></svg>';
export const vinyl =
  '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="16" cy="16" r="13"/><circle cx="16" cy="16" r="5"/><path d="M6 16A10 10 0 0 1 16 6m10 10A10 10 0 0 1 16 26"/></svg>';
export const chevron =
  '<svg viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M4 3l9 9-9 9"/></svg>';
export const keyName = (key: string) => (key === ' ' ? 'Space' : key === 'Escape' ? 'Esc' : key.replace('Arrow', ''));
export const advance = (k: string) => ['Enter', ' ', 'e', 'E'].includes(k);
export function selector(
  parent: HTMLElement,
  query: string,
  choose: (index: number) => void,
  sound?: () => void,
  numbered = false,
) {
  const buttons = Array.from(parent.querySelectorAll<HTMLButtonElement>(query));
  let index = 0;
  const select = (to: number) => {
    const was = index;
    index = (to + buttons.length) % buttons.length;
    buttons.forEach((b, j) => b.classList.toggle('sel', j === index));
    if (index !== was) sound?.();
  };
  buttons.forEach((b, j) => {
    b.onpointermove = () => select(j);
    b.onfocus = () => select(j);
    b.onclick = (e) => {
      e.stopPropagation();
      choose(j);
    };
  });
  select(0);
  return (key: string) => {
    if (key === 'ArrowDown' || key === 'ArrowRight' || key === 's' || key === 'Tab') select(index + 1);
    else if (key === 'ArrowUp' || key === 'ArrowLeft' || key === 'w') select(index - 1);
    else if (numbered && Number(key) >= 1 && Number(key) <= buttons.length) choose(Number(key) - 1);
    else if (advance(key)) choose(index);
  };
}
