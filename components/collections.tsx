import Image from 'next/image';
import { ph } from '@/lib/media';
import { mapToursFor } from '@/lib/map-tours';
import { notFound } from 'next/navigation';
import { ActionForm, Arrow, Breadcrumb, Classification, EvidenceMix, Flash, Motif, Status, StoryCard, categoryTone } from './site';
import { all, contentCitations, one, publicContents, publicTours, publicWords, type Row } from '@/lib/static-data';
import { categories } from '@/lib/catalog';
import { nfc, parseSections, topics } from '@/lib/editorial-model';
import { LexiconPlay } from './interactive/lexicon-play';
import { KnowledgeContext } from './knowledge-context';
import { knowledgeRelated } from '@/lib/knowledge';
import { siteUrl } from '@/lib/site-url';
import { chapterAnchor, storyPosition, type StoryImage } from '@/lib/story';
import { placeImage } from '@/lib/place-photos';
import { contextLabel, contextPhoto, contextPhotoSet, type ContextPhoto } from '@/lib/context-photos';
import { sectionPhotos, textOnly, type DossierPhoto } from '@/lib/dossier-photos';
import { LocatorMap } from './interactive/locator-map';
import { TabIntoView } from './interactive/tab-into-view';
import { DossierFestivals } from './festivals';
import { Milestones, NarrativeText, SectionHead, VoiceShift, WordsRise } from './narrative';
import { DossierProgress } from './interactive/narrative-motion';
import { MoreGrid } from './interactive/more-grid';
import { interleave, milestones } from '@/lib/narrative';
import { dossierTags, dossierThreads, type Thread } from '@/lib/dossier-links';
import { NextSteps } from './next-steps';

export const collectionDescriptions: Record<string, { intro: string; note: string }> = {
  'dat-nam-bo': {
    intro: 'Tên đất, nhà cổ, chợ trên sông. Mỗi cách giải thích được đặt đúng chỗ của nó: tư liệu là tư liệu, giai thoại là giai thoại.',
    note: 'Giả thuyết về tên đất được ghi riêng với sự kiện lịch sử. Địa chỉ theo tư liệu không xác nhận ranh giới hành chính hay tuyến tham quan hiện tại.',
  },
  'nep-xua': {
    intro: 'Cưới hỏi, đám giỗ, tang lễ, nếp nhà và nếp sống của người Hoa, người Chăm, kể qua những gia đình và người nghiên cứu đã được ghi lại. Ý nghĩa là gì, ở đâu làm vậy, điều nào chỉ là quan niệm dân gian?',
    note: 'Không có một trình tự nghi lễ đúng cho mọi gia đình. Hồ sơ còn thiếu tư liệu về địa bàn, thời kỳ hoặc quyền sử dụng tiếp tục được giữ ở bản nháp.',
  },
  'tieng-que-minh': {
    intro: 'Bậu, qua, mần, bển, hổng. Tra nghĩa, xem ngữ cảnh, lật thẻ và thử trắc nghiệm. Mỗi mục từ đều dẫn về nguồn ghi chép.',
    note: 'Các từ không mặc định chỉ có ở Nam Bộ. Câu ví dụ do ban biên soạn đặt và được ghi rõ như vậy, không phải ca dao hay lời kể sưu tầm.',
  },
  'loi-nguoi-xua': {
    intro: 'Ca dao, tục ngữ và chuyện kể: hai câu trong sách Huỳnh Tịnh Của năm 1897, lời ca của người mở đất, truyện dóc bác Ba Phi, những bản kể về bà Đen, ông Đạo Dừa và Gò Tháp.',
    note: 'Mỗi câu ghi rõ loại hình và nơi ghi. Truyền thuyết được gắn nhãn truyền thuyết, tách khỏi tư liệu lịch sử; có mặt trong sách in ở Sài Gòn không chứng minh câu chỉ thuộc Nam Bộ.',
  },
  'le-hoi': {
    intro: 'Đón năm mới, gặp nhau bên bờ sông, ngước nhìn mùa trăng. Đọc Chôl Chnăm Thmây, Oóc Om Bóc, dâng y Kathina, lễ Nghinh Ông, miếu Ông Tà, miếu Thiên Hậu và Lăng Ông qua những tư liệu có thể lần theo.',
    note: 'Lịch truyền thống và một mùa lễ được ghi nhận không thay cho thông báo tổ chức năm nay. Niềm tin tâm linh được trình bày là niềm tin của cộng đồng, không phải kết luận khoa học.',
  },
  'dau-xua': {
    intro: 'Di sản sống qua tiếng đờn, người diễn và bàn tay làm nghề: đờn ca tài tử, sân khấu Rô Băm và nghề bánh pía.',
    note: 'Hồ sơ ghi danh và câu chuyện người thực hành có phạm vi chứng minh khác nhau. Danh hiệu di sản không tự cấp quyền sử dụng bản nhạc, ảnh biểu diễn hoặc sản phẩm của nghệ nhân.',
  },
};

export function DossierCards({ items, preview = false }: { items: Row[]; preview?: boolean }) {
  const seen = new Set<string>();
  return <MoreGrid>{items.map(c => <StoryCard key={c.id} item={c} preview={preview} seen={seen} />)}</MoreGrid>;
}

