'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Màn mở đầu của trang chủ, chỉ hiện lần đầu mỗi phiên: một video ngắn (2/12/2026).
 * Video dựng bằng Remotion từ ảnh thật đã có giấy phép của site (mã nguồn: video/intro/), 12,6 giây:
 * sáu cảnh theo sáu chương, mỗi cảnh một lời dẫn là tên chương trên web, nối nhau bằng nhát hòa tan mềm,
 * máy trôi chậm như phim tài liệu; cảnh cuối về rạch dừa nước Mỹ Tho với tên “Nam Bộ Ký Sự”, khung cuối
 * trùng với ảnh mở đầu trang chủ nên khi màn kéo lên, trang chủ nối tiếp không vấp.
 * Nhạc nền tổng hợp bằng code (thang ngũ cung, tiếng gảy kiểu đàn tranh, không dùng nhạc có bản quyền).
 *
 * Trình duyệt không cho tự phát tiếng: video chạy im lặng, có nút bật tiếng. Màn hình dọc nhận bản dọc; màn rộng nhận 1080p.
 * Video chỉ được tải khi màn mở đầu thật sự hiện. Không chạy được (lỗi, mạng chậm quá 3,5 giây) thì bỏ qua luôn.
 * Bật hay không do INTRO_GATE trong <head> quyết định trước khi trang vẽ: chỉ ở trang chủ, chưa xem trong phiên,
 * không có #mục trên địa chỉ, không bật giảm chuyển động. `?intro=1` để xem lại.
 * Nếu JS hỏng, CSS tự kéo màn lên sau 14 giây (scenes.css, mục 1).
 */
export const INTRO_GATE = "try{var d=document.documentElement,f=/[?&]intro=1(&|$)/.test(location.search);if(location.pathname==='/'&&(f||(!location.hash&&!sessionStorage.getItem('nbks-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches))){d.classList.add('intro-on');sessionStorage.setItem('nbks-intro','1')}}catch(e){}";

// Màn rộng (tính cả mật độ điểm ảnh) nhận bản 1080p; màn ngang nhỏ nhận 720p; màn dọc nhận bản dọc 1080×1920.
const SRC = { wide: '/media/intro/intro-1080.mp4', small: '/media/intro/intro-720.mp4', tall: '/media/intro/intro-portrait-1080.mp4' };
const POSTER = { wide: '/media/intro/poster.jpg', tall: '/media/intro/poster-portrait.jpg' };

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function Intro(_props: { total?: number }) {
  const video = useRef<HTMLVideoElement>(null);
  const bar = useRef<HTMLElement>(null);
  const [muted, setMuted] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const el = document.querySelector<HTMLElement>('.intro');
    const v = video.current;
    if (!root.classList.contains('intro-on') || !el || !v) return;
    const tall = matchMedia('(orientation: portrait)').matches;
    const sharp = innerWidth * (devicePixelRatio || 1) >= 1500;
    const url = tall ? SRC.tall : sharp ? SRC.wide : SRC.small;
    v.poster = tall ? POSTER.tall : POSTER.wide;
    if (!v.src.endsWith(url)) v.src = url;
    v.muted = true;

    let lifting = false;
    let disposed = false;
    let raf = 0;
    const skip = () => {
      if (lifting || disposed) return;
      lifting = true;
      root.classList.add('intro-skip');
      // Hạ dần tiếng trong lúc màn kéo lên thay vì cắt phựt.
      const start = v.volume;
      const t0 = performance.now();
      const fadeOut = (now: number) => {
        const k = Math.min(1, (now - t0) / 700);
        v.volume = start * (1 - k);
        if (k < 1) requestAnimationFrame(fadeOut); else v.pause();
      };
      requestAnimationFrame(fadeOut);
    };
    const done = () => { root.classList.add('intro-done'); v.pause(); v.removeAttribute('src'); v.load(); off(); };
    const tick = () => {
      if (bar.current && v.duration) bar.current.style.transform = `scaleX(${v.currentTime / v.duration})`;
      raf = requestAnimationFrame(tick);
    };
    const onPlaying = () => { setReady(true); window.clearTimeout(slow); if (!raf) raf = requestAnimationFrame(tick); };
    const onKey = (e: KeyboardEvent) => { if (['Escape', 'Enter', ' ', 'ArrowDown', 'PageDown'].includes(e.key)) skip(); };
    const onAnimEnd = (e: AnimationEvent) => { if (e.target === el && e.animationName.startsWith('intro-lift')) done(); };
    const opts = { passive: true } as const;

    v.addEventListener('playing', onPlaying);
    v.addEventListener('ended', skip);
    v.addEventListener('error', skip);
    window.addEventListener('wheel', skip, opts);
    window.addEventListener('touchmove', skip, opts);
    window.addEventListener('keydown', onKey);
    el.addEventListener('animationend', onAnimEnd);
    // Lỗi phát thật (không phải lời gọi play bị ngắt vì nạp lại) thì vào thẳng trang chủ.
    v.play().catch((e: DOMException) => { if (e?.name !== 'AbortError') skip(); });
    // Mạng chậm: chưa phát được sau 3,5 giây thì vào thẳng trang chủ.
    const slow = window.setTimeout(() => { if (v.currentTime === 0) skip(); }, 3500);
    // Phòng khi sự kiện không tới (tab nền...): dọn sau 16 giây.
    const safety = window.setTimeout(done, 16000);

    function off() {
      disposed = true;
      v!.removeEventListener('playing', onPlaying);
      v!.removeEventListener('ended', skip);
      v!.removeEventListener('error', skip);
      window.removeEventListener('wheel', skip);
      window.removeEventListener('touchmove', skip);
      window.removeEventListener('keydown', onKey);
      el!.removeEventListener('animationend', onAnimEnd);
      window.clearTimeout(slow);
      window.clearTimeout(safety);
      if (raf) cancelAnimationFrame(raf);
    }
    return off;
  }, []);

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    if (!v.muted) v.volume = 1;
    setMuted(v.muted);
  };
  const skipNow = () => {
    video.current?.dispatchEvent(new Event('ended'));
  };

  return (
    <div className="intro" role="dialog" aria-label="Phim mở đầu Nam Bộ Ký Sự">
      <video ref={video} className="intro-video" playsInline muted preload="auto" aria-hidden="true" disablePictureInPicture />
      <div className={`intro-ui${ready ? ' is-ready' : ''}`}>
        <button type="button" className="intro-btn" onClick={toggleSound} aria-pressed={!muted}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
            {muted ? <path d="M16 9.5l5 5M21 9.5l-5 5" /> : <path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" />}
          </svg>
          {muted ? 'Bật tiếng' : 'Tắt tiếng'}
        </button>
        <button type="button" className="intro-btn" onClick={skipNow}>Bỏ qua <span aria-hidden="true">›</span></button>
      </div>
      <i className="intro-progress" ref={bar} aria-hidden="true" />
    </div>
  );
}
