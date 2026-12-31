"""Cold starts, Arabic UI only. Run against the saved HTML or a given site URL."""
from browser_support import CHROMIUM, ARTIFACTS
from playwright.sync_api import sync_playwright, expect
import re, sys

url=sys.argv[1] if len(sys.argv)>1 else 'http://localhost/'
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=CHROMIUM,args=['--no-sandbox'])
 errors=[]
 for w,h in [(320,568),(1280,800)]:
  def fresh():
   c=browser.new_context(viewport={'width':w,'height':h},is_mobile=w<500,has_touch=w<500,locale='ar')
   if url=='http://localhost/':
    c.route('http://localhost/**',lambda r:r.fulfill(path='Theory.html',content_type='text/html'))
   return c
  def enter():
   p=c.new_page()
   p.on('pageerror',lambda e:errors.append(str(e)))
   p.set_default_timeout(6000)
   p.goto(url)
   return p
  def press(name,role='button'):
   button=p.get_by_role(role,name=re.compile(name)).first
   if w<500:button.tap()
   else:button.click()
  def see(name):
   expect(p.get_by_text(name,exact=False).first).to_be_visible()
  c=fresh()
  other=enter()
  p=enter()
  press('ابدأ من هون')
  see('الطريق والشارع والمسلك')
  press('ابدأ درس الشاخصات')
  press('^الاستدارة$')
  see('تغيير وجهة السير')
  press('إغلاق')
  press('اختبار الدرس')
  press('منع دخول العمّال')
  see('إجابتك غير صحيحة')
  see('العامل اللي بحفر')
  press('السؤال التالي')
  p.close()
  p=other
  press('كمّل الاختبار')
  see('سؤال 2 من 4')
  p.close()
  p=enter()
  press('هون وصلت')
  expect(p.locator('#ideaJump')).to_be_attached()
  press('كمّل الاختبار')
  see('سؤال 2 من 4')
  for i,t in enumerate(['أختار طريقًا آخر','إلى الأمام فقط','شارع بدون مخرج']):
   press(t)
   press('السؤال التالي' if i<2 else 'شوف النتيجة')
  see('3 من 4')
  press('راجع أخطاءك')
  press('أشغال على الطريق')
  press('شوف النتيجة')
  see('أحسنت')
  press('ابدأ الدرس')
  see('الدرس 2 من 36')
  c.close()
  print('PASS',w,'first lesson, wrong answer, two tabs, reopen, retry and onward')
  c=fresh()
  p=enter()
  press('امتحان','link')
  press('ابدأ الامتحان')
  p.locator('.option').first.click()
  press('^التالي$')
  see('2 من 30')
  press('امتحان','link')
  press('5 أسئلة سريعة')
  p.locator('.option').first.click()
  press('التالي')
  press('امتحان','link')
  press('كمّل الامتحان')
  see('محاكاة الخصوصي — 2 من 30')
  p.reload()
  press('امتحان','link')
  press('كمّل الاختبار القصير')
  see('سؤال 2 من 5')
  press('السابق')
  expect(p.locator('.option:disabled')).to_have_count(4)
  press('المراجعة','link')
  press('قبل الامتحان','link')
  press('ابدأ المراجعة|المثلّثات')
  p.locator('button.sign').first.click()
  expect(p.get_by_role('dialog')).to_be_visible()
  p.go_back()
  expect(p.get_by_role('dialog')).to_have_count(0)
  see('قبل الامتحان — 1 من 18')
  c.close()
  print('PASS',w,'independent short practice, mock exam, final review and back')
 assert not errors,errors
 browser.close()