function Chip({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return <a className={`nb-chip ${on ? 'is-on' : ''}`} href={href} aria-current={on ? 'true' : undefined}>{children}</a>;
}

export async function CollectionPage({ slug, params, user }: { slug: string; params: Record<string, string | undefined>; user: Row | null }) {
  const collection = categories.find(c => c.slug === slug);
  const copy = collectionDescriptions[slug];
  if (!collection || !copy) notFound();
  const tone = categoryTone[slug];
  const types = collection.types.join(',');
  const allItems = await publicContents('', types);
  let filtered = params.q ? await publicContents(params.q, types) : [...allItems];
  if (params.topic) filtered = filtered.filter(c => c.topic === params.topic);
  if (params.area) filtered = filtered.filter(c => c.historical_area === params.area);
  if (params.word_type) filtered = filtered.filter(c => c.part_of_speech === params.word_type);
  const priority = ['E020', 'E021', 'NBS-BINH-THUY', 'NBS-CHO-NOI', 'E001', 'E008', 'E029', 'E030', 'E031', 'E032', 'E033'];
  const rank = (id: string) => (priority.indexOf(id) < 0 ? 999 : priority.indexOf(id));
  if (params.sort === 'az') filtered.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
  else if (!params.q) filtered.sort((a, b) => rank(a.id) - rank(b.id));
  const availableTopics = [...new Set(allItems.map(c => c.topic).filter(Boolean))] as string[];
  const wordTypes = [...new Set(allItems.map(c => c.part_of_speech).filter(Boolean))] as string[];
  const words = slug === 'tieng-que-minh' ? await publicWords() : [];
  const base = `/chuyen-muc/${slug}`;
  const link = (patch: Record<string, string | undefined>) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries({ ...params, ...patch })) if (v && ['q', 'topic', 'word_type', 'sort', 'area'].includes(k)) next.set(k, v);
    const qs = next.toString();
    return qs ? `${base}?${qs}` : base;
  };
  const isWords = slug === 'tieng-que-minh';
  const unit = isWords ? 'mục từ' : 'hồ sơ';
  const heroItem = allItems.find(i => i.image_url);
  const filtering = Boolean(params.q || params.topic || params.word_type || params.area || params.sort);
  const featured = !isWords && !filtering && filtered.length > 3 ? (filtered.find(i => i.image_url) ?? filtered[0]) : undefined;
  const grid = featured ? filtered.filter(i => i !== featured) : filtered;

  return (
    <main id="main" className="wrap page">
      <Breadcrumb items={[{ label: 'Khám phá', href: '/kham-pha' }, { label: collection.name }]} />
      <header className={`coll-hero tone-${tone}`}>
        <div className="coll-hero-copy">
          <p className="coll-sub">{collection.subtitle}</p>
          <h1>{nfc(collection.name)}</h1>
          <p className="coll-intro">{copy.intro}</p>
          <p className="coll-count">{allItems.length ? `${allItems.length} ${unit} đã công bố` : 'Đang biên soạn'}</p>
        </div>
        {heroItem ? (
          <figure className="coll-hero-photo">
            <span className="ph" style={ph(heroItem.image_url)}><Image src={heroItem.image_url} alt="" width={960} height={720} priority quality={85} sizes="(max-width: 900px) 100vw, 44vw" /></span>
            <figcaption>Ảnh trong hồ sơ <a href={`/ho-so/${heroItem.slug}`}>{nfc(heroItem.title)}</a>: {heroItem.image_author}, {heroItem.image_license}</figcaption>
          </figure>
        ) : allItems.some(i => !textOnly(String(i.id))) ? (() => {
          // Chuyên mục chưa có ảnh tư liệu: ảnh bối cảnh có nhãn, ghi công riêng (không phải ảnh của hồ sơ nào).
          const first = allItems.find(i => !textOnly(String(i.id)))!;
          const cp = contextPhoto(String(first.id), first.category);
          return (
            <figure className="coll-hero-photo">
              <span className="ph" style={ph(cp.url)}><Image src={cp.url} alt={cp.alt} width={960} height={720} priority quality={85} sizes="(max-width: 900px) 100vw, 44vw" style={cp.position ? { objectPosition: cp.position } : undefined} /><span className="nb-ctx-badge" data-kind={cp.kind}>{contextLabel(cp)}</span></span>
              <figcaption>{cp.kind ? <>Ảnh trong hồ sơ <a href={`/ho-so/${first.slug}`}>{nfc(first.title)}</a>: </> : 'Ảnh bối cảnh, không chụp riêng cho chuyên mục: '}{cp.caption} {cp.author}, <a href={cp.source_url} target="_blank" rel="noreferrer">{cp.license_name}</a></figcaption>
            </figure>
          );
        })() : <div className="coll-hero-motif" aria-hidden="true"><Motif kind={collection.motif} /></div>}
      </header>
      <nav className="nb-collection-tabs" aria-label="Các chuyên mục">
        <span className="nb-collection-tabs-label">Chuyên mục</span>
        {categories.map(c => <a key={c.slug} href={`/chuyen-muc/${c.slug}`} aria-current={slug === c.slug ? 'page' : undefined}>{nfc(c.name)}</a>)}
      </nav>
      <TabIntoView selector=".nb-collection-tabs" />

      {isWords && words.length > 0 && <LexiconPlay words={words} />}

      {allItems.length > 0 && (
        <div className="nb-filter">
          <form className="search-form" action={base} method="get" role="search">
            <label className="sr-only" htmlFor="collection-q">{isWords ? 'Tìm từ, nghĩa hoặc ngữ cảnh' : 'Tìm bài, địa danh hoặc chủ đề'}</label>
            <svg className="nb-search-glyph" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="2.4" /><path d="m16 16 4.5 4.5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" /></svg>
            <input id="collection-q" name="q" defaultValue={params.q} maxLength={160} placeholder={isWords ? 'Ví dụ: bậu, làm, xưng hô' : 'Gõ có dấu hay không dấu đều được'} />
            {params.topic && <input type="hidden" name="topic" value={params.topic} />}
            {params.word_type && <input type="hidden" name="word_type" value={params.word_type} />}
            <button type="submit" aria-label="Tìm"><Arrow /></button>
          </form>
          {availableTopics.length > 1 && (
            <div className="nb-filter-row">
              <span>Chủ đề</span>
              <Chip href={link({ topic: undefined })} on={!params.topic}>Tất cả</Chip>
              {availableTopics.map(t => <Chip key={t} href={link({ topic: t })} on={params.topic === t}>{topics[t] ?? t}</Chip>)}
            </div>
          )}
          {isWords && wordTypes.length > 1 && (
            <div className="nb-filter-row">
              <span>Loại từ</span>
              <Chip href={link({ word_type: undefined })} on={!params.word_type}>Tất cả</Chip>
              {wordTypes.map(t => <Chip key={t} href={link({ word_type: t })} on={params.word_type === t}>{t}</Chip>)}
            </div>
          )}
          <div className="nb-filter-row">
            <span>Sắp xếp</span>
            <Chip href={link({ sort: undefined })} on={params.sort !== 'az'}>Nên đọc trước</Chip>
            <Chip href={link({ sort: 'az' })} on={params.sort === 'az'}>Tên A–Z</Chip>
          </div>
          <p className="collection-count" role="status">
            {filtered.length} {unit}{params.q ? ` cho “${nfc(params.q)}”` : ''}
            {(params.q || params.topic || params.word_type) && <> · <a className="nb-text-button" href={base}>Xóa bộ lọc</a></>}
          </p>
        </div>
      )}

      {featured && (
        <article className={`coll-feature tone-${tone}`}>
          <a className={`coll-feature-media ${featured.image_url ? 'ph' : ''}`} href={`/ho-so/${featured.slug}`} tabIndex={-1} aria-hidden="true" style={ph(featured.image_url)}>
            {featured.image_url || textOnly(String(featured.id)) ? featured.image_url && <Image src={featured.image_url} alt="" width={1200} height={800} sizes="(max-width: 900px) 100vw, 55vw" /> : (() => { const fp = contextPhoto(String(featured.id), featured.category); return <><Image src={fp.url} alt="" width={1200} height={800} sizes="(max-width: 900px) 100vw, 55vw" /><span className="nb-ctx-badge" data-kind={fp.kind}>{contextLabel(fp)}</span></>; })()}
          </a>
          <div className="coll-feature-body">
            <p className="coll-sub">Nên đọc trước</p>
            <h2><a href={`/ho-so/${featured.slug}`}>{nfc(featured.title)}</a></h2>
            <p>{featured.introduction || featured.summary}</p>
            <EvidenceMix sectionsJson={featured.sections_json} />
            {featured.image_url && <small className="nb-story-credit">Ảnh: {featured.image_author}, {featured.image_license}</small>}
          </div>
        </article>
      )}
      {filtered.length ? <DossierCards items={grid} /> : (
        <div className="empty-state">
          <Motif kind={collection.motif} />
          <h2>{allItems.length ? 'Không có kết quả phù hợp' : 'Chuyên mục đang biên soạn'}</h2>
          <p>{allItems.length ? 'Thử một từ khóa hoặc bộ lọc khác.' : 'Những hồ sơ đầu tiên đang được đối chiếu nguồn và quyền sử dụng. Trong lúc chờ, ghé các chuyên mục đã mở nhé.'}</p>
          {allItems.length ? <a className="button outline" href={base}>Xóa bộ lọc</a> : <a className="button" href="/kham-pha">Xem các hồ sơ đã có <Arrow /></a>}
          {!allItems.length && user && ['admin', 'editor', 'researcher'].includes(user.role) && <a className="nb-text-button" href="/quan-tri/ban-thao">Mở bàn bản thảo</a>}
        </div>
      )}
      <p className="nb-note">{copy.note}</p>
      <NextSteps ids={allItems.map(i => String(i.id))} />
    </main>
  );
}

