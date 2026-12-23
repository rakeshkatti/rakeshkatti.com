import {chromium} from 'playwright-core'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

const preview = pathToFileURL(resolve('preview/Rakesh-Katti-Lately.html')).href
const browser = await chromium.launch({channel:'chrome',headless:true})
const page = await browser.newPage({viewport:{width:1366,height:800}, colorScheme:'dark'})
const errors=[]
page.on('pageerror',error=>errors.push(error.message))
await page.route('https://**/*',route=>route.abort())

async function city() {
  return page.locator('.city-art').evaluate(async element=>{
    const url=getComputedStyle(element).backgroundImage.match(/^url\(["']?([^"')]+)/)?.[1]
    if (!url) return null
    const image=new Image()
    image.src=url
    await image.decode()
    const r=element.getBoundingClientRect()
    return [image.naturalWidth,image.naturalHeight,r.right<=innerWidth,r.top>=0,r.bottom<innerHeight]
  })
}

try {
  await page.goto(preview)
  assert.deepEqual(await city(),[1080,740,true,true,true])
  const mode=()=>page.locator('html').getAttribute('data-rk-mode')
  const hue=()=>page.locator('html').getAttribute('data-hue')
  assert.equal(await mode(),'dark')
  assert.equal(await page.locator('#home h1').evaluate(h=>getComputedStyle(h).color),'rgb(245, 245, 238)')
  await page.locator('[data-mode=light]').click()
  assert.equal(await mode(),'light')
  assert.equal(await page.locator('body').evaluate(h=>getComputedStyle(h).backgroundColor),'rgb(255, 255, 255)')
  assert.deepEqual(await city(),[1080,740,true,true,true])
  await page.screenshot({path:'preview/Day.png',fullPage:true})
  await page.locator('#swatch').click()
  await page.locator('[data-color=ocean]').click()
  await page.reload()
  assert.equal(await mode(),'light')
  assert.equal(await hue(),'ocean')
  await page.locator('[data-mode=dark]').click()
  await page.locator('nav .projects').click()
  assert.equal(await page.locator('#projects .project').count()>=5,true)
  await page.screenshot({path:'preview/Night.png',fullPage:true})
  await page.locator('nav .lab').click()
  assert.ok(await page.locator('#lab').isVisible())
  await page.locator('nav .writing').click()
  assert.ok(await page.locator('#writing .post').count()>=3)
  await page.locator('#writing .post').first().click()
  assert.ok(await page.locator('article.long:visible .copy').isVisible())
  await page.locator('.mark').click()
  await page.setViewportSize({width:390,height:844})
  assert.equal(await page.locator('.city').isVisible(),false)
  await page.screenshot({path:'preview/Mobile.png',fullPage:true})
  for(const width of [320,375,430,768,1060,1440]) {
    await page.setViewportSize({width,height:800})
    for (const link of ['.mark','nav .projects','nav .writing','nav .lab']) {
      await page.locator(link).click()
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width+' on '+link)
    }
  }
  assert.deepEqual(errors,[])
  console.log('Chrome checked light/dark, artwork, navigation, palette, and mobile layout.')
} finally { await browser.close() }
