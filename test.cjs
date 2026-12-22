const assert = require('node:assert/strict')
const { settings, element } = require('./markup')
const config = settings({}, 'config')
assert.equal(config.src, 'https://admin.plandalf.dev/js/plandalf-sdk.js')
for (const options of [
  { host: '-a.plandalf.dev' },
  { host: 'a.plandalf.dev/path' },
  { mode: 'bad' },
  { loadOnEveryPage: 'false' },
])
  assert.throws(() => settings(options, 'config'), /config/)
for (const options of [
  { slug: 'bad slug' },
  { size: 'big' },
  { timer: '?' },
  { align: 'center' },
  { frame: 'banner' },
  { unknown: 1 },
])
  assert.throws(
    () => element('BuyButton', { slug: 'ok', ...options }, config, 'page.md'),
    /page.md/,
  )
assert.equal(
  element('Checkout', { slug: 'https://shop.test/c/demo/?x' }, config)[1][
    'data-plandalf-mount'
  ],
  'demo',
)
assert.equal(
  element('DeadlineTimer', { slug: 'demo' }, config)[1]['data-plandalf-frame'],
  'inline',
)
const plugin = require('./index')
const codes = {}
let transform
plugin({
  addShortcode: (k, v) => {
    codes[k] = v
  },
  addTransform: (_, v) => {
    transform = v
  },
})
const page = { inputPath: 'index.md', outputPath: 'index.html' }
const marker = codes.plandalfBuyButton.call(
  { page },
  'course',
  'label=<img src=x onerror=alert(1)>',
)
const html = transform.call(
  { page },
  '<p>Before ' + marker + marker + ' after</p>',
)
assert.match(html, /&lt;img/)
assert.doesNotMatch(html, /<img|<p>/)
assert.equal(html.split('plandalf-sdk.js').length, 2)
assert.equal(transform.call({ page }, 'Plain'), 'Plain')