/** Câu đầu của một đoạn (tới dấu chấm đầu tiên có khoảng trắng sau), để làm dòng tóm tắt. */
function firstSentence(text: string) {
  const m = text.match(/^.+?[.!?…](?=\s|$)/);
  return m ? m[0] : text;
}

/** Ghi công sau chú thích: bỏ tên tác giả khi chú thích đã nêu tên. */
function credit(img: { caption: string; author: string }) {
  return img.caption.includes(img.author) ? '' : `${img.author}, `;
}

/** Tên nguồn rút gọn cho chip (tên đầy đủ trong title và ở mục Nguồn tham khảo). */

function shortSource(name: string, max = 56) {
  if (name.length <= max) return name;
  const cut = name.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 12)).replace(/[,;:.–-]\s*$/, '')}…`;
}

/** Ảnh chương dùng như ảnh tư liệu khi chính ảnh ấy chụp đúng nơi của hồ sơ. */
function storyMedia(img: StoryImage, id: string): Row {
  return { id, kind: 'image', url: img.url, width: img.width, height: img.height, caption: img.caption, author: img.author, source_url: img.source_url,
    license_name: img.license_name, license_url: img.license_url, modifications: img.modifications, attribution: img.attribution };
}

/** Ảnh chọn riêng cho một mục (lib/dossier-photos): ảnh tư liệu đúng nơi, hoặc ảnh minh họa có ghi nơi chụp. */
function SectionFigure({ img }: { img: DossierPhoto }) {
  return (
    <figure className="nx-context nx-section-photo">
      <div className="ph" style={ph(img.url)}>
        <Image src={img.url} alt={img.alt} width={img.width} height={img.height} quality={75} sizes="(max-width: 900px) 100vw, 760px" style={{ aspectRatio: `${img.width} / ${img.height}`, ...(img.position ? { objectPosition: img.position } : {}) }} />
        <span className="nb-ctx-badge" data-kind={img.kind}>{contextLabel(img)}</span>
      </div>
      {/* Chú thích đã nói ảnh là gì, chụp ở đâu; nhãn trên ảnh nói loại ảnh. Ghi công chỉ còn tác giả và giấy phép. */}
      <figcaption>{img.caption} <span className="dv-credit">{credit(img)}<a href={img.source_url} target="_blank" rel="noreferrer">{img.license_name}</a></span></figcaption>
    </figure>
  );
}

/** Ảnh bối cảnh xen giữa các mục: ảnh thật có giấy phép, nói rõ không chụp riêng cho hồ sơ. */
function ContextFigure({ img }: { img: ContextPhoto }) {
  return (
    <figure className="nx-context">
      <div className="ph" style={ph(img.url)}>
        <Image src={img.url} alt={img.alt} width={1600} height={1067} quality={75} sizes="(max-width: 900px) 100vw, 760px" style={img.position ? { objectPosition: img.position } : undefined} />
        <span className="nb-ctx-badge">Ảnh bối cảnh</span>
      </div>
      <figcaption>{img.caption} <span className="dv-credit">Ảnh bối cảnh, không chụp riêng cho hồ sơ: {credit(img)}<a href={img.source_url} target="_blank" rel="noreferrer">{img.license_name}</a></span></figcaption>
    </figure>
  );
}

/** Khung hình mở đầu cho hồ sơ chưa có ảnh đúng nội dung: bản đồ vị trí (nếu có tọa độ) và ảnh bối cảnh, nói rõ nó là gì. */
function DossierVisual({ title, area, loc, img, hasGallery }: { title: string; area?: string | null; loc: { id: string; lat: number; lng: number } | null; img: ContextPhoto; hasGallery: boolean }) {
  return (
    <div className={`nb-dossier-visual nx-cover${loc ? ' has-map' : ''}`} id={hasGallery ? undefined : 'hinh-anh'}>
      {loc && (
        <figure className="dv-map">
          <LocatorMap lat={loc.lat} lng={loc.lng} label={title} />
          <figcaption>
            <span className="dv-kind is-map">Vị trí</span>
            {area ? `${area} · ` : ''}tọa độ đề xuất từ tư liệu biên tập, chưa đối chiếu tại chỗ.{' '}
            <a href={`/ban-do?diem=${encodeURIComponent(loc.id)}`}>Mở trên Bản đồ di sản ›</a>
          </figcaption>
        </figure>
      )}
      {loc && <a className="dv-map-link" href={`/ban-do?diem=${encodeURIComponent(loc.id)}`}>Vị trí{area ? `: ${area}` : ''} · mở trên Bản đồ di sản ›</a>}
      <figure className="dv-photo">
        <div className="ph" style={ph(img.url)}>
          <Image src={img.url} alt={img.alt} width={1600} height={1067} priority quality={85} sizes={loc ? '(max-width: 900px) 100vw, 60vw' : '(max-width: 1260px) 100vw, 1200px'} style={img.position ? { objectPosition: img.position } : undefined} />
        </div>
        {img.kind ? (
          <figcaption>
            <span className="dv-kind" data-kind={img.kind}>{contextLabel(img)}{img.kind === 'minh-hoa' && img.place ? ` · ${img.place}` : ''}</span>
            {img.caption}{' '}
            <span className="dv-credit">{credit(img)}<a href={img.source_url} target="_blank" rel="noreferrer">{img.license_name}</a></span>
          </figcaption>
        ) : (
          <figcaption>
            <span className="dv-kind">Ảnh bối cảnh{img.chapter ? ` · Chương ${img.chapter.n} ${img.chapter.name}` : ''}</span>
            Không chụp riêng cho hồ sơ này; hồ sơ chưa có ảnh đúng nội dung được cấp quyền. Ảnh: {img.caption}{' '}
            <span className="dv-credit">{credit(img)}<a href={img.source_url} target="_blank" rel="noreferrer">{img.license_name}</a></span>
          </figcaption>
        )}
      </figure>
    </div>
  );
}

export function DocumentaryImage({ media: m, eager = false }: { media: Row; eager?: boolean }) {
  return (
    <figure className="documentary-photo">
      <div className="ph photo-frame" style={ph(m.url)}>
        <Image src={m.url} alt={m.caption} width={m.width ?? 1600} height={m.height ?? 1067} sizes="(max-width: 640px) 100vw, (max-width: 1260px) 96vw, 1200px" quality={eager ? 85 : 75} unoptimized={!String(m.url).startsWith('/')} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} />
      </div>
      <figcaption>
        <strong>{m.caption}</strong>
        <span>{m.author}, <a href={m.source_url} target="_blank" rel="noreferrer">Wikimedia Commons</a>, <a href={m.license_url} target="_blank" rel="noreferrer">{m.license_name}</a></span>
        <details>
          <summary>Nguồn, giấy phép và thay đổi ảnh</summary>
          <dl>
            <dt>Tác giả</dt><dd>{m.author}</dd>
            <dt>Nguồn gốc</dt><dd><a href={m.source_url} target="_blank" rel="noreferrer">Trang hồ sơ ảnh trên Commons</a></dd>
            <dt>Giấy phép</dt><dd><a href={m.license_url} target="_blank" rel="noreferrer">{m.license_name}</a></dd>
            <dt>Thay đổi ảnh</dt><dd>{m.modifications}</dd>
            <dt>Ghi công</dt><dd>{m.attribution}</dd>
          </dl>
        </details>
      </figcaption>
    </figure>
  );
}

export async function PublicDossier({ article: c, user, params }: { article: Row; user: Row | null; params: Record<string, string | undefined> }) {
  const [citations, media, dialect, allRelated, tours] = await Promise.all([
    contentCitations(c.id),
    all("SELECT * FROM media_assets WHERE content_id=? AND review_status='accepted'", c.id),
    one('SELECT * FROM dialect_entries WHERE content_id=?', c.id),
    knowledgeRelated(c.id, 3).then(links => links.map(link => link.item)),
    publicTours(),
  ]);
  const related = allRelated.filter(x => x.id !== c.id).slice(0, 3);
  const relatedTours = [];
  for (const t of tours) { if (await one('SELECT id FROM tour_stops WHERE tour_id=? AND content_id=?', t.id, c.id)) relatedTours.push(t); }
  const [threads, tags] = await Promise.all([dossierThreads(c.id, related.map(r => r.id)), dossierTags(c.id)]);
  return <DossierView article={c} citations={citations} media={media} dialect={dialect} related={related} tours={relatedTours} user={user} params={params} story={await storyNav(c.id)} threads={threads} tags={tags} />;
}

/** Vị trí của hồ sơ trong câu chuyện sáu chương và hai bài kề bên, để đọc liền mạch từ đầu đến cuối. */
type StoryLink = { href: string; title: string; summary: string; chapter: string | null };
type StoryNavData = { chapter: { n: number; name: string; href: string }; index: number; total: number; order: number; count: number; prev: StoryLink | null; next: StoryLink | null };
async function storyNav(id: string): Promise<StoryNavData | null> {
  const pos = storyPosition(id);
  if (!pos) return null;
  const rows = new Map((await publicContents()).map(r => [r.id, r]));
  const link = (x: typeof pos.prev): StoryLink | null => {
    const r = x && rows.get(x.id);
    if (!x || !r) return null;
    return { href: `/ho-so/${r.slug}`, title: nfc(r.title), summary: r.summary, chapter: x.chapter.n !== pos.chapter.n ? `Chương ${x.chapter.n} · ${x.chapter.name}` : null };
  };
  return { chapter: { n: pos.chapter.n, name: pos.chapter.name, href: `/#${chapterAnchor(pos.chapter)}` }, index: pos.index, total: pos.total, order: pos.order, count: pos.count, prev: link(pos.prev), next: link(pos.next) };
}

