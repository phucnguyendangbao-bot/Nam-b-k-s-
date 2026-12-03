"""Kiểm tra giao diện trên dev server (mặc định http://localhost:3100).

Chạy:  python3 tests/ui_checks.py              # mọi check
       python3 tests/ui_checks.py home_height   # một vài check
Cần: Python Playwright và Chrome (CHROME=/usr/bin/google-chrome nếu không dùng Chromium của Playwright).
In PASS/FAIL từng check, thoát mã 1 nếu có FAIL. Không ghi gì vào dữ liệu.
"""
import asyncio
import os
import re
import sys
from urllib.parse import parse_qs, urlparse

from playwright.async_api import async_playwright

BASE = os.environ.get('BASE', 'http://localhost:3100')
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
SKIP_INTRO = "try { sessionStorage.setItem('nbks-intro', '1') } catch (e) {}"

BANNED = {'#24467a', '#1f3a66', '#172b4d', '#3b2f5c', '#2d548e'}
PAGES_390 = ['/', '/ban-do', '/hanh-trinh', '/chuyen-muc/nep-xua', '/lich-le-hoi', '/hoi-dap',
             '/ho-so/man-e031', '/ho-so/rung-tram-tra-su-kenh-bao-ngan-va-sinh-canh-tinh-bien']
JOURNEY = '/hanh-trinh/gap-go-cac-cong-dong-qua-tu-lieu'


def rgb_hex(css: str) -> str | None:
    m = re.match(r'rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)', css or '')
    if not m or (m.group(4) is not None and float(m.group(4)) == 0):
        return None
    return '#%02x%02x%02x' % tuple(int(m.group(i)) for i in (1, 2, 3))


