import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { parseHTML } from 'linkedom'
import { setTimeout as wait } from 'node:timers/promises'
const origin = 'https://grwebsolutions.com.br'
const html = (path) => parseHTML(readFileSync(path, 'utf8')).document
const pages = readdirSync('dist', { recursive: true })
  .filter((f) => f.endsWith('.html'))
  .map((f) => 'dist/' + f)
test('Published routes, metadata, fragment links and local assets', () => {
  assert(pages.length >= 9)
  for (const file of pages) {
    const doc = html(file)
    const page = new URL(file.replace('dist', '').replace('index.html', ''), origin)
    assert.equal(doc.documentElement.lang, 'pt-BR')
    assert.equal(doc.querySelectorAll('h1').length, 1, file)
    assert.ok(doc.querySelector('meta[name=description]').content)
    assert.ok(
      existsSync('dist' + new URL(doc.querySelector('meta[property="og:image"]').content).pathname),
    )
    assert.equal(doc.querySelector('script[src*="googletagmanager"]'), null)
    if (!file.endsWith('404.html'))
      assert.equal(doc.querySelector('link[rel=canonical]').href, page.href)
    for (const el of doc.querySelectorAll('a[href],img[src],link[href],script[src]')) {
      const url = new URL(el.getAttribute('href') || el.getAttribute('src'), page)
      if (url.origin !== origin) continue
      const target = 'dist' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '')
      assert(existsSync(target), file + ' → ' + target)
      if (url.hash) assert.ok(html(target).getElementById(url.hash.slice(1)), url.href)
    }
  }
})
test('Both product CTAs lead to the appropriate public site and carry campaign tags', () => {
  const doc = html('dist/index.html')
  for (const slug of ['volta', 'menuqr']) {
    const url = new URL(doc.querySelector('#' + slug + ' .product-end a').href)
    assert.equal(url.origin, 'https://' + slug + '.grwebsolutions.com.br')
    assert.equal(url.searchParams.get('utm_source'), 'grwebsolutions')
  }
})
test('Production islands hydrate and simulate earning, redemption and menu changes in memory', async () => {
  const document = html('dist/index.html')
  const window = document.defaultView
  Object.assign(globalThis, {
    window,
    document,
    Node: window.Node,
    HTMLElement: window.HTMLElement,
  })
  for (const island of document.querySelectorAll('astro-island')) {
    const { default: hydrate } = await import('../dist' + island.getAttribute('renderer-url'))
    const module = await import('../dist' + island.getAttribute('component-url'))
    hydrate(island)(module[island.getAttribute('component-export')], {}, {}, { client: 'visible' })
  }
  await wait(80)
  const button = document.querySelector('.demo-btn')
  for (const count of [5, 6, 0, 1]) {
    button.click()
    await wait(5)
    assert.equal(document.querySelectorAll('.earned').length, count)
    if (count === 6) assert.match(button.textContent, /resgate/)
  }
  for (const [i, food] of [
    [1, 'Croissant'],
    [2, 'Sundae de caramelo'],
    [0, 'Cappuccino'],
  ]) {
    const option = document.querySelectorAll('.categories button')[i]
    option.click()
    await wait(5)
    assert.equal(option.getAttribute('aria-pressed'), 'true')
    assert.equal(document.querySelector('.dish strong').textContent, food)
    assert(existsSync('dist' + document.querySelector('.dish img').getAttribute('src')))
  }
})
