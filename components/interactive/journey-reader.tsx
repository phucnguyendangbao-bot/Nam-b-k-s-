'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { JourneyScene, type JourneyPhoto } from './journey-scene';
import { useJourneyProgress } from './use-journey-progress';
import { sectionLabels, type ArticleSection } from '@/lib/editorial-model';
import { JourneyWords } from '../journey-words';
import type { LiteraryPassage } from '@/lib/journey-literature';

export type ReadingStop = {
  id: string; title: string; slug: string; summary: string; scope: string; photo: JourneyPhoto;
  sections: ArticleSection[]; chapter?: { name: string; href: string };
  sources: { id: string; name: string; url: string }[];
  connected: { title: string; href: string }[];
  arrival?: string; departure?: string; allusion?: LiteraryPassage;
};
type Props = { slug: string; title: string; description: string; closing?: string; epigraph?: LiteraryPassage; stops: ReadingStop[]; initialStop?: string };

const shortName = (name: string, max = 56) => {
  if (name.length <= max) return name;
  const cut = name.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 12)).replace(/[,;:.–-]\s*$/, '')}…`;
};
const openKinds = new Set(['hypothesis', 'editorial_note']);
/** Câu đầu của một mục (lấy nguyên văn từ dữ liệu đã duyệt), cắt gọn cho cột bên. */
const firstSentence = (text: string, max = 140) => {
  const s = text.trim().split(/(?<=[.!?…])\s+/)[0] ?? '';
  return s.length <= max ? s : `${s.slice(0, s.lastIndexOf(' ', max))}…`;
};

/** Tóm tắt một chặng từ chính dữ liệu đã duyệt: bao nhiêu nguồn, loại mục nào, mục nào còn bỏ ngỏ. */
function StopBasis({ stop }: { stop: ReadingStop }) {
  const cited = new Set(stop.sections.flatMap(section => section.sourceIds).filter(id => stop.sources.some(source => source.id === id)));
  const kinds = new Map<string, number>();
  for (const section of stop.sections) kinds.set(section.kind, (kinds.get(section.kind) ?? 0) + 1);
  const open = stop.sections.map((section, index) => ({ section, index })).filter(({ section }) => openKinds.has(section.kind));
  return <div className="jr-basis">
    <p className="jr-basis-count"><strong>{cited.size}</strong> nguồn được dẫn trong chặng này</p>
    <ul className="jr-basis-kinds">{[...kinds].map(([kind, n]) => <li key={kind}><span className={`epistemic-label kind-${kind}`}>{sectionLabels[kind as keyof typeof sectionLabels]}</span>{n > 1 ? <small>× {n}</small> : null}</li>)}</ul>
    {open.length > 0 && <div className="jr-basis-open"><p>Còn bỏ ngỏ</p>{open.map(({ section, index }) => <a key={index} href={`#jr-muc-${index + 1}`}><strong>{section.heading}</strong><span>{firstSentence(section.text)}</span></a>)}</div>}
  </div>;
}

