// Small, readable versions of the calculations that drive the diagrams.
// Lengths and angles are model coordinates, independent of the camera.
export const examples: Record<string,string> = {
  'triangle-angles': `// 用叉积和点积计算两条边之间的内角
function angle([x, y], [u, v]) {
  return Math.atan2(Math.abs(x*v - y*u), x*u + y*v)
}
const radians = angle(AB, AC) + angle(BA, BC) + angle(CA, CB)`,
  pythagoras: `const large = (a + b)**2
const triangle = a * b / 2
const c = Math.sqrt(large - 4 * triangle)`,
  'circle-area': `// n 取偶数。上方与下方的弧各有 n/2 段。
const chord = 2 * r * Math.sin(Math.PI / n)
const width = n * chord / 2
const height = r * Math.cos(Math.PI / n)
const area = Math.PI * r**2`,
  parallelogram: `// t 从 0 变到 1 时，剪下的小块恰好平移一个底边
const moved = triangle.map(([x, y]) => [x + base*t, y])
const area = base * height`,
  trapezoid: `// 副本绕中点 M 旋转 180 度后的位置
const copy = vertices.map(([x,y]) => [2*M.x - x, 2*M.y - y])
const area = (topBase + bottomBase) * height / 2`,
  polygon: `const triangles = n - 2
const angleSum = triangles * 180
const regularAngle = angleSum / n`,
  similar: `// elevation 为光线与水平面的夹角，单位为弧度
const poleShadow = poleHeight / Math.tan(elevation)
const buildingHeight = buildingShadow * poleHeight / poleShadow`,
  centroid: `const G = [
  (A.x + B.x + C.x) / 3,
  (A.y + B.y + C.y) / 3
]`,
  incircle: `// a、b、c 分别为 A、B、C 的对边
const perimeter = a + b + c
const center = [
  (a*A.x + b*B.x + c*C.x) / perimeter,
  (a*A.y + b*B.y + c*C.y) / perimeter
]
const radius = 2 * area / perimeter`,
  circumcircle: `// 取底边中点为原点，两端横坐标为 ±x，第三个点在 (0,h)
const y = (h**2 - x**2) / (2*h)
const center = [0, y]
const radius = Math.hypot(x, y)`,
  'inscribed-angle': `// P 在另一段弧上，A、B 围住的弧对应圆心角 theta
const angleAtP = theta / 2
const degrees = angleAtP * 180 / Math.PI`,
  reflection: `// 河岸取为 y = 0，A、B 均在岸线同侧
const mirror = [B.x, -B.y]
const t = A.y / (A.y + B.y)
const bestX = A.x + (B.x - A.x)*t
const shortest = Math.hypot(A.x - mirror[0], A.y - mirror[1])`,
  thales: `// A = (-r,0)，B = (r,0)
const x = r * Math.cos(theta), y = r * Math.sin(theta)
// 向量 PA 和 PB 的点积在数值误差内等于零
const dot = (-r - x) * (r - x) + y*y`,
  clock: `const hourAngle = (hour % 12) * 30 + minutes / 2
const minuteAngle = minutes * 6
const d = Math.abs(hourAngle - minuteAngle)
const angle = Math.min(d, 360 - d)`,
  pizza: `const fraction = degrees / 360
const area = fraction * Math.PI * radius**2
const crust = fraction * 2 * Math.PI * radius`,
  paper: `const before = length / width
const after = width / (length / 2)
const unchanged = Math.SQRT2`,
  track: `const lap = r => 2*straight + 2*Math.PI*r
const offset = lap(innerRadius + gap*lanes) - lap(innerRadius)`,
  'cone-area': `const l = Math.hypot(r, h)
const arc = 2 * Math.PI * r
const radians = arc / l
const lateralArea = arc * l / 2`,
  'cylinder-net': `const length = 2 * Math.PI * r
const labelArea = length * height
const totalArea = labelArea + 2 * Math.PI * r**2`,
  'cone-volume': `// t 从锥顶的 0 变化到底面的 1
const diskArea = Math.PI * (r*t)**2
const cylinder = Math.PI * r**2 * h
const cone = cylinder / 3`,
  'sphere-zone': `const lowerRadius = Math.sqrt(R**2 - y**2)
const upperRadius = Math.sqrt(R**2 - (y+h)**2)
const surfaceArea = 2 * Math.PI * R * h`,
  'sphere-volume': `const area = r => Math.PI * r**2
const disk = area(Math.sqrt(R**2 - y**2))
const annulus = area(R) - area(y)
const sphere = 2 * (area(R)*R - area(R)*R/3)`,
  'sphere-cap': `const baseRadius = Math.sqrt(h * (2*R - h))
const capVolume = Math.PI * h**2 * (R - h/3)`,
  'cube-net': `// 将两片相邻的正方形沿公共边折起，t 为折叠进度
const angle = Math.PI / 2 * t
const side = [a*Math.cos(angle), a*Math.sin(angle)]
const lid = [
  side[0] + a*Math.cos(2*angle),
  side[1] + a*Math.sin(2*angle)
]`,
  'cube-section': `// 边 AB 与 x + y + z = k 的交点
function intersect(A, B, k) {
  const sum = ([x,y,z]) => x+y+z
  const t = (k - sum(A)) / (sum(B) - sum(A))
  if (t < 0 || t > 1) return null
  return A.map((x,i) => x + t*(B[i] - x))
}`,
  pyramid: `const base = a**2
const height = a
const onePart = base * height / 3`,
  torus: `// u 为公转角，v 为圆截面上的角度
const d = R + r*Math.cos(v)
const position = [d*Math.cos(u), r*Math.sin(v), d*Math.sin(u)]
const volume = Math.PI * r**2 * (2*Math.PI*R)`,
  euler: `const V = 2*n
const E = 3*n
const F = n+2
const eulerCharacteristic = V - E + F`,
  dual: `// 六个中心分布在三条坐标轴上，连接不同轴上的点
const centers = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]
const edges = []
for (let i = 0; i < 6; i++) {
  for (let j = i+1; j < 6; j++) {
    if (Math.floor(i/2) !== Math.floor(j/2)) edges.push([i,j])
  }
}`,
  'box-diagonal': `const baseDiagonal = Math.hypot(length, width)
const maxLength = Math.hypot(baseDiagonal, height)`,
  glass: `// t 为水深占杯高的比例，单位取厘米
const surface = r + (R-r)*t
const waterML = Math.PI * H*t *
  (surface**2 + surface*r + r**2) / 3`,
  water: `// r 与 h 都以分米为单位
const baseArea = Math.PI * r**2
const volumeInLiters = baseArea * h`
}
