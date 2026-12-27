from playwright.sync_api import sync_playwright
from pathlib import Path
import os
ART=Path(os.environ.get('OCP_TEST_ARTIFACTS','artifacts'));ART.mkdir(exist_ok=True)
import zipfile,json
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':1000},accept_downloads=True)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('dialog',lambda d:d.accept())
 page.goto('http://127.0.0.1:8765/')
 page.get_by_role('heading',name='Welcome to Open Construction Pro').wait_for()
 page.screenshot(path=str(ART/'v6-overview-empty.png'),full_page=True)
 page.get_by_role('button',name='+ New Estimate',exact=True).first.click()
 page.get_by_label('Project name').fill('E2E Sample')
 page.get_by_role('button',name='Create estimate').click()
 page.get_by_role('button',name='Quick calculation').click()
 page.get_by_label('Search all calculators').fill('excavation')
 print(page.locator('dialog').inner_text())
 page.locator('dialog .dialog-list button').first.click()
 page.locator('.pickrow input').first.check()
 page.get_by_role('button',name='Add selected quantities to BOQ').click()
 page.get_by_label('Rate',exact=True).first.fill('100')
 page.get_by_label('Rate',exact=True).first.press('Tab')
 page.get_by_role('button',name='Recalculate totals').click()
 print('BOQ:',page.locator('.boq-review').inner_text()[-650:])
 assert '3,600' in page.locator('.boq-review').inner_text()
 page.get_by_role('button',name='Undo',exact=True).click()
 assert page.get_by_label('Rate',exact=True).first.input_value()==''
 page.get_by_role('button',name='Redo',exact=True).click()
 assert page.get_by_label('Rate',exact=True).first.input_value()=='100'
 page.get_by_role('button',name='+ Sheet',exact=True).click()
 page.get_by_role('button',name='+ Add row',exact=True).click()
 for lab,val in [('Item','1'),('Description','Labour'),('Unit','hr'),('Quantity','10'),('Rate','25')]:
  page.get_by_label(lab,exact=True).first.fill(val)
 page.get_by_label('Rate',exact=True).first.press('Tab')
 page.locator('nav button[data-id=overview]').click()
 assert '3,850' in page.locator('.dashboard-stats').inner_text(),page.locator('.dashboard-stats').inner_text()
 page.screenshot(path=str(ART/'v6-overview-desktop.png'),full_page=True)
 page.get_by_role('button',name='Open',exact=True).click()
 page.get_by_role('button',name='Save project',exact=True).click()
 page.get_by_role('button',name='Save project locally').click()
 assert 'Saved E2E Sample' in page.locator('.status').inner_text()
 page.reload()
 assert '3,850' in page.locator('.dashboard-stats').inner_text()
 page.get_by_role('button',name='Open',exact=True).click()
 page.get_by_role('button',name='Sheet 2',exact=True).click()
 assert page.get_by_label('Rate',exact=True).first.input_value()=='25'
 page.locator('.boq-review').scroll_into_view_if_needed()
 page.screenshot(path=str(ART/'v6-boq-desktop.png'),full_page=True)
 with page.expect_download() as d: page.get_by_role('button',name='Export Excel XLSX').click()
 d.value.save_as(str(ART/'test-export.xlsx'))
 with zipfile.ZipFile(str(ART/'test-export.xlsx')) as z: assert z.testzip() is None
 with page.expect_download() as d: page.get_by_role('button',name='Export priced CSV').click()
 d.value.save_as(str(ART/'test-export.csv'))
 assert 'Labour' in Path(str(ART/'test-export.csv')).read_text()
 page.locator('nav button[data-id=overview]').click()
 page.set_viewport_size({'width':390,'height':844})
 page.screenshot(path=str(ART/'v6-overview-mobile.png'),full_page=True)
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'mobile page overflow'
 page.get_by_role('button',name='Toggle navigation').click()
 page.locator('nav button[data-id="boq"]').click()
 page.screenshot(path=str(ART/'v6-boq-mobile.png'),full_page=True)
 assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'), 'BOQ mobile overflow'
 assert not errors,errors
 print('E2E PASSED: create, search, calculate, add, edit, undo/redo, sheets, totals, save, reload, reopen, XLSX/CSV export, mobile navigation; no JS exceptions')
 b.close()
