"""Clicks through phase 2 (focus, repeats, tomorrow, week, settings) on phone and desktop."""
import pathlib
from playwright.sync_api import sync_playwright
html = pathlib.Path('preview/meridian.html').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    def open_app(w, h):
        ctx = b.new_context(viewport={'width': w, 'height': h})
        ctx.route('https://app.test/', lambda r: r.fulfill(body=html, content_type='text/html'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.clock.install(time='2026-12-26T10:00:00'); pg.goto('https://app.test/'); return pg
    def btn(pg, name, exact=True): return pg.get_by_role('button', name=name, exact=exact)
    def shot(pg, n): pg.wait_for_timeout(50); pg.clock.run_for(1200); pg.screenshot(path=f'/tmp/p2-{n}.png')
    pg = open_app(390, 844)
    btn(pg, 'Draw my day').click(); btn(pg, 'Add first block').click()
    pg.get_by_label('Name').fill('Deep work'); btn(pg, '2h').click(); btn(pg, 'Daily').click(); btn(pg, 'Add to my day').click()
    shot(pg, 'home')
    btn(pg, 'Start focus').click(); shot(pg, 'now-ready'); btn(pg, 'Start focus').click()
    pg.clock.run_for(9 * 60_000); shot(pg, 'now-running')
    pg.clock.fast_forward('05:00'); pg.reload(); btn(pg, 'Back to focus').click()
    assert btn(pg, 'Pause').is_visible(), 'timer lost after reopening'
    assert pg.get_by_text('10', exact=True).first.is_visible(), 'timer did not keep counting'
    btn(pg, 'End').click(); shot(pg, 'ask'); btn(pg, 'End focus').click()
    btn(pg, 'Undo').click(); btn(pg, 'Resume').click()
    pg.clock.fast_forward('20:00'); pg.clock.run_for(2000)
    assert pg.get_by_role('heading', name='Well done.').is_visible(); shot(pg, 'finished')
    btn(pg, 'Back home').click(); btn(pg, 'Week').click(); assert pg.get_by_text('0.4', exact=True).first.is_visible(); shot(pg, 'week')
    btn(pg, 'Home').click(); btn(pg, 'Tomorrow').click(); shot(pg, 'tomorrow')
    btn(pg, 'Deep work', False).click(); assert btn(pg, 'Leave it blank').is_visible(); btn(pg, 'Deep work', False).click()
    btn(pg, '+ Add a block').click(); pg.get_by_label('Name').fill('Call'); btn(pg, 'Add to my day').click()
    assert btn(pg, 'Set 2 blocks').is_visible(); btn(pg, 'Close').click()
    btn(pg, 'Settings').click(); pg.get_by_role('switch', name='Sounds').click(); shot(pg, 'settings')
    pg.reload(); btn(pg, 'Settings').click(); assert pg.get_by_role('switch', name='Sounds').get_attribute('aria-checked') == 'true'
    btn(pg, 'Close').click()
    pg.clock.set_system_time('2026-12-26T23:30:00'); pg.reload(); pg.clock.run_for(1000)
    btn(pg, 'See how today went').click(); btn(pg, 'Light').click(); shot(pg, 'done'); btn(pg, 'See my week').click()
    d = open_app(1440, 900)
    btn(d, 'Draw my day').click(); btn(d, 'New block').click()
    d.get_by_label('Name').fill('Deep work'); btn(d, '2h').click(); btn(d, 'Add to my day').click(); shot(d, 'desk')
    btn(d, 'Play my day').click(); d.clock.run_for(600); assert btn(d, 'Back to now').is_visible(); btn(d, 'Back to now').click()
    btn(d, 'Settings').click(); shot(d, 'desk-settings'); btn(d, 'Close').click()
    btn(d, 'Start focus').click(); shot(d, 'desk-now')
    assert not errors, errors
    print('flow2 ok')
