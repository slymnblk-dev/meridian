"""Each new block is offered the next free spot."""
import pathlib
from playwright.sync_api import sync_playwright
html = pathlib.Path('preview/meridian.html').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844})
    pg.route('https://app.test/', lambda r: r.fulfill(body=html, content_type='text/html'))
    pg.clock.set_fixed_time('2026-12-26T13:31:00'); pg.goto('https://app.test/')
    btn = lambda n: pg.get_by_role('button', name=n, exact=True)
    btn('Draw my day').click(); btn('Add first block').click()
    for name, start in [('Test', '13:45'), ('Two', '14:45'), ('Yes', '15:45')]:
        if name != 'Test': btn('New block').click()
        assert pg.get_by_text(start, exact=True).is_visible(), (name, start)
        assert 'free' in pg.get_by_role('status').inner_text()
        pg.get_by_label('Name').fill(name); btn('Add to my day').click()
    btn('New block').click(); pg.screenshot(path='/tmp/free.png')
    assert pg.get_by_text('16:45', exact=True).is_visible()
    btn('Tomorrow').click(); assert pg.get_by_text('07:00', exact=True).is_visible()
    print('free ok')
