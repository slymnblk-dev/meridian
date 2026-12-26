"""Clicks through the real app (preview build) on phone and desktop."""
import pathlib
from playwright.sync_api import sync_playwright
html = pathlib.Path('preview/meridian.html').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    def open_app(w, h):
        ctx = b.new_context(viewport={'width': w, 'height': h})
        ctx.route('https://app.test/', lambda r: r.fulfill(body=html, content_type='text/html'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.clock.set_fixed_time('2026-12-26T10:15:00'); pg.goto('https://app.test/'); return pg
    def add(pg, name):
        pg.get_by_label('Name').fill(name); pg.get_by_role('button', name='Add to my day').click()
    pg = open_app(390, 844); pg.screenshot(path='/tmp/1.png')
    pg.get_by_role('button', name='Draw my day').click(); pg.screenshot(path='/tmp/2.png')
    pg.get_by_role('button', name='Add first block').click()
    pg.get_by_role('button', name='Name it first').click(); assert pg.get_by_label('Name').is_visible()
    pg.screenshot(path='/tmp/3.png'); add(pg, 'Deep work'); pg.screenshot(path='/tmp/4.png')
    pg.get_by_role('button', name='New block').click()
    assert 'free' in pg.get_by_role('status').inner_text()
    pg.get_by_role('button', name='Start earlier').click(); assert 'Overlaps Deep work' in pg.get_by_role('status').inner_text(); add(pg, 'A very long block name that keeps going')
    pg.get_by_role('button', name='Day', exact=True).click(); pg.screenshot(path='/tmp/5.png')
    pg.get_by_role('button', name='Edit', exact=True).click(); pg.get_by_role('button', name='Delete block').click()
    pg.get_by_role('button', name='Undo').click(); pg.reload()
    pg.get_by_role('button', name='Day', exact=True).click()
    assert pg.get_by_text('Deep work').count() and pg.get_by_text('A very long').count(), 'saved data lost'
    pg.clock.set_fixed_time('2026-12-27T09:00:00'); pg.reload()
    pg.get_by_role('button', name='Copy yesterday').click(); assert pg.get_by_role('navigation').is_visible()
    d = open_app(1440, 900); d.get_by_role('button', name='Draw my day').click()
    d.get_by_role('button', name='New block').click(); add(d, 'Deep work'); d.screenshot(path='/tmp/6.png')
    d.get_by_role('button', name='New block').click(); d.screenshot(path='/tmp/7.png')
    n = open_app(390, 844); n.clock.set_fixed_time('2026-12-26T23:00:00'); n.reload()
    n.get_by_role('button', name='Draw my day').click(); n.get_by_role('button', name='Add first block').click()
    n.get_by_role('button', name='2h').click(); add(n, 'Night read')
    n.clock.set_fixed_time('2026-12-27T00:30:00'); n.reload()
    assert n.get_by_role('heading', name='Night read').is_visible(), 'past midnight lost'
    assert not errors, errors; print('flow ok'); b.close()
