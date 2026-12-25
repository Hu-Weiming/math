// Compact versions of the calculations shown under each chart.
export const samples:Record<string,string> = {
  birthday: `function collision(n) {
  let distinct = 1
  for (let i = 0; i < n; i++) distinct *= (365 - i) / 365
  return 1 - distinct
}`,
  dice: `const count = Array(13).fill(0)
for (let red = 1; red <= 6; red++) {
  for (let blue = 1; blue <= 6; blue++) count[red + blue]++
}
const probabilities = count.map(n => n / 36)`,
  coin: `function frequency(p, n) {
  let heads = 0
  for (let i = 0; i < n; ++i) if (Math.random() < p) heads++
  return heads / n
}`,
  binomial: `function freeThrows(p) {
  return Array.from({ length: 10 }, () => Math.random() < p)
    .filter(Boolean).length
}`,
  draw: 'const bothRed = red => red / 10 * (red - 1) / 9',
  bayes: `function fromBoxA(prior) {
  const a = prior * 0.8
  const b = (1 - prior) * 0.2
  return a / (a + b)
}`,
  independent: `const intersection = k => Math.floor(k / 2) / 12
const independent = k => intersection(k) === (1/2) * (k/12)`,
  geometric: `const firstSuccess = (p, k) => (1 - p) ** (k - 1) * p
const noSuccessAfterTen = p => (1 - p) ** 10`,
  collector: `function averagePacks(n) {
  let total = 0
  for (let k = 0; k < n; k++) total += n / (n - k)
  return total
}`,
  risk: 'const drawScore = m => Math.random() < 1 / m ? m : 0',
  walk: `function walk(n) {
  let position = 0
  for (let i = 0; i < n; i++) position += Math.random() < 0.5 ? -1 : 1
  return position
}`,
  'central-limit': `function standardized(n, p = 0.2) {
  let sum = 0
  for (let i = 0; i < n; i++) sum += Number(Math.random() < p)
  return (sum - n * p) / Math.sqrt(n * p * (1 - p))
}`,
  simpson: `const rate = (p, easy, hard) => p * easy + (1 - p) * hard
const a = rate(0.2, 0.9, 0.4)
const b = rate(0.8, 0.8, 0.3)`,
  waiting: 'const within = minutes => Math.min(1, Math.max(0, minutes / 10))',
  runs: `function exactProbability(k) {
  let count = 0
  for (let i = 0; i < 1024; i++) {
    if (i.toString(2).includes("1".repeat(k))) count++
  }
  return count / 1024
}`,
  'shared-ride': `function meet(minutes) {
  const a = 60 * Math.random()
  const b = 60 * Math.random()
  return Math.abs(a - b) <= minutes
}`
}