const threadKind = { place: 'Nơi chốn', time: 'Thời kỳ', person: 'Nhân vật' } as const;

/** Ba sợi dây nối hồ sơ này với các hồ sơ khác: cùng nơi, cùng thời, cùng người được nhắc. */
function Threads({ threads }: { threads: Thread[] }) {
  if (!threads.length) return null;
  return (
    <section className="threads" id="soi-day" aria-labelledby="soi-day-h">
      <h3 id="soi-day-h" className="go-on-h">Hồ sơ này nối với</h3>
      <div className="threads-grid" data-n={threads.length}>
        {threads.map((t, n) => (
          <div className={`thread is-${t.kind}`} key={t.kind + t.label} id={threads.findIndex(x => x.kind === t.kind) === n ? `soi-day-${t.kind}` : undefined}>
            <p className="thread-kind"><ThreadGlyph kind={t.kind} />{threadKind[t.kind]}</p>
            <h4>{t.label}</h4>
            <ol>
              {t.items.slice(0, 3).map(i => (
                <li key={i.slug}><a href={`/ho-so/${i.slug}`}><strong>{i.title}</strong>{i.note && <span>{i.note}</span>}</a></li>
              ))}
            </ol>
            {t.more && <a className="thread-more" href={t.more.href}>{t.more.label} <Arrow /></a>}
          </div>
        ))}
      </div>
    </section>
  );
}

