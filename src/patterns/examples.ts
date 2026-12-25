// Keep the reader-facing snippets stable when the application is minified.
export const examples: Record<string,string> = {
  sine: `function height(radius, angle) {
  // 角度以弧度表示，高度以轮心为零点
  return radius * Math.sin(angle)
}`,
  parabola: `function measure(x, f) {
  const y = x * x / (4 * f)
  const focus = Math.hypot(x, y - f)
  const line = y + f
  return { x, y, focus, line }
}`,
  ellipse: `function ellipse(a, c, t) {
  const b = Math.sqrt(a * a - c * c)
  const x = a * Math.cos(t)
  const y = b * Math.sin(t)
  const rope = Math.hypot(x + c, y) + Math.hypot(x - c, y)
  return { x, y, rope }
}`,
  hyperbola: `function branch(a, c, t, side = 1) {
  // 0 < a < c，side 取 1 或 -1
  const b = Math.sqrt(c * c - a * a)
  const x = side * a * Math.cosh(t)
  const y = b * Math.sinh(t)
  return [x, y]
}`,
  cycloid: `function wheel(R, d, theta) {
  const x = R * theta - d * Math.sin(theta)
  const y = R - d * Math.cos(theta)
  return [x, y]
}`,
  spirograph: `function pen(R, r, d, t) {
  const k = (R - r) / r
  const x = (R - r) * Math.cos(t) + d * Math.cos(k * t)
  const y = (R - r) * Math.sin(t) - d * Math.sin(k * t)
  return [x, y]
}`,
  archimedes: `function spiral(theta, b) {
  const r = b * theta
  return [r * Math.cos(theta), r * Math.sin(theta)]
}`,
  'log-spiral': `function shell(theta, a, b) {
  const r = a * Math.exp(b * theta)
  return [r * Math.cos(theta), r * Math.sin(theta)]
}`,
  rose: `function petal(k, theta) {
  const r = Math.cos(k * theta)
  return [r * Math.cos(theta), r * Math.sin(theta)]
}`,
  lissajous: `function lissajous(t, a, b, phase) {
  // 两个方向的振幅均取 1
  const x = Math.sin(a * t + phase)
  const y = Math.sin(b * t)
  return [x, y]
}`,
  bezier: `function bezier(points, t) {
  if (points.length === 1) return points[0]
  const next = points.slice(1).map(([x, y], i) => {
    const [a, b] = points[i]
    return [a + (x - a) * t, b + (y - b) * t]
  })
  return bezier(next, t)
}`,
  fourier: `function drawTip(circles, t) {
  let x = 0, y = 0
  for (const { k, r, phase } of circles) {
    x += r * Math.cos(k * t + phase)
    y += r * Math.sin(k * t + phase)
  }
  return [x, y]
}`,
  derivative: `function secant(f, x, h) {
  if (h === 0) throw Error('两点必须不同')
  return (f(x + h) - f(x)) / h
}
secant(x => x * x, 2, 0.001) // 约 4.001`,
  integral: `function distance(n, position = 1) {
  // position 取 0、0.5、1，分别对应左端、中点、右端
  let sum = 0
  for (let i = 0; i < n; i++) {
    const t = (i + position) / n
    sum += t * t / n
  }
  return sum
}`,
  pursuit: `function chase(n, i, progress) {
  // 初始半径为 1，progress 是已走完的时间比例
  if (progress >= 1) return [0, 0]
  const r = 1 - progress
  const turn = -Math.log(r) / Math.tan(Math.PI / n)
  const angle = i * 2 * Math.PI / n + turn
  return [r * Math.cos(angle), r * Math.sin(angle)]
}`,
  pendulum: `function pendulum(L, initialAngle, seconds) {
  const omega = Math.sqrt(9.81 / L)
  const angle = initialAngle * Math.cos(omega * seconds)
  return [L * Math.sin(angle), L * Math.cos(angle)]
}`,
  projectile: `function ball(speed, angle, t) {
  const x = speed * Math.cos(angle) * t
  const y = speed * Math.sin(angle) * t - 9.81 * t * t / 2
  return [x, y]
}`,
  catenary: `function compare(a, x, halfSpan) {
  const chain = x => a * (Math.cosh(x / a) - 1)
  const parabola = chain(halfSpan) * (x / halfSpan) ** 2
  return { curve: chain(x), parabola }
}`,
  cardioid: `function ray(t) {
  const point = a => [Math.cos(a), Math.sin(a)]
  // 光源、反射点、下一碰壁点
  return [point(0), point(t), point(2 * t)]
}`,
  'standing-wave': `function displacement(n, x, L, time, baseOmega) {
  const shape = Math.sin(n * Math.PI * x / L)
  return shape * Math.cos(n * baseOmega * time)
}`,
  doppler: `function front(v, c, emittedAt, now) {
  // 已发出的波仍以发射时的位置为中心
  const center = v * emittedAt
  const radius = c * (now - emittedAt)
  return { center, radius }
}`,
  epicycloid: `function outerRoll(R, r, t) {
  const k = (R + r) / r
  const x = (R + r) * Math.cos(t) - r * Math.cos(k * t)
  const y = (R + r) * Math.sin(t) - r * Math.sin(k * t)
  return [x, y]
}`,
  cantor: `function segments(a, b, n) {
  if (!n) return [[a, b]]
  const w = (b - a) / 3
  return [
    ...segments(a, a + w, n - 1),
    ...segments(b - w, b, n - 1)
  ]
}`,
  'sierpinski-triangle': `function jump([x, y], vertices) {
  const i = Math.floor(3 * Math.random())
  const [u, v] = vertices[i]
  return [(x + u) / 2, (y + v) / 2]
}`,
  'sierpinski-carpet': `function carpet(ctx, x, y, size, n) {
  if (!n) return ctx.fillRect(x, y, size, size)
  const s = size / 3
  for (let i = 0; i < 9; i++) {
    if (i === 4) continue
    const u = x + i % 3 * s
    const v = y + Math.floor(i / 3) * s
    carpet(ctx, u, v, s, n - 1)
  }
}`,
  koch: `function replace([x, y], [u, v]) {
  const a = (u - x) / 3, b = (v - y) / 3
  const h = Math.sqrt(3) / 2
  const tip = [x + 1.5 * a + h * b, y + 1.5 * b - h * a]
  return [[x, y], [x + a, y + b], tip,
          [x + 2 * a, y + 2 * b], [u, v]]
}`,
  dragon: `function fold(path) {
  const [u, v] = path.at(-1)
  const copy = path.slice(0, -1).reverse()
  const rotated = copy.map(([x, y]) => [u + y - v, v - x + u])
  return [...path, ...rotated]
}`,
  hilbert: `function expand(path, size) {
  const s = size
  return [
    ...path.map(([x, y]) => [y, x]),
    ...path.map(([x, y]) => [x, y + s]),
    ...path.map(([x, y]) => [x + s, y + s]),
    ...path.map(([x, y]) => [2*s - 1 - y, s - 1 - x])
  ]
}
expand([[0, 0]], 1)`,
  'pythagoras-tree': `function branches(side, angle) {
  const a = side * Math.cos(angle)
  const b = side * Math.sin(angle)
  return { left: a, right: b, area: a * a + b * b }
}`,
  fern: `function leaf([x, y]) {
  const r = Math.random()
  if (r < 0.01) return [0, 0.16 * y]
  if (r < 0.86) return [0.85*x + 0.04*y, -0.04*x + 0.85*y + 1.6]
  if (r < 0.93) return [0.2*x - 0.26*y, 0.23*x + 0.22*y + 1.6]
  return [-0.15*x + 0.28*y, 0.26*x + 0.24*y + 0.44]
}`,
  apollonian: `function otherCircle(a, b, c, old) {
  // 每个圆存储 [k, k*x, k*y]，其中 k 是有向曲率
  return old.map((value, i) =>
    2 * (a[i] + b[i] + c[i]) - value
  )
}`,
  mandelbrot: `function escape(cx, cy, limit) {
  let x = 0, y = 0
  for (let i = 1; i <= limit; i++) {
    const nextX = x*x - y*y + cx
    y = 2*x*y + cy
    x = nextX
    if (x*x + y*y > 4) return i
  }
  return null // 尚未观察到逃逸
}`,
  julia: `function escape(x, y, cx, cy, limit) {
  const radius = Math.max(2, Math.hypot(cx, cy))
  for (let i = 1; i <= limit; i++) {
    const nextX = x*x - y*y + cx
    y = 2*x*y + cy
    x = nextX
    if (x*x + y*y > radius*radius) return i
  }
  return null
}`,
  newton: `function newtonStep(x, y, n) {
  // z <- ((n-1)z + 1/z^(n-1)) / n
  const r = Math.hypot(x, y)
  if (r === 0) return null
  const angle = (1 - n) * Math.atan2(y, x)
  const u = r ** (1 - n)
  return [
    ((n - 1) * x + u * Math.cos(angle)) / n,
    ((n - 1) * y + u * Math.sin(angle)) / n
  ]
}`,
  menger: `function children() {
  const blocks = []
  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = 0; z < 3; z++) {
        const mid = [x, y, z].filter(v => v === 1)
        if (mid.length < 2) blocks.push([x, y, z])
      }
    }
  }
  return blocks
}`,
  aggregation: `function walk(x, y, occupied) {
  const moves = [[1, 0], [-1, 0], [0, 1], [0, -1]]
  if (moves.some(([a, b]) => occupied(x + a, y + b))) {
    return { x, y, stuck: true }
  }
  const [dx, dy] = moves[Math.floor(Math.random() * 4)]
  return { x: x + dx, y: y + dy, stuck: false }
}`,
  terrain: `function midpoint(a, b, q, depth) {
  const limit = 95 * q ** depth
  const offset = (2 * Math.random() - 1) * limit
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + offset]
}`,
  branching: `function branch(x, y, length, angle, turn, q, depth, draw) {
  const u = x + length * Math.cos(angle)
  const v = y + length * Math.sin(angle)
  draw(x, y, u, v)
  if (!depth) return
  for (const dir of [-1, 1]) {
    branch(u, v, q * length, angle + dir * turn, turn, q, depth - 1, draw)
  }
}`,
  vicsek: `function windowTiles(ctx, x, y, w, n, cross) {
  if (!n) return ctx.fillRect(x, y, w, w)
  const kept = cross ? [1, 3, 4, 5, 7] : [0, 2, 4, 6, 8]
  for (const i of kept) {
    const u = x + (i % 3) * w / 3
    const v = y + Math.floor(i / 3) * w / 3
    windowTiles(ctx, u, v, w / 3, n - 1, cross)
  }
}`,
}
