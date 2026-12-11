// Pre-render the studio's twisted ribbon. Supersampling keeps the pleats crisp at small sizes.
import sharp from 'sharp'
const n = 2800,
  tau = Math.PI * 2
const { cos, sin, pow, abs, sign, min, max, hypot } = Math
const pixels = Buffer.alloc(n * n * 4),
  depth = new Float32Array(n * n).fill(-100)
const curve = (t) => [1.22 * cos(t), 1.22 * sin(t), 0.28 * sin(3 * t + 0.5)]
const add = (a, b, k = 1) => a.map((v, i) => v + k * b[i])
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const norm = (a) => a.map((v) => v / hypot(...a))
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]
const round = (x) => sign(x) * pow(abs(x), 0.36)
function vertex(t, s) {
  const a = curve(t),
    up = norm(add(curve(t + 0.001), curve(t - 0.001), -1))
  const u = [cos(t), sin(t), 0],
    v = cross(up, u)
  const twist = 1.5 * t + 0.15
  const pleat = 1 - 0.037 * pow((1 + cos(152 * t)) * 0.5, 1.45)
  const x = 0.68 * round(cos(s)) * pleat,
    y = 0.385 * round(sin(s)) * pleat
  const [i, j, k] = add(
    add(a, u, x * cos(twist) - y * sin(twist)),
    v,
    y * cos(twist) + x * sin(twist),
  )
  const r = -0.5,
    b = 0.6,
    h = j * cos(b) - k * sin(b)
  return [i * cos(r) - h * sin(r), h * cos(r) + i * sin(r), j * sin(b) + k * cos(b)]
}
const light = norm([-0.38, -0.81, 0.56]),
  gleam = norm([-0.42, -0.6, 1]),
  rim = norm([0.8, -0.4, 0.18])
function point(t, s) {
  const a = vertex(t, s),
    [x, y, z] = a
  const ds = add(vertex(t, s + 0.0005), vertex(t, s - 0.0005), -1)
  const normal = (d) => norm(cross(ds, add(vertex(t + d, s), vertex(t - d, s), -1)))
  const b = normal(0.0003),
    c = normal(tau / 152)
  const shine = (m, l, p) => pow(max(0, dot(m, l)), p)
  const ao = min(1, 0.22 + 0.52 * hypot(x, y) + 0.2 * z)
  const energy =
    (0.34 +
      0.42 * shine(b, light, 1) +
      0.42 * shine(c, light, 1) +
      0.18 * shine(b, rim, 2) +
      0.06 * z) *
    ao
  const spec =
    ao *
    (0.56 * shine(b, gleam, 20) +
      0.15 * shine(c, gleam, 8) +
      0.27 * shine(b, rim, 12) +
      0.24 * pow(1 - abs(b[2]), 4))
  return [
    n * (0.5 + x * 0.239),
    n * (0.5 + y * 0.239),
    z,
    16 + 35 * energy + 260 * spec,
    10 + 61 * energy + 270 * spec,
    65 + 225 * energy + 185 * spec,
  ]
}
function tri(a, b, c) {
  const [x, y] = a,
    dx = b[0] - x,
    dy = b[1] - y,
    ex = c[0] - x,
    ey = c[1] - y
  const area = dx * ey - dy * ex
  if (abs(area) < 0.00001) return
  const top = max(0, Math.ceil(min(y, b[1], c[1]))),
    bottom = min(n - 1, max(y, b[1], c[1]))
  const left = max(0, Math.ceil(min(x, b[0], c[0]))),
    right = min(n - 1, max(x, b[0], c[0]))
  for (let j = top; j <= bottom; j++)
    for (let i = left; i <= right; i++) {
      const u = ((i - x) * ey - (j - y) * ex) / area,
        v = ((j - y) * dx - (i - x) * dy) / area,
        w = 1 - u - v
      if (u < 0 || v < 0 || w < 0) continue
      const id = j * n + i,
        z = a[2] * w + b[2] * u + c[2] * v
      if (z < depth[id]) continue
      depth[id] = z
      for (let k = 0; k < 3; k++)
        pixels[4 * id + k] = min(255, a[k + 3] * w + b[k + 3] * u + c[k + 3] * v)
      pixels[4 * id + 3] = 255
    }
}
let prev
for (let i = 0; i <= 152 * 20; i++) {
  const row = Array.from({ length: 121 }, (_, j) => point((tau * i) / (152 * 20), (tau * j) / 120))
  if (prev)
    for (let k = 0; k < 120; k++) {
      tri(prev[k], row[k], prev[k + 1])
      tri(row[k], row[k + 1], prev[k + 1])
    }
  prev = row
}
await sharp(pixels, { raw: { width: n, height: n, channels: 4 } })
  .trim()
  .resize({ width: 1400 })
  .webp({ quality: 93 })
  .toFile('public/images/forma.webp')
