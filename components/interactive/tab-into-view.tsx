'use client';
import { useEffect } from 'react';

/** Đưa thẻ đang chọn của một dải tab cuộn ngang vào giữa tầm nhìn (điện thoại), không cuộn cả trang. */
export function TabIntoView({ selector }: { selector: string }) {
  useEffect(() => {
    const nav = document.querySelector<HTMLElement>(selector);
    const active = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!nav || !active || nav.scrollWidth <= nav.clientWidth) return;
    const left = active.getBoundingClientRect().left - nav.getBoundingClientRect().left + nav.scrollLeft;
    nav.scrollLeft = left - (nav.clientWidth - active.offsetWidth) / 2;
  }, [selector]);
  return null;
}
