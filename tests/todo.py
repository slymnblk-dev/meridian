"""To-do list, tasks in blocks, free time, focus with tasks and copying today."""
import pathlib
from playwright.sync_api import sync_playwright
html = pathlib.Path('preview/meridian.html').read_text()
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 390, 'height': 844}); errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.route('https://app.test/', lambda r: r.fulfill(body=html, content_type='text/html'))
    pg.clock.install(time='2026-12-26T10:00:00'); pg.goto('https://app.test/')
    btn = lambda n, exact=True: pg.get_by_role('button', name=n, exact=exact)
    box = lambda n: pg.get_by_role('checkbox', name=n, exact=True)
    def shot(n): pg.clock.run_for(1200); pg.screenshot(path=f'/tmp/todo-{n}.png')
    btn('Draw my day').click(); btn('To do').click()
    field = pg.get_by_label('Type a task, press Enter')
    for t in ['Call the bank', 'Book dentist', 'Oops']:
        field.fill(t); field.press('Enter')
    btn('Oops').click(); btn('Delete Oops').click(); assert btn('Oops').count() == 0
    btn('Undo').click(); btn('Oops').click(); btn('Delete Oops').click(); pg.clock.run_for(6000)
    assert btn('Undo').count() == 0
    btn('Call the bank').click(); shot('list')
    btn('Put “Call the bank” at 10:00').click()
    assert btn('Call the bank').count() == 0, 'scheduled task still listed'
    btn('Close').click(); btn('Day').click()
    add = pg.get_by_label('+ Add a task'); add.fill('Reply to Anna'); add.press('Enter')
    box('Call the bank').click(); assert box('Call the bank').get_attribute('aria-checked') == 'true'
    assert pg.get_by_text('1 of 2 done').is_visible(); shot('day')
    btn('Start focus').click(); assert pg.get_by_text('Reply to Anna').first.is_visible()
    btn('50 min').click(); shot('focus-ready'); btn('Start focus').click(); pg.clock.run_for(5000)
    assert btn('50 min').count() == 0; box('Reply to Anna').click(); assert pg.get_by_text('All tasks done').first.is_visible()
    btn('End').click(); btn('End focus').click(); btn('Back home').click()
    btn('Day').click(); btn('Free', False).first.click()
    assert pg.get_by_text('10:30', exact=True).is_visible(); btn('Close').click()
    btn('Home').click(); btn('Tomorrow').click(); shot('tomorrow'); btn('Copy today (1 block)').first.click()
    assert btn('Set 1 block').is_visible() and btn('Copy today', False).count() == 0; btn('Close').click()
    pg.clock.set_system_time('2026-12-26T11:00:00'); pg.reload(); pg.clock.run_for(1000); shot('home')
    btn('Day').click(); assert btn('Call the bank', False).count() == 0, 'finished block not folded'
    btn('1 earlier', False).click(); assert btn('Call the bank', False).count() == 1; shot('earlier'); btn('Home').click()
    btn('To do').click(); assert btn('Book dentist').is_visible(); btn('Close').click()
    btn('Week').click(); shot('week')
    assert not errors, errors
    print('todo ok')