function ThreadGlyph({ kind }: { kind: Thread['kind'] }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === 'place' && <><path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z" /><circle cx="12" cy="10" r="2.3" /></>}
      {kind === 'time' && <><circle cx="12" cy="12" r="8" /><path d="M12 7.5V12l3 2" /></>}
      {kind === 'person' && <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1-3.6 3.8-5.5 7-5.5s6 1.9 7 5.5" /></>}
    </svg>
  );
}

function StoryNav({ story }: { story: StoryNavData }) {
  return (
    <nav className="story-next" id="doc-tiep" aria-label="Đọc tiếp trong câu chuyện">
      {story.prev ? (
        <a href={story.prev.href} className="is-prev"><small>← {story.prev.chapter ?? 'Bài trước'}</small><strong>{story.prev.title}</strong></a>
      ) : <a href="/#muc-luc" className="is-prev"><small>← Mục lục</small><strong>Về đầu câu chuyện</strong></a>}
      {story.next ? (
        <a href={story.next.href} className="is-next"><small>{story.next.chapter ? `Sang ${story.next.chapter}` : 'Bài tiếp theo'} →</small><strong>{story.next.title}</strong><span>{story.next.summary}</span></a>
      ) : <a href="/#ket" className="is-next"><small>Kết →</small><strong>Câu chuyện còn tiếp</strong><span>Bản đồ di sản, hành trình và lời kể của bạn.</span></a>}
    </nav>
  );
}

