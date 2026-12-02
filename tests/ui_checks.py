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
    await page.goto(BASE + path, wait_until='networkidle', timeout=240000)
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


async def check_no_banned_colors(browser):
    bad = []
    for path in ['/', '/hanh-trinh', JOURNEY, '/ho-so/man-e031', '/lich-le-hoi']:
        ctx, page = await open_page(browser, path)
        colors = await page.evaluate("""() => [...document.querySelectorAll('main *, main')]
            .filter(e => { const r = e.getBoundingClientRect(); return r.width * r.height > 20000; })
            .map(e => [e.className && e.className.toString().slice(0, 40), getComputedStyle(e).backgroundColor])""")
        for cls, c in colors:
            h = rgb_hex(c)
            if h in BANNED:
                bad.append(f'{path} .{cls} {h}')
        await ctx.close()
    assert not bad, '; '.join(sorted(set(bad))[:12])


async def check_dark_band_contrast(browser):
    ctx, page = await open_page(browser, '/')
    pairs = await page.evaluate("""() => [...document.querySelectorAll('.ch.is-alt')].map(s => {
        const bg = s.style.getPropertyValue('--scene').trim();
        const h = s.querySelector('h2'), p = s.querySelector('.ch-lede');
        return [s.id, bg, getComputedStyle(h).color, p ? getComputedStyle(p).color : null];
    })""")
    bad = []
    for sid, bg, hc, pc in pairs:
        for name, col in (('h2', hc), ('lede', pc)):
            if col and contrast(bg.lower(), rgb_hex(col)) < 4.5:
                bad.append(f'{sid} {name} {contrast(bg.lower(), rgb_hex(col)):.2f}')
    await ctx.close()
    assert pairs, 'không thấy dải chương tối'
    assert not bad, '; '.join(bad)


async def check_cards_have_images(browser):
    bad = []
    for path in ['/', '/chuyen-muc/tieng-que-minh', '/chuyen-muc/nep-xua', '/hanh-trinh']:
        ctx, page = await open_page(browser, path)
        missing = await page.evaluate("""() => [...document.querySelectorAll('.nb-story-card, .ch-entry, .journey-card')]
            .filter(c => !c.querySelector('img')).map(c => (c.querySelector('h2, h3') || c).textContent.trim().slice(0, 40))""")
        bad += [f'{path}: {t}' for t in missing]
        await ctx.close()
    assert not bad, f'{len(bad)} thẻ không ảnh: ' + '; '.join(bad[:8])


async def check_home_height(browser):
    ctx, page = await open_page(browser, '/')
    h = await page.evaluate('document.body.scrollHeight')
    await ctx.close()
    assert h <= 11500, f'trang chủ cao {h}px (> 11500)'


def image_key(src: str) -> str:
    q = parse_qs(urlparse(src).query)
    return q.get('url', [urlparse(src).path])[0]


async def check_home_no_dup_images(browser):
    ctx, page = await open_page(browser, '/')
    await scroll_through(page)
    srcs = await page.evaluate("[...document.querySelectorAll('main .ch img')].map(i => i.currentSrc || i.src)")
    await ctx.close()
    keys = [image_key(s) for s in srcs if s]
    dups = sorted({k for k in keys if keys.count(k) > 1})
    assert not dups, 'ảnh lặp trong các chương: ' + ', '.join(dups)


async def check_reduced_motion_home(browser):
    ctx, page = await open_page(browser, '/', reduced=True)
    await scroll_through(page)
    await page.wait_for_timeout(1500)
    running = await page.evaluate("""() => document.getAnimations()
        .filter(a => a.playState === 'running' && a.effect && a.effect.getTiming().iterations === Infinity).length""")
    await ctx.close()
    assert running == 0, f'{running} hiệu ứng lặp vô hạn vẫn chạy khi giảm chuyển động'


async def check_journey_citations_named(browser):
    ctx, page = await open_page(browser, JOURNEY)
    chips = await page.evaluate("[...document.querySelectorAll('.jr-citations a, .jr-citations span')].map(a => a.textContent.trim())")
    await ctx.close()
    assert chips, 'không thấy chip nguồn'
    bare = [c for c in chips if re.fullmatch(r'[A-Za-z]{1,6}-[\w-]+\s*↗?', c)]
    assert not bare, f'{len(bare)} chip chỉ có mã: ' + ', '.join(bare[:6])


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
