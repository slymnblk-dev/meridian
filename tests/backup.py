"""Saves a backup, restores it on a fresh device and rejects a wrong file."""
import pathlib
from playwright.sync_api import sync_playwright
html = pathlib.Path('preview/meridian.html').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(); errors = []
    def open_app():
        ctx = b.new_context(viewport={'width': 390, 'height': 844}, accept_downloads=True)
        ctx.route('https://app.test/', lambda r: r.fulfill(body=html, content_type='text/html'))
        pg = ctx.new_page(); pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.clock.set_fixed_time('2026-12-26T10:00:00'); pg.goto('https://app.test/'); pg.get_by_role('button', name='Draw my day').click(); return pg
    def btn(pg, name): return pg.get_by_role('button', name=name)
    a = open_app()
    btn(a, 'Add first block').click(); a.get_by_label('Name').fill('Deep work'); btn(a, 'Add to my day').click()
    btn(a, 'Settings').click()
    with a.expect_download() as d: btn(a, 'Backup').click()
    d.value.save_as('/tmp/backup.json'); a.screenshot(path='/tmp/backup.png')
    n = open_app(); btn(n, 'Settings').click(); file = n.locator('input[type=file]')
    pathlib.Path('/tmp/wrong.json').write_text('nope')
    file.set_input_files('/tmp/wrong.json'); n.get_by_text('not a Meridian backup').wait_for()
    file.set_input_files('/tmp/backup.json'); n.screenshot(path='/tmp/restore.png')
    btn(n, 'Cancel').click(); file.set_input_files('/tmp/backup.json'); btn(n, 'Replace with backup').click()
    btn(n, 'Close').click(); n.reload()
    assert n.get_by_role('heading', name='Deep work').or_(n.get_by_text('Deep work')).first.is_visible(), 'not restored'
    assert not errors, errors
    print('backup ok')
