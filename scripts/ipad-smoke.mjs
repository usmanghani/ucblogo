import { chromium, expect } from '@playwright/test'
import { preview } from 'vite'
import pkg from '../package.json' with { type: 'json' }

const server = await preview({configFile:false, preview:{host:'127.0.0.1'}})
const browser = await chromium.launch({executablePath: process.env.CHROMIUM})
try {
  const page = await browser.newPage({viewport:{width:1194,height:834},hasTouch:true})
  page.on('pageerror', console.error)
  await page.addInitScript(() => {
    window.pipLocal = true
    window.ReactNativeWebView = {postMessage(data) {
      const request = JSON.parse(data)
      if (request.type === 'cache') window.downloaded = request.ready
      if (request.prompt) window.postMessage(JSON.stringify({id: request.id, answer:'Test reply from device'}), '*')
    }}
  })
  await page.goto(server.resolvedUrls.local[0])
  await page.waitForFunction(()=>window.downloaded)
  await page.context().setOffline(true)
  await page.reload()
  await page.locator('.monaco-editor').first().waitFor()
  const python = pkg.name.startsWith('python')
  const input = page.getByPlaceholder(python ? 'Type one line of Python...' : 'Type a Logo command...')
  await page.locator('.python-state').waitFor({state:'hidden'})
  await input.fill(python ? 'print(6 * 7)' : 'PRINT 6 * 7')
  await input.press('Enter')
  await expect(page.getByRole('log')).toContainText('42')
  console.log('Offline editor and runtime passed')
  await page.getByRole('button',{name:/Start learning/}).click()
  const chat = page.getByPlaceholder(/Ask Pip/)
  await chat.fill('Help')
  await chat.press('Enter')
  await page.getByText('Test reply from device').waitFor()
  console.log('Mock native tutor passed')
  const editor = page.locator('.monaco-editor').first()
  await editor.click()
  await page.keyboard.press('Control+a')
  await page.keyboard.insertText('offline work')
  await page.getByRole('button',{name:/^My programs/}).click()
  await page.getByLabel('Save the program in your code pane as a new example').fill('Trip')
  await page.getByRole('dialog').getByRole('button',{name:'Save',exact:true}).click()
  const key = pkg.name + '.programs.v1'
  await page.waitForFunction(k => localStorage.getItem(k)?.includes('Trip'), key)
  const uploaded = []
  await page.route('**/api/**', async route => {
    const request = route.request()
    const path = new URL(request.url()).pathname
    if (path === '/api/account') return route.fulfill({json:{accounts:true,user:{email:'test@example.org',name:'Test'}}})
    if (path === '/api/progress') return route.fulfill({json:{completed:[]}})
    if (request.method() === 'POST') {
      const program = {...request.postDataJSON(),id:'1',updatedAt:new Date().toISOString()}
      uploaded.push(program)
      return route.fulfill({json:{program}})
    }
    return route.fulfill({json:{programs:uploaded}})
  })
  await page.context().setOffline(false)
  await page.waitForFunction(k => !localStorage.getItem(k), key)
  expect(uploaded).toHaveLength(1)
  expect(uploaded[0].source).toContain('offline work')
  console.log('Reconnect upload passed with mock account')
} finally {
  await browser.close()
  await server.close()
}