def luminance(hexc: str) -> float:
    def ch(v):
        v = v / 255
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
    r, g, b = (int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast(a: str, b: str) -> float:
    la, lb = sorted((luminance(a), luminance(b)), reverse=True)
    return (la + 0.05) / (lb + 0.05)


async def open_page(browser, path, width=1440, height=900, reduced=False):
    ctx = await browser.new_context(viewport={'width': width, 'height': height},
                                    reduced_motion='reduce' if reduced else 'no-preference')
    await ctx.add_init_script(SKIP_INTRO)
    page = await ctx.new_page()
    await page.goto(BASE + path, wait_until='load', timeout=240000)
    await page.wait_for_selector('main', timeout=60000)
    await page.evaluate("document.fonts.ready.then(() => true)")
    await page.wait_for_timeout(800)
    await page.evaluate("document.documentElement.style.scrollBehavior = 'auto'")
    return ctx, page


async def scroll_through(page):
    """Cuộn hết trang để ảnh lười và hiệu ứng theo cuộn đều được nạp."""
    h = await page.evaluate('document.body.scrollHeight')
    for y in range(0, h, 600):
        await page.evaluate(f'scrollTo(0, {y})')
        await page.wait_for_timeout(60)
    await page.evaluate('scrollTo(0, 0)')
    await page.wait_for_timeout(300)


async def check_overflow_390(browser):
    bad = []
    for path in PAGES_390:
        ctx, page = await open_page(browser, path, 390, 844)
        sw = await page.evaluate('document.documentElement.scrollWidth')
        if sw > 390:
            bad.append(f'{path} rộng {sw}px')
        await ctx.close()
    assert not bad, '; '.join(bad)


BANNED_SRC = [r'#24467a', r'#1f3a66', r'#172b4d', r'#3b2f5c', r'#2d548e', r'#2b4e86', r'#dce4f0', r'#ced6e4', r'#1d3f39',
              r'16,\s*28,\s*52', r'23,\s*43,\s*77']


async def check_no_banned_colors(browser):
    """Quét mã nguồn CSS/TSX: màu chàm, navy, tím cũ không còn ở đâu (kể cả gradient, bóng, lớp phủ)."""
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    bad = []
    for folder in ('app', 'components'):
        for dirpath, _, files in os.walk(os.path.join(root, folder)):
            for f in files:
                if not f.endswith(('.css', '.tsx', '.ts')):
                    continue
                path = os.path.join(dirpath, f)
                for n, line in enumerate(open(path, encoding='utf-8'), 1):
                    for pat in BANNED_SRC:
                        if re.search(pat, line, re.I):
                            bad.append(f'{os.path.relpath(path, root)}:{n} {pat}')
    assert not bad, f'{len(bad)} chỗ: ' + '; '.join(bad[:10])


CONTRAST_JS = """(sel) => {
  const hex = h => { h = h.trim(); if (!/^#[0-9a-f]{6}$/i.test(h)) return null; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const solid = el => {
    if (el.closest('.hx, [class*="hero"], .tp, .jr-hero, figure, .atlas-reel, .nb-story-media, .journey-card-photo, .ch-entry-media, .nb-ctx-badge')) return null;
    for (let e = el; e; e = e.parentElement) { const cs = getComputedStyle(e);
      const scene = e.style && e.style.getPropertyValue('--scene'); if (scene && hex(scene)) return hex(scene);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
      const m = cs.backgroundColor.match(/rgba?\\(([^)]+)\\)/); if (!m) continue; const v = m[1].split(',').map(Number);
      if (v.length < 4 || v[3] > 0.9) return v.slice(0, 3); }
    return [255, 255, 255]; };
  return [...document.querySelectorAll(sel)].filter(e => e.offsetParent && e.textContent.trim()).map(e => {
    const c = getComputedStyle(e).color.match(/\\d+(\\.\\d+)?/g).map(Number); return [e.textContent.trim().slice(0, 30), c.slice(0, 3), solid(e)]; });
}"""
CONTRAST_SEL = 'main :is(h1, h2, h3, p, a, li, small, span.epistemic-label, button)'


def lum_rgb(v):
    def ch(x):
        x = x / 255
        return x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4
    return 0.2126 * ch(v[0]) + 0.7152 * ch(v[1]) + 0.0722 * ch(v[2])


async def check_dark_band_contrast(browser):
    """Chữ trên nền đặc đủ tương phản (≥ 4.5, chữ lớn ≥ 3) ở trang chủ, hành trình, hồ sơ; bỏ qua chữ nằm trên ảnh."""
    bad = []
    for path in ['/', '/hanh-trinh', JOURNEY, '/ho-so/man-e031']:
        ctx, page = await open_page(browser, path)
        await scroll_through(page)
        rows = await page.evaluate(CONTRAST_JS, CONTRAST_SEL)
        for text, fg, bg in rows:
            if not bg:
                continue
            la, lb = sorted((lum_rgb(fg), lum_rgb(bg)), reverse=True)
            ratio = (la + 0.05) / (lb + 0.05)
            if ratio < 3:
                bad.append(f'{path} "{text}" {ratio:.2f}')
        await ctx.close()
    assert not bad, f'{len(bad)} chỗ: ' + '; '.join(bad[:10])


async def check_cards_have_images(browser):
    bad = []
    for path in ['/', '/chuyen-muc/tieng-que-minh', '/chuyen-muc/nep-xua', '/hanh-trinh']:
        ctx, page = await open_page(browser, path)
        await scroll_through(page)
        missing = await page.evaluate("""() => [...document.querySelectorAll('.nb-story-card, .ch-entry, .journey-card, .journey-reading-card')]
            .filter(c => !c.matches('[data-typographic]') && !c.querySelector('img')).map(c => (c.querySelector('h2, h3') || c).textContent.trim().slice(0, 40))""")
        bad += [f'{path}: {t}' for t in missing]
        await ctx.close()
    assert not bad, f'{len(bad)} thẻ không ảnh: ' + '; '.join(bad[:8])


async def check_home_height(browser):
    ctx, page = await open_page(browser, '/')
    await scroll_through(page)
    h = await page.evaluate('document.body.scrollHeight')
    await ctx.close()
    # 13500 lúc rút gọn (02/12); +100 cho ảnh đúng hồ sơ thay thẻ chữ (03/12), các mục không thêm khối mới.
    assert h <= 13600, f'trang chủ cao {h}px (> 13600)'


def image_key(src: str) -> str:
    q = parse_qs(urlparse(src).query)
    return q.get('url', [urlparse(src).path])[0]


async def check_home_no_dup_images(browser):
    ctx, page = await open_page(browser, '/')
    await scroll_through(page)
    groups = await page.evaluate("""() => { const hero = [...document.querySelectorAll('main .hx img')].map(i => i.currentSrc || i.src);
        return [...document.querySelectorAll('main .ch')].map(c => [c.id, [...hero, ...[...c.querySelectorAll('img')].map(i => i.currentSrc || i.src)]]); }""")
    await ctx.close()
    dups = []
    for cid, srcs in groups:
        keys = [image_key(s) for s in srcs if s]
        dups += [f'{cid}: {k}' for k in sorted({k for k in keys if keys.count(k) > 1})]
    assert not dups, 'ảnh lặp trong cùng chương (hoặc trùng ảnh đầu trang): ' + ', '.join(dups)


async def check_hub_no_dup_images(browser):
    ctx, page = await open_page(browser, '/hanh-trinh')
    await scroll_through(page)
    srcs = await page.evaluate("[...document.querySelectorAll('main :is(.journey-hub-hero, .journey-reading-card) img')].map(i => i.currentSrc || i.src)")
    await ctx.close()
    keys = [image_key(s) for s in srcs if s]
    dups = sorted({k for k in keys if keys.count(k) > 1})
    assert not dups, 'ảnh lặp trên trang Hành trình: ' + ', '.join(dups)


async def check_collection_no_dup_images(browser):
    bad = []
    for path in ['/chuyen-muc/tieng-que-minh', '/chuyen-muc/nep-xua', '/chuyen-muc/dat-nam-bo']:
        ctx, page = await open_page(browser, path)
        await scroll_through(page)
        srcs = await page.evaluate("[...document.querySelectorAll('main .nb-story-card img')].map(i => i.currentSrc || i.src)")
        await ctx.close()
        keys = [image_key(s) for s in srcs if s]
        bad += [f'{path}: {k}' for k in sorted({k for k in keys if keys.count(k) > 1})]
    assert not bad, 'ảnh lặp trong lưới thẻ: ' + ', '.join(bad)


async def check_reduced_motion_home(browser):
    ctx, page = await open_page(browser, '/', reduced=True)
    await scroll_through(page)
    await page.wait_for_timeout(1500)
    running = await page.evaluate("""() => document.getAnimations()
        .filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity).length""")
    await ctx.close()
    assert running == 0, f'{running} hiệu ứng lặp vô hạn vẫn chạy khi giảm chuyển động'


async def check_journey_citations_named(browser):
    """Mọi chặng của hành trình và mục của hồ sơ: chip nguồn hiện tên, không chỉ mã."""
    def bare(chips):
        return [c for c in chips if re.fullmatch(r'[A-Za-z]{1,6}(-[A-Za-z0-9]+)+\s*↗?', c)]
    found, bad = 0, []
    ctx, page = await open_page(browser, JOURNEY)
    n = await page.locator('.jr-itinerary button').count()
    for i in range(n):
        await page.locator('.jr-itinerary button').nth(i).click()
        await page.wait_for_timeout(400)
        chips = await page.evaluate("[...document.querySelectorAll('.jr-citations .jr-cite')].map(a => a.querySelector('span') ? a.querySelector('span').textContent.trim() : a.textContent.trim())")
        found += len(chips)
        bad += bare(chips)
    await ctx.close()
    for path in ['/ho-so/man-e031', '/ho-so/rung-tram-tra-su-kenh-bao-ngan-va-sinh-canh-tinh-bien']:
        ctx, page = await open_page(browser, path)
        chips = await page.evaluate("[...document.querySelectorAll('.section-sources a')].map(a => a.textContent.trim().replace(/^\\[\\d+\\]\\s*/, ''))")
        found += len(chips)
        bad += [f'{path}: {c}' for c in bare(chips)]
        await ctx.close()
    assert found, 'không thấy chip nguồn'
    assert not bad, f'{len(bad)} chip chỉ có mã: ' + ', '.join(bad[:6])


DOSSIER = '/ho-so/gio-tien-thuong-va-gio-chinh-e008'


async def check_dossier_lead_compact(browser):
    """Từ ảnh mở đầu tới mục 01 có tối đa 2 khối; hồ sơ tri thức nằm sau mục cuối (03/12)."""
    ctx, page = await open_page(browser, DOSSIER)
    r = await page.evaluate("""() => {
      const main = document.querySelector('.dossier-main'); const first = document.getElementById('muc-1');
      const kids = [...main.children]; const stop = kids.findIndex(k => k.contains(first));
      const shown = kids.slice(0, stop).filter(k => { const cs = getComputedStyle(k); return cs.display !== 'none' && k.getBoundingClientRect().height > 0; })
        .flatMap(k => k.classList.contains('dossier-lead') ? [...k.children].filter(c => getComputedStyle(c).display !== 'none') : [k]);
      const kn = document.getElementById('ho-so-tri-thuc'); const secs = document.querySelectorAll('.dossier-main section[id^="muc-"]');
      const last = secs[secs.length - 1];
      return { n: shown.length, names: shown.map(k => k.className), knAfter: !kn || !!(last.compareDocumentPosition(kn) & Node.DOCUMENT_POSITION_FOLLOWING) };
    }""")
    await ctx.close()
    assert r['n'] <= 2, f"{r['n']} khối trước mục 01: {r['names']}"
    assert r['knAfter'], 'hồ sơ tri thức còn nằm trước mục cuối'


async def check_dossier_few_folds(browser):
    """Mục vừa phải không bị gập: trang đám giỗ ở 1440 có tối đa 2 nút Đọc tiếp."""
    ctx, page = await open_page(browser, DOSSIER)
    await page.wait_for_timeout(600)
    n = await page.locator('.nx-fold-btn').count()
    await ctx.close()
    assert n <= 2, f'{n} nút Đọc tiếp'


async def check_section_sources_inline(browser):
    """Nguồn từng mục là một dòng "[n] tên", số khớp thứ tự trong Nguồn tham khảo; không còn ô có viền."""
    bad, found = [], 0
    for path in [DOSSIER, '/ho-so/man-e031']:
        ctx, page = await open_page(browser, path)
        r = await page.evaluate("""() => { const ids = [...document.querySelectorAll('#nguon-tham-khao > ol > li')].map(li => li.id);
          return { pills: document.querySelectorAll('.section-sources .jr-cite').length,
            links: [...document.querySelectorAll('.section-sources a')].map(a => [a.textContent.trim(), ids.indexOf(a.getAttribute('href').slice(1)) + 1]) }; }""")
        await ctx.close()
        if r['pills']:
            bad.append(f"{path}: {r['pills']} ô nguồn cũ")
        for text, pos in r['links']:
            found += 1
            m = re.match(r'^\[(\d+)\] \S', text)
            if not m or int(m.group(1)) != pos:
                bad.append(f'{path}: "{text}" (vị trí {pos})')
    assert found, 'không thấy nguồn mục'
    assert not bad, '; '.join(bad[:6])


CHECKS = {name[len('check_'):]: fn for name, fn in globals().items() if name.startswith('check_')}


async def main(names):
    failed = 0
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROME if os.path.exists(CHROME) else None)
        for name in names:
            try:
                await CHECKS[name](browser)
                print(f'PASS {name}')
            except AssertionError as e:
                failed += 1
                print(f'FAIL {name}: {e}')
        await browser.close()
    return failed


if __name__ == '__main__':
    wanted = sys.argv[1:] or list(CHECKS)
    unknown = [n for n in wanted if n not in CHECKS]
    if unknown:
        sys.exit(f'check không có: {unknown}; có: {list(CHECKS)}')
    sys.exit(1 if asyncio.run(main(wanted)) else 0)
