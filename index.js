const { element, settings } = require('./markup')
const escape = (s) =>
  s
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
module.exports = function plandalf(eleventy, options) {
  const config = settings(options, 'eleventy.config.js')
  const elements = new Map()
  let id = 0
  for (const kind of ['BuyButton', 'Checkout', 'DeadlineTimer']) {
    eleventy.addShortcode('plandalf' + kind, function (slug, ...args) {
      const file = this.page.inputPath
      const input = { slug }
      for (const arg of args) {
        const at = String(arg).indexOf('=')
        if (at < 1 || typeof arg !== 'string' || arg.slice(0, at) in input)
          throw Error(file + ' use "label=Buy now" style options once each')
        input[arg.slice(0, at)] = arg.slice(at + 1)
      }
      const [tag, attrs, label, align] = element(kind, input, config, file)
      const attributes = Object.entries(attrs)
        .map(
          ([k, v]) =>
            (k === 'className' ? 'class' : k) +
            '="' +
            (k === 'style' ? 'isolation: isolate' : escape(v)) +
            '"',
        )
        .join(' ')
      let html =
        '<' +
        tag +
        ' ' +
        attributes +
        '>' +
        escape(label || '') +
        '</' +
        tag +
        '>'
      if (align)
        html = '<div style="text-align:' + align + '">' + html + '</div>'
      elements.set(++id, html)
      return '<span data-pd="' + id + '"></span>'
    })
  }
  eleventy.addTransform('plandalf', function (html) {
    if (!this.page.outputPath?.endsWith('.html')) return html
    let used = false
    html = html.replace(
      /<p>((?:(?!<\/?p\b)[\s\S])*?data-pd=(?:(?!<\/?p\b)[\s\S])*?)<\/p>/g,
      '<div>$1</div>',
    )
    html = html.replace(/<span data-pd="(\d+)"><\/span>/g, (_, value) => {
      used = true
      return elements.get(Number(value)) || _
    })
    if (!used && !config.loadOnEveryPage) return html
    const script = '<script async src="' + config.src + '"></script>'
    return html.includes('</body>')
      ? html.replace('</body>', script + '</body>')
      : html + script
  })
}