export function DossierView({ article: c, citations, media, dialect, related, tours, user, params = {}, preview = false, story = null, threads = [], tags }: { article: Row; citations: Row[]; media: Row[]; dialect: Row | null; related: Row[]; tours: Row[]; user: Row | null; params?: Record<string, string | undefined>; preview?: boolean; story?: StoryNavData | null; threads?: Thread[]; tags?: { places: string[]; era: string | null; people: string[] } }) {
  const has = (k: Thread['kind']) => threads.some(t => t.kind === k);
  const sections = parseSections(c.sections_json ?? '[]');
  const ownPlace = placeImage(String(c.slug));
  const images = [...media.filter(m => m.kind === 'image'), ...(ownPlace ? [storyMedia(ownPlace, `place-${c.id}`)] : [])];
  const cover = !dialect ? images[0] : undefined;
  // Mọi hồ sơ đều mở bằng hình: ảnh đúng nơi nếu có; nếu không, bản đồ vị trí (khi có tọa độ) và ảnh bối cảnh của chương, ghi rõ là bối cảnh.
  const loc = c.map_location as { id: string; lat: number; lng: number } | null;
  const visual = !cover && !preview;
  const gallery = cover ? images.slice(1) : images;
  const showGallery = gallery.length > 0 || (images.length === 0 && !visual);
  const audio = dialect?.audio_asset_id ? media.find(m => m.id === dialect.audio_asset_id && m.kind === 'audio') : null;
  const collection = categories.find(item => (item.types as readonly string[]).includes(c.category)) ?? categories[0];
  const back = preview ? `/quan-tri/ban-thao/${c.id}` : `/ho-so/${c.slug}`;
  const mapStops = preview ? [] : mapToursFor(c.id);
  const hasJourneys = tours.length > 0 || mapStops.length > 0;
  const words = (sections.length ? sections.map(x => x.text).join(' ') : String(c.body ?? '')).split(/\s+/).filter(Boolean).length + String(c.introduction ?? '').split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  // Ảnh tư liệu xen giữa các mục thay vì dồn cuối bài; bài không chia mục thì giữ khối "Hình ảnh" như cũ.
  // Thân bài dài mà ít ảnh tư liệu: xen thêm ảnh bối cảnh (có nhãn), khoảng hai mục một ảnh, tối đa 4, không lặp ảnh trên trang.
  // Ảnh chọn riêng cho từng mục (đúng nội dung). Hồ sơ đã có ảnh chọn riêng thì không chèn thêm ảnh bối cảnh chung của chương.
  const secPhotos = preview ? new Map<number, DossierPhoto>() : sectionPhotos(String(c.id), sections.map(x => x.heading));
  const bare = textOnly(String(c.id));
  const opener = visual && !bare ? contextPhoto(String(c.id), c.category) : null;
  const curated = secPhotos.size > 0 || Boolean(opener?.kind);
  const onPage = new Set<string>([...images.map(m => String(m.url)), ...(opener ? [opener.url] : []), ...[...secPhotos.values()].map(p => p.url)]);
  const extra = preview || curated || bare || sections.length < 3 ? [] : contextPhotoSet(String(c.id), c.category, Math.min(4, Math.ceil(sections.length / 2)) - gallery.length, onPage);
  const slots = sections.length > 1 ? interleave(sections.length, gallery.length + extra.length) : new Map<number, number[]>();
  const inline = slots.size > 0;
  const firstSlot = inline ? Math.min(...slots.keys()) : -1;
  const timeline = milestones(sections);
  const toc = [
    ...(dialect ? [{ href: '#nghia-tu', label: 'Nghĩa, ngữ cảnh, phát âm' }] : []),
    ...(timeline.length ? [{ href: '#dong-thoi-gian', label: `Các mốc thời gian (${timeline.length})` }] : []),
    ...sections.map((x, i) => ({ href: `#muc-${i + 1}`, label: x.heading, kind: x.kind })),
    ...(showGallery && !inline ? [{ href: '#hinh-anh', label: 'Hình ảnh' }] : []),
    { href: '#nguon-tham-khao', label: `Nguồn tham khảo (${citations.length})` },
    // Phần cuối bài gộp làm một mục: mục lục bên phải chỉ còn các mục của bài, đỡ dài và đỡ dồn.
    { href: story ? '#doc-tiep' : '#di-tiep', label: 'Đọc tiếp' },
  ];
  return (
    <main id="main" className={`wrap page nb-dossier tone-${categoryTone[collection.slug]}`}>
      {/* Hồ sơ thuộc câu chuyện: đường dẫn theo chương (khớp với Bài trước / Bài tiếp theo); chuyên mục vẫn hiện thành nhãn nhỏ. */}
      <Breadcrumb items={story ? [{ label: `Chương ${story.chapter.n} · ${story.chapter.name}`, href: story.chapter.href }, { label: c.title }] : [{ label: collection.name, href: `/chuyen-muc/${collection.slug}` }, { label: c.title }]} />
      <Flash params={params} />
      {preview && (
        <div className="notice" role="status">
          <strong>Xem trước bản chuẩn bị nguồn.</strong>{' '}
          {c.live_slug ? <a className="text-link" href={`/ho-so/${c.live_slug}`}>Bài này đã được duyệt và công bố</a> : <>Trạng thái CMS: {c.cms_status ?? 'chưa nhập'}. Bản chuẩn bị không tự công bố.</>}
          <p><a className="text-link" href="/quan-tri/ban-thao">Về bàn bản thảo</a></p>
        </div>
      )}
      {!preview && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.summary ?? c.introduction,
          inLanguage: 'vi', url: `${siteUrl}/ho-so/${c.slug}`, image: cover ? [`${siteUrl}${cover.url}`] : undefined,
          dateModified: c.updated_at, publisher: { '@type': 'Organization', name: 'Nam Bộ Ký Sự' },
          isPartOf: { '@type': 'CollectionPage', name: collection.name, url: `${siteUrl}/chuyen-muc/${collection.slug}` },
          citation: citations.filter(e => e.source_url).map(e => ({ '@type': 'CreativeWork', name: e.source_name, url: e.source_url })),
          contentLocation: c.historical_area ? { '@type': 'Place', name: c.historical_area } : undefined,
        }).replace(/</g, '\\u003c') }} />
      )}
      <div className="read-progress" aria-hidden="true" />
      <header className="nb-dossier-hero">
        {story && <p className="story-pill">Bài {story.index + 1}/{story.total} của chương {story.chapter.n} <span aria-hidden="true">·</span> <a className="coll-chip" href={`/chuyen-muc/${collection.slug}`}>Chuyên mục {collection.name}</a></p>}
        <p className="eyebrow">{topics[c.topic] ?? collection.subtitle}</p>
        <h1 className={`dossier-title ${c.content_kind === 'dialect' ? 'is-word' : ''}`}><WordsRise text={nfc(c.title)} /></h1>
        <p className="dossier-intro">{c.introduction || c.summary}</p>
        <p className="dossier-meta">
          <Classification value={c.classification} />
          {preview ? <Status status={c.cms_status ?? 'draft'} /> : <span>Hồ sơ {c.id} · bản duyệt {c.revision}</span>}
          {c.historical_area && <span>{c.historical_area}</span>}
          <span>{minutes} phút đọc</span>
          <a href="#nguon-tham-khao">{citations.length} nguồn</a>
        </p>
        {tags && (tags.places.length > 0 || tags.era || tags.people.length > 0) && (
          <p className="dossier-tags" aria-label="Nơi chốn, thời kỳ và nhân vật trong bài">
            {tags.places.map(p => has('place') ? <a key={p} className="tag is-place" href="#soi-day-place"><ThreadGlyph kind="place" />{p}</a> : <span key={p} className="tag is-place"><ThreadGlyph kind="place" />{p}</span>)}
            {tags.era && (has('time') ? <a className="tag is-time" href="#soi-day-time"><ThreadGlyph kind="time" />{tags.era}</a> : <span className="tag is-time"><ThreadGlyph kind="time" />{tags.era}</span>)}
            {tags.people.slice(0, 3).map(p => has('person') ? <a key={p} className="tag is-person" href="#soi-day-person"><ThreadGlyph kind="person" />{p}</a> : <span key={p} className="tag is-person"><ThreadGlyph kind="person" />{p}</span>)}
          </p>
        )}
      </header>
      {cover && <div className="nb-dossier-cover nx-cover"><DocumentaryImage media={cover} eager /></div>}
      {opener && <DossierVisual title={nfc(c.title)} area={c.historical_area} loc={loc} img={opener} hasGallery={images.length > 0} />}
      <div className="dossier-layout">
        <article className="dossier-main">
          <div className="dossier-lead">
            {/* Một thẻ thay ba khối: câu đầu của phạm vi hiện sẵn, bấm để đọc đủ; thành phần bài nằm cùng thẻ (03/12/2026). */}
            {c.scope_note ? (
              <div className="dossier-scope-card">
                <details className="dossier-scope">
                  <summary><strong>Phạm vi bài viết</strong><span className="scope-lede" aria-hidden="true">{firstSentence(String(c.scope_note))}</span><span className="scope-more"><span className="m-closed">Xem đủ</span><span className="m-open">Thu gọn</span></span></summary>
                  <p>{c.scope_note}</p>
                </details>
                {sections.length > 0 && <div className="dossier-mix"><span>Bài này gồm</span><EvidenceMix sectionsJson={c.sections_json} /></div>}
              </div>
            ) : sections.length > 0 && <div className="dossier-mix"><span>Bài này gồm</span><EvidenceMix sectionsJson={c.sections_json} /></div>}
            <details className="toc-mobile">
              <summary>Trong bài này</summary>
              <nav aria-label="Mục lục bài"><ol>{toc.map(t => <li key={t.href}><a href={t.href}>{t.label}</a></li>)}</ol></nav>
            </details>
          </div>
          {!preview && <DossierFestivals contentId={c.id} />}

          {dialect && (
            <section className="lexicon-panel" id="nghia-tu">
              <p className="eyebrow">{dialect.part_of_speech}</p>
              <h2>Nghĩa và ngữ cảnh</h2>
              <p className="lexicon-meaning">{dialect.meaning}</p>
              <p>{dialect.usage_context}</p>
              <h3>Ví dụ</h3>
              <p className="usage-example">{dialect.example}</p>
              <p className="help-text">{dialect.example_note}</p>
              <p className="help-text">{dialect.regional_scope}</p>
              <div className="audio-field">
                <h3>Phát âm</h3>
                {audio ? (
                  <>
                    <audio controls preload="none" src={audio.url} aria-label={`Bản ghi phát âm từ ${dialect.headword}`} />
                    <p className="help-text">Giọng đọc: {audio.author}, <a href={audio.source_url}>nguồn</a>, <a href={audio.license_url}>{audio.license_name}</a></p>
                  </>
                ) : <p className="sound-unavailable">Chưa có bản ghi phát âm được cấp quyền. Dự án không dùng giọng máy đọc thay cho bản ghi thật.</p>}
              </div>
              {!preview && <p className="lexicon-cta"><a className="button" href="/chuyen-muc/tieng-que-minh#choi">Ôn từ này bằng thẻ lật</a></p>}
            </section>
          )}

          {timeline.length > 0 && <Milestones items={timeline} />}

          {sections.length ? sections.map((s, i) => (
            <div className="nx-chapter" key={i}>
              {i > 0 && sections[i - 1].kind !== s.kind && <VoiceShift kind={s.kind} />}
              <section className={`dossier-section nx-section kind-${s.kind}`} id={`muc-${i + 1}`} data-nx>
                <SectionHead index={i} total={sections.length} kind={s.kind} />
                <h2>{s.heading}</h2>
                <NarrativeText text={s.text} dropCap={i === 0} />
                {/* Một dòng chữ: số khớp danh sách Nguồn tham khảo, kèm tên ngắn; mã nguồn để trong title. */}
                {s.sourceIds.length > 0 && <p className="section-sources"><span>Nguồn:</span>{' '}
                  {[...new Set(s.sourceIds)].map((sid, k) => { const n = citations.findIndex(x => x.source_id === sid); const e = citations[n]; return <span key={sid}>{k > 0 && <span aria-hidden="true">{'\u00a0·'} </span>}{e
                    ? <a href={`#nguon-${e.id}`} title={`${e.source_name} (${sid})`}>[{n + 1}] {shortSource(String(e.source_name))}</a>
                    : <span className="is-missing" title={`Mã ${sid} chưa có trong danh sách nguồn`}>[?] Nguồn chưa khớp{preview ? ` (${sid})` : ''}</span>}</span>; })}
                </p>}
              </section>
              {secPhotos.get(i) && (
                <div className="nx-figure is-context" data-nx key={`sec-${i}`}>
                  <SectionFigure img={secPhotos.get(i)!} />
                </div>
              )}
              {(slots.get(i) ?? []).map(k => k < gallery.length ? (
                <div className="nx-figure" data-nx key={gallery[k].id} id={i === firstSlot && k === slots.get(i)![0] ? 'hinh-anh' : undefined}>
                  <DocumentaryImage media={gallery[k]} />
                </div>
              ) : (
                <div className="nx-figure is-context" data-nx key={`ctx-${k}`}>
                  <ContextFigure img={extra[k - gallery.length]} />
                </div>
              ))}
            </div>
          )) : (
            <div className="article-body">
              {String(c.body ?? '').split(/\n\s*\n/).map((s, i) => s.startsWith('## ') ? <h2 key={i}>{s.slice(3)}</h2> : <p className="preserve" key={i}>{s}</p>)}
            </div>
          )}
          {sections.length > 1 && <DossierProgress sections={sections.map((x, i) => ({ id: `muc-${i + 1}`, heading: x.heading }))} />}

          {showGallery && !inline && <section className="dossier-section" id="hinh-anh">
            <p className="epistemic-label kind-media">Ảnh và quyền sử dụng</p>
            <h2>Hình ảnh</h2>
            {gallery.length ? gallery.map(m => <DocumentaryImage key={m.id} media={m} />) : (
              <figure className="missing-documentary-image">
                {dialect ? <span className="word-letter">{dialect.headword}</span> : <Motif kind={c.content_kind === 'custom' ? 'book' : 'river'} />}
                <figcaption><p>Chưa có ảnh đúng nội dung được cấp quyền. Hình trên là minh họa của dự án, không phải ảnh tư liệu.</p></figcaption>
              </figure>
            )}
          </section>}

          {/* Phần tra cứu, không phải lối vào bài: đặt sau mục cuối (03/12/2026). */}
          {!preview && <KnowledgeContext article={c} />}

          <section className="article-references" id="nguon-tham-khao">
            <h2>Nguồn tham khảo</h2>
            <ol>
              {citations.map(e => (
                <li key={e.id} id={`nguon-${e.id}`}>
                  <details className="nx-src">
                    <summary><span className="nx-src-name">{e.source_name}</span><span className="nx-src-loc">{e.locator}</span></summary>
                    <div className="nx-src-body">
                      <p><a href={e.source_url} target="_blank" rel="noreferrer">Mở nguồn <span aria-hidden="true">↗</span></a></p>
                      <p><strong>Phiên bản:</strong> {e.source_version}</p>
                      <p><strong>Nguồn xác nhận điều gì:</strong> {e.statement}</p>
                      {e.review_note && <p>{e.review_note}</p>}
                    </div>
                  </details>
                </li>
              ))}
            </ol>
          </section>
          {c.text_license && (
            <div className="text-license">
              <strong>Giấy phép phần biên soạn mục từ: </strong><a href={c.text_license_url} target="_blank" rel="noreferrer">{c.text_license}</a>
              <p>{c.rights_basis}</p>
            </div>
          )}

          {story && <StoryNav story={story} />}
          {/* Một khu "Đi tiếp" duy nhất: sợi dây nối, cùng chủ đề, hành trình. Khối trống thì không hiện. */}
          <section className="go-on" aria-labelledby="di-tiep">
            <h2 id="di-tiep">Đi tiếp</h2>
            <Threads threads={threads} />
            <div className="go-on-grid">
              <section className="related-section" id="bai-lien-quan" aria-labelledby="bai-lien-quan-h">
                <h3 id="bai-lien-quan-h" className="go-on-h">Cùng chủ đề</h3>
                {related.length ? (
                  <ol className="go-list">
                    {related.map(r => (
                      <li key={r.id}><a href={preview ? `/quan-tri/ban-thao/${r.id}` : `/ho-so/${r.slug}`}><small>{topics[r.topic] ?? categories.find(item => (item.types as readonly string[]).includes(r.category))?.name}</small><strong>{nfc(r.title)}</strong></a></li>
                    ))}
                  </ol>
                ) : <p>Chưa có hồ sơ cùng chủ đề.</p>}
              </section>
              {hasJourneys && (
                <section className="related-section" id="tour-lien-quan" aria-labelledby="tour-lien-quan-h">
                  <h3 id="tour-lien-quan-h" className="go-on-h">Có trong hành trình</h3>
                  <ol className="go-list">
                    {tours.map(t => preview && !t.live_slug ? (
                      <li key={t.id}>
                        <details className="related-tour">
                          <summary>{t.title} (đề xuất, chưa công bố)</summary>
                          <p>{t.description}</p>
                          <ol>{(t.content_ids as string[]).map(id => <li key={id}><a href={`/quan-tri/ban-thao/${id}`}>Xem chặng {id}</a></li>)}</ol>
                        </details>
                      </li>
                    ) : (
                      <li key={t.id}><a href={`/hanh-trinh/${t.live_slug ?? t.slug}`}><small>Hành trình đọc</small><strong>{t.title}</strong></a></li>
                    ))}
                    {mapStops.map(({ tour: t, stop, index }) => (
                      <li key={t.id} className="is-map"><a href={`/hanh-trinh/${t.slug}#chang-${index + 1}`}><small>Tour bản đồ 3D · chặng {index + 1}/{t.stops.length}</small><strong>{t.title}</strong><span>Bay tới {stop.name} trên bản đồ</span></a></li>
                    ))}
                  </ol>
                </section>
              )}
            </div>
          </section>
        </article>

        <aside className="dossier-rail">
          <h2>Trong bài này</h2>
          <nav aria-label="Mục lục bài">
            <ol>{toc.map(t => <li key={t.href} className={'kind' in t && t.kind ? `toc-kind-${t.kind}` : undefined}><a href={t.href}>{t.label}</a></li>)}</ol>
          </nav>
          <div className="rail-key">
            <h3>Cách đọc nhãn</h3>
            <ul className="ev-key">
              <li><span className="epistemic-label kind-documented_history">Có tư liệu</span></li>
              <li><span className="epistemic-label kind-hypothesis">Giả thuyết</span></li>
              <li><span className="epistemic-label kind-folk_belief">Truyền thống kể</span></li>
              <li><span className="epistemic-label kind-editorial_note">Ghi chú biên tập</span></li>
            </ul>
            <a className="text-link" href="/huong-dan-doc">Hướng dẫn đọc hồ sơ</a>
          </div>
          {!preview && user && (
            <ActionForm action="bookmark" id={c.id} back={back} className="inline-form">
              <input type="hidden" name="kind" value="content" />
              <button className="button outline">Lưu vào sổ tay</button>
            </ActionForm>
          )}
          {preview && user && c.can_stage && ['admin', 'editor'].includes(user.role) && (
            <ActionForm action="stage_prepared" id={c.id} back={back}>
              <label className="check"><input name="review_before_import" type="checkbox" required />Đã xem bản chuẩn bị; nhập vào CMS dưới dạng nháp.</label>
              <button className="button">Đưa vào bản nháp</button>
            </ActionForm>
          )}
          {preview && c.cms_status && <p><a className="text-link" href={`/quan-tri/noi-dung/${c.id}`}>Mở phiên bản hiện tại trong CMS</a></p>}
          <dl className="rail-meta">
            <dt>Cộng đồng, phạm vi</dt><dd>{c.community}</dd>
            <dt>Quyền sử dụng</dt><dd>Ảnh và bản ghi có giấy phép riêng. Dẫn nguồn không có nghĩa là được chép toàn văn. <a href="/quyen-su-dung">Chi tiết</a></dd>
          </dl>
        </aside>
      </div>
    </main>
  );
}
