import {existsSync} from 'node:fs'
import {readFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'

export function browserPath() {
 if (process.env.ROCI_BROWSER) return process.env.ROCI_BROWSER
 return ['/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable'].find(existsSync)
}

export async function begin(width = 1366, height = 768) {
 const executablePath = browserPath()
 const browser = await chromium.launch({
  ...(executablePath ? {executablePath} : {}),
  args: ['--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage']
 })
 try {
  const page = await browser.newPage({viewport: {width, height}})
  page.on('console', message => console.log(message.text().slice(0, 800)))
  page.on('pageerror', console.error)
  if (process.env.ROCI_TEST_HTML) {
   await page.context().setOffline(true)
   await page.setContent(await readFile(process.env.ROCI_TEST_HTML, 'utf8'))
  } else {
   await page.goto(process.env.ROCI_URL || 'http://localhost:3000')
  }
  await page.waitForSelector('#loading', {state: 'hidden', timeout: 90000})
  return {browser, page}
 } catch (error) {
  await browser.close()
  throw error
 }
}
