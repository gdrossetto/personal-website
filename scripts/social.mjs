// Use the same local type and artwork as the homepage. No browser required.
import * as fontkit from 'fontkit'
import sharp from 'sharp'
const geist = fontkit.openSync(
  'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2',
)
const italic = fontkit.openSync(
  'node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2',
)
const sans = geist.getVariation({ wght: 555 })
let paths = ''
function line(text, font, size, tracking, x, y, color = '#17181c') {
  const { glyphs, positions } = font.layout(text)
  const scale = size / font.unitsPerEm
  for (const [i, glyph] of glyphs.entries()) {
    paths +=
      '<path fill="' +
      color +
      '" transform="translate(' +
      x +
      ' ' +
      y +
      ') scale(' +
      scale +
      ' -' +
      scale +
      ')" d="' +
      glyph.path.toSVG() +
      '"/>'
    x += positions[i].xAdvance * scale + tracking * size
  }
  return x
}
line('GR Web Solutions', geist.getVariation({ wght: 720 }), 32, -0.052, 68, 97)
line('Produtos digitais.', sans, 82, -0.076, 64, 291)
const offset = line('Sites ', sans, 82, -0.076, 64, 377)
line('sob medida.', italic, 90, -0.045, offset, 377, '#3043ed')
line('Volta    /    MenuQR    /    Desenvolvimento web', sans, 21, -0.022, 68, 543)
const svg = Buffer.from(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#faf9f6"/>' +
    paths +
    '</svg>',
)
const art = await sharp('public/images/forma.webp').resize(460).png().toBuffer()
await sharp(svg)
  .composite([{ input: art, left: 682, top: 100 }])
  .jpeg({ quality: 91 })
  .toFile('public/images/gr-social.jpg')
