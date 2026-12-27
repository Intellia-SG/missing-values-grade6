// src/hooks/useHeaderHeight.js
import { useEffect } from 'react';

export function useHeaderHeight(ref) {
  useEffect(() => {
    const el = ref?.current;
    if (!el) return;

    const update = () => {
      const h = el.getBoundingClientRect().height;
      if (h > 0) {
        document.documentElement.style.setProperty('--header-h', `${Math.ceil(h)}px`);
      }
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    window.addEventListener('resize', update);

    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [ref]);
}