export function JourneyReader({ slug, title, description, closing, epigraph, stops, initialStop }: Props) {
  const [active, setActive] = useState(() => Math.max(0, stops.findIndex(stop => stop.id === initialStop)));
  const root = useRef<HTMLDivElement>(null);
  const { saved, save } = useJourneyProgress(slug, stops.map(stop => stop.id));
  const savedIndex = stops.findIndex(stop => stop.id === saved);
  const stop = stops[active];
  const go = useCallback((index: number, history = true) => {
    index = Math.max(0, Math.min(stops.length - 1, index));
    setActive(index);
    save(stops[index].id);
    if (history) {
      const url = new URL(window.location.href);
      url.searchParams.set('chang', stops[index].id);
      window.history.pushState(null, '', url);
    }
  }, [save, stops]);
  useEffect(() => {
    const restore = () => {
      const id = new URLSearchParams(window.location.search).get('chang');
      const index = stops.findIndex(stop => stop.id === id);
      go(Math.max(0, index), false);
    };
    window.addEventListener('popstate', restore);
    return () => window.removeEventListener('popstate', restore);
  }, [go, stops]);
  const keyDown = (event: React.KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (target.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) return;
    if (event.key === 'ArrowRight') { event.preventDefault(); go(active + 1); }
    if (event.key === 'ArrowLeft') { event.preventDefault(); go(active - 1); }
  };
  if (!stop) return null;
  return <div className="jr" ref={root} onKeyDown={keyDown}>
    <header className="jr-hero">
      {/* Ảnh đầu trang là ảnh bìa hành trình (chặng 1), đứng yên; ảnh từng chặng nằm trong bài để không lặp ngay dưới. */}
      <JourneyScene photo={stops[0].photo} />
      <div className="jr-hero-copy">
        <p className="journey-eyebrow">Một hành trình để đọc chậm · {stops.length} điểm dừng</p>
        <h1>{title}</h1><p>{description}</p>
        <a className="journey-cta" href="#journey-reading">Đi vào câu chuyện <span aria-hidden="true">↘</span></a>
        {savedIndex >= 0 && savedIndex !== active && <button className="journey-resume" type="button" onClick={() => go(savedIndex)}>Đọc tiếp nơi đã dừng · Chặng {savedIndex + 1} →</button>}
      </div>
    </header>
    <nav className="jr-itinerary" aria-label="Các điểm dừng của hành trình">
      {stops.map((item, index) => <button type="button" key={item.id} className={index === active ? 'is-active' : ''} aria-current={index === active ? 'step' : undefined} onClick={() => go(index)}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.photo.src} alt="" loading="lazy" /><b>{String(index + 1).padStart(2, '0')}</b><span>{item.title}</span>
      </button>)}
    </nav>
    <div className="jr-layout" id="journey-reading">
      <aside className="jr-context">
        <p className="journey-eyebrow">Đang ở chặng {String(active + 1).padStart(2, '0')} / {String(stops.length).padStart(2, '0')}</p>
        <div className="jr-progress" role="progressbar" aria-label="Vị trí trong hành trình" aria-valuemin={1} aria-valuemax={stops.length} aria-valuenow={active + 1}><span style={{ transform: `scaleX(${(active + 1) / stops.length})` }} /></div>
        {stop.chapter && <a href={stop.chapter.href}>Trong chương {stop.chapter.name} ↗</a>}
        <StopBasis stop={stop} />
        <a href={`/ho-so/${stop.slug}`}>Mở hồ sơ đầy đủ & nguồn ↗</a>
        {stop.connected.length > 0 && <div className="jr-connections"><h3>Từ đây, đi tiếp</h3>{stop.connected.map(link => <a href={link.href} key={link.href}>{link.title} <span aria-hidden="true">↗</span></a>)}</div>}
      </aside>
      <article key={stop.id} className="jr-article">
        <p className="journey-eyebrow">Điểm dừng {String(active + 1).padStart(2, '0')}</p><h2>{stop.title}</h2>
        {stop.arrival && <JourneyWords text={stop.arrival} epigraph={active === 0 ? epigraph : undefined} allusion={stop.allusion} />}
        {active === 0 && epigraph && stop.arrival && <p className="jr-arrival-prose">{stop.arrival}</p>}
        {active > 0 && <figure className={`jr-photo${stop.photo.context ? ' is-context' : ''}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={stop.photo.src} alt={stop.photo.alt} loading="lazy" decoding="async" />
          <figcaption>
            <span className="jr-photo-kind">{stop.photo.label ?? (stop.photo.context ? 'Ảnh bối cảnh' : 'Ảnh tư liệu')}</span>
            {stop.photo.context ? stop.photo.note ?? 'Ảnh của chương, không chụp tại điểm này. ' : ''}{stop.photo.href ? <a href={stop.photo.href} target="_blank" rel="noreferrer">{stop.photo.credit}</a> : stop.photo.credit}
          </figcaption>
        </figure>}
        <p className="jr-summary">{stop.summary}</p>
        <details className="jr-scope"><summary>Phạm vi tư liệu của hồ sơ</summary><p>{stop.scope}</p></details>
        {/* Mục đầu mở sẵn, các mục sau gấp lại thành một dòng tiêu đề để chặng đọc gọn. */}
        {/* Hai mục đầu mở sẵn; mỗi mục ghi loại bằng chứng và tên nguồn, không chỉ mã. */}
        {stop.sections.map((section, index) => <section key={index} id={`jr-muc-${index + 1}`}><details className="jr-fold" open={index < 2}>
          <summary><p className="jr-section-kind"><span className={`epistemic-label kind-${section.kind}`}>{sectionLabels[section.kind]}</span></p><h3>{section.heading}</h3></summary><p>{section.text}</p>
          {section.sourceIds.length > 0 && <div className="jr-citations"><span className="jr-citations-label">Dựa vào</span>{section.sourceIds.map(id => {
            const source = stop.sources.find(source => source.id === id);
            return source
              ? <a key={id} className="jr-cite" href={source.url} title={source.name} target="_blank" rel="noreferrer"><span>{shortName(source.name)}</span><small>{id}</small><b aria-hidden="true">↗</b></a>
              : <span key={id} className="jr-cite is-missing" title="Mã nguồn này chưa có trong danh sách nguồn của hồ sơ"><span>Nguồn chưa khớp</span><small>{id}</small></span>;
          })}</div>}
        </details></section>)}
        {(active < stops.length - 1 ? stop.departure : closing) && <div className="jr-bridge"><p className="journey-eyebrow">{active < stops.length - 1 ? 'Mạch chuyện đi tiếp' : 'Mang theo sau chuyến đi'}</p><p>{active < stops.length - 1 ? stop.departure : closing}</p></div>}
        <nav className="jr-next" aria-label="Chuyển điểm dừng">
          <button type="button" disabled={active === 0} onClick={() => go(active - 1)}>← Chặng trước</button>
          {active < stops.length - 1 ? <button type="button" onClick={() => go(active + 1)}><small>Câu chuyện tiếp theo</small><strong>{stops[active + 1].title} →</strong></button>
            : <a href="/hanh-trinh"><small>Bạn đã đọc đến cuối hành trình</small><strong>Chọn một hành trình khác →</strong></a>}
        </nav>
      </article>
    </div>
  </div>;
}
