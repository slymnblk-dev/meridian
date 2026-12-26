# Serves the built app under /meridian, like GitHub Pages, then reloads it offline.
import subprocess, shutil, tempfile, time, sys
from playwright.sync_api import sync_playwright
root = tempfile.mkdtemp(); shutil.copytree('out', root + '/meridian')
server = subprocess.Popen([sys.executable, '-m', 'http.server', '4173', '-d', root], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
try:
    time.sleep(1)
    with sync_playwright() as p:
        browser = p.chromium.launch(); ctx = browser.new_context(); page = ctx.new_page()
        page.goto('http://localhost:4173/meridian/')
        page.evaluate('navigator.serviceWorker.ready')
        time.sleep(1); ctx.set_offline(True); server.terminate(); server.wait(); page.reload()
        page.get_by_role('button', name='Draw my day').click(timeout=5000)
        browser.close()
    print('offline ok')
finally:
    server.terminate()
