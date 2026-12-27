// Builds the pieces of the cut sheet on /despre-noi (components/CutSheet.tsx)
// from the contours that scripts/trace-cut-paths.py has already traced from
// the photos: for each piece its shape, and the hole it leaves in the sheet
// (its outer contour alone; the offcuts inside fall through).
//
// Run after trace-cut-paths.py: bun scripts/cut-sheet.ts
import path from 'node:path'

const ROOT = path.resolve(import.meta.dir, '..')
// `trace-cut-paths.py` redraws the heart, to be shown large
const heart = (await Bun.file(path.join(ROOT, 'src/assets/inima.svg')).text()).match(/ d="([^"]+)"/)![1]
const contours = await Bun.file(path.join(ROOT, 'src/data/cut-paths.gen.json')).json()
// Bounding box of the points of one contour (M x y, then relative c and l)
function box(d: string) {
  const tokens = d.match(/[a-zA-Z]|-?\d*\.?\d+/g)!
  let [x, y, i] = [0, 0, 0]
  const points: Array<[number, number]> = []
  let command = ''
  const next = () => Number(tokens[i++])
  while (i < tokens.length) {
    if (/[a-zA-Z]/.test(tokens[i])) command = tokens[i++]
    if (command === 'z') continue
    if (command === 'M') [x, y] = [next(), next()]
    else if (command === 'l') [x, y] = [x + next(), y + next()]
    else if (command === 'c') {
      i += 4
      ;[x, y] = [x + next(), y + next()]
    } else throw new Error(`Unexpected ${command}`)
    points.push([x, y])
  }
  const [xs, ys] = [points.map((p) => p[0]), points.map((p) => p[1])]
  const [left, top] = [Math.min(...xs), Math.min(...ys)]
  return { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top }
}
const area = (d: string) => box(d).width * box(d).height

const pieces: Record<string, string[]> = {
  numar: contours.numar.paths,
  love: contours.love.paths,
  placuta: contours.placuta.paths,
  inima: heart.split(/(?=M)/),
}

const sizes: Record<string, { width: number; height: number }> = {}
const symbols = Object.entries(pieces).map(([id, paths]) => {
  const outline = [...paths].sort((a, b) => area(b) - area(a))[0]
  const { left, top, width, height } = box(outline)
  sizes[id] = { width, height }
  const view = `viewBox="${left} ${top} ${width} ${height}" overflow="visible"`
  const whole = `<symbol id="${id}" ${view}><path fill-rule="evenodd" d="${paths.join('')}"/></symbol>`
  const hole = `<symbol id="${id}-gol" ${view}><path d="${outline}"/></symbol>`
  // Two of the pieces stay in place, so they leave no hole
  return id === 'placuta' || id === 'love' ? whole : `${whole}\n${hole}`
})
const svg = `<svg xmlns="http://www.w3.org/2000/svg">\n${symbols.join('\n')}\n</svg>\n`
await Bun.write(path.join(ROOT, 'src/assets/foaie.svg'), svg)
await Bun.write(path.join(ROOT, 'src/data/cut-sheet.gen.json'), `${JSON.stringify(sizes, null, 1)}\n`)
console.log(`${svg.length} bytes`, sizes)
