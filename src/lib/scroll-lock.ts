let locks = 0;
let undo: (() => void) | null = null;

function scrollbarWidth(): number {
  const gutter = document.documentElement.clientWidth;
  return gutter > 0 ? window.innerWidth - gutter : 0;
}

export function lockScroll(): () => void {
  if (typeof document === 'undefined' || !document.body) return () => {};

  if (!undo) {
    const { style } = document.body;
    const overflow = style.overflow;
    const paddingRight = style.paddingRight;
    const gutter = scrollbarWidth();
    const padding = Number.parseFloat(getComputedStyle(document.body).paddingRight) || 0;

    style.overflow = 'hidden';
    if (gutter > 0) {
      style.paddingRight = `${padding + gutter}px`;
    }

    undo = () => {
      style.overflow = overflow;
      style.paddingRight = paddingRight;
    };
  }

  locks += 1;
  let released = false;

  return () => {
    if (released) return;
    released = true;
    locks -= 1;
    if (locks > 0) return;
    undo?.();
    undo = null;
  };
}
