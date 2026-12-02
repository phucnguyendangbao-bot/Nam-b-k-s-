import type { HeritagePlace, PlaceTour } from '@/lib/heritage-places';

/**
 * Ảnh xem trước bản đồ, vẽ từ chính tọa độ của các điểm (không phải ảnh chụp bản đồ nền).
 * Chiếu phẳng theo vĩ độ trung bình nên khoảng cách tương đối giữa các điểm là đúng tỉ lệ.
 * Mỗi ghim là liên kết tới điểm đó trên trang bản đồ.
 */
export function MapPreview({ places, tours }: { places: HeritagePlace[]; tours: PlaceTour[] }) {
  if (!places.length) return null;
  const W = 640, H = 440, pad = 56;
  const reviewed = places.filter(p => p.coord === 'reviewed').length;
  const lats = places.map(p => p.lat);
  const midLat = (Math.min(...lats) + Math.max(...lats)) / 2;
  const k = Math.cos((midLat * Math.PI) / 180);
  const xs = places.map(p => p.lng * k), ys = places.map(p => -p.lat);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = Math.min((W - pad * 2) / (maxX - minX || 1), (H - pad * 2) / (maxY - minY || 1));
  const ox = (W - (maxX - minX) * scale) / 2, oy = (H - (maxY - minY) * scale) / 2;
  const pt = (lng: number, lat: number) => [ox + (lng * k - minX) * scale, oy + (-lat - minY) * scale] as const;
  const path = (coords: [number, number][]) => coords.map(([lng, lat], i) => { const [x, y] = pt(lng, lat); return `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');

  // Nhãn là tên ngắn (trước dấu hai chấm). Chỉ hiện cố định khi khung chữ không chồng nhãn khác và không tràn khung;
  // sát mép phải thì đặt nhãn sang trái điểm. Điểm còn lại hiện nhãn khi rê chuột hoặc focus.
  const short = (name: string) => name.split(/[:–—(]/)[0].trim();
  const boxes: { x1: number; y1: number; x2: number; y2: number }[] = [];
  const labels = places.map(p => {
    const [x, y] = pt(p.lng, p.lat);
    const w = short(p.name).length * 7.4 + 8;
    const left = x + 12 + w > W - 8;
    const box = left ? { x1: x - 12 - w, y1: y - 26, x2: x - 6, y2: y - 2 } : { x1: x + 6, y1: y - 26, x2: x + 12 + w, y2: y - 2 };
    const clash = box.x1 < 4 || boxes.some(b => box.x1 < b.x2 && box.x2 > b.x1 && box.y1 < b.y2 && box.y2 > b.y1);
    if (!clash) boxes.push(box);
    return { show: !clash, left };
  });
  const showLabel = labels.map(l => l.show);

  return (
    <figure className="map-preview">
      <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-labelledby="map-preview-title">
        <title id="map-preview-title">{`Vị trí tương đối của ${places.length} điểm di sản quanh sông Cần Thơ và rạch Bình Thủy`}</title>
        <defs>
          <pattern id="mp-grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" fill="none" stroke="currentColor" strokeOpacity=".07" /></pattern>
        </defs>
        <rect width={W} height={H} fill="url(#mp-grid)" />
        {tours.map(t => t.legs.map((leg, i) => (
          <path key={`${t.slug}-${i}`} d={path(leg.coords)} className={leg.traced ? 'mp-leg is-river' : 'mp-leg'} />
        )))}
        {places.map((p, i) => {
          const [x, y] = pt(p.lng, p.lat);
          return (
            <a key={p.id} href={`/ban-do?diem=${encodeURIComponent(p.id)}`} className={`mp-pin coord-${p.coord}${showLabel[i] ? ' is-labeled' : ''}`} aria-label={`${p.name}, mở trên bản đồ`}>
              <circle cx={x} cy={y} r="14" className="mp-halo" />
              <circle cx={x} cy={y} r="5.5" className="mp-dot" />
              <text x={labels[i].left ? x - 12 : x + 12} y={y - 10} textAnchor={labels[i].left ? 'end' : 'start'} className="mp-label">{short(p.name)}</text>
              <title>{`${i + 1}. ${p.name}`}</title>
            </a>
          );
        })}
      </svg>
      <figcaption>Vị trí tương đối theo tọa độ: {reviewed} điểm đã đối chiếu, {places.filter(p => p.coord === 'osm').length} điểm OpenStreetMap chưa đối chiếu tại chỗ, {places.filter(p => p.coord === 'proposed').length} điểm đề xuất từ tài liệu biên tập chưa đối chiếu bản đồ. Nét liền là chặng đi ghe đã dò theo lòng sông, nét đứt là chặng đi bộ.</figcaption>
    </figure>
  );
}
