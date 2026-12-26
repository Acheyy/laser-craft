// The request forms of the made-to-order services: what each one asks,
// the drafts (page memory only, see useRequestValues) and the messages. Plain
// text in the form of the other messages (utils/plaque-order.ts).

import { ACRYLIC_PRICE_PER_CM2, formatLei } from '~/data/business'
import { marksNote, normalizeText } from '~/utils/cart'

const line = (label: string, text: string) => {
  const clean = normalizeText(text)
  return clean ? [`${label}: ${clean}`] : []
}
const quoted = (label: string, text: string) => {
  const clean = normalizeText(text)
  return clean ? [`${label}: „${clean}”${marksNote(clean)}`] : []
}
const note = (text: string) => (text.trim() ? [`Detalii: ${text.trim()}`] : [])
// Nothing chosen, no line: the message never states a choice nobody made.
const chosen = (label: string, items: ReadonlyArray<{ id: string; order: string }>, id: string) => {
  const item = items.find((item) => item.id === id)
  return item ? [`${label}: ${item.order}`] : []
}
// "3-5" gets the unit; "3 cm" or "nu știu" goes as it was typed.
const withUnit = (text: string, unit: string) => {
  const clean = normalizeText(text)
  return /^[\d.,\s×xX*–-]+$/.test(clean) ? `${clean} ${unit}` : clean
}

// --- Acrylic cutting -------------------------------------------------------

export const acrylicTypes = [
  { id: 'transparent', label: 'Transparent', order: 'plexiglas transparent' },
  { id: 'colorat', label: 'Colorat', order: 'plexiglas colorat' },
  { id: 'oglinda', label: 'Oglindă', order: 'plexiglas oglindă' },
  { id: 'ajutor', label: 'Ajutați-mă să aleg', order: 'plexiglas, vă rog să mă ajutați să aleg tipul' },
] as const

export const MAX_ACRYLIC_MM = 25

export const CALCULATOR_ID = 'calculator'

// The worked examples of the rate, on /taiere-laser-plexiglas and /servicii
export const cutExamples = [
  { label: 'Plăcuță mică sau etichetă', width: 10, height: 5 },
  { label: 'Panou pătrat', width: 20, height: 20 },
  { label: 'Semn sau panou decorativ', width: 30, height: 40 },
].map((item) => {
  const area = item.width * item.height
  return { ...item, area, price: area * ACRYLIC_PRICE_PER_CM2 }
})
// The price table on /servicii links to the calculator with one of them
export const cutAnchor = ({ width, height }: { width: number; height: number }) =>
  `${CALCULATOR_ID}-${width}x${height}`
// Puts one of them in the calculator
export const cutExampleValues = ({ width, height }: { width: number; height: number }) => ({
  width: String(width),
  height: String(height),
  quantity: 1,
})

// Starts from the square panel of the price examples, so the calculator shows
// a result, and how it is reached, before anything is typed.
export const cutDraft = {
  width: '20',
  height: '20',
  tip: '',
  thickness: '',
  details: '',
  quantity: 1,
}
export type CutRequest = typeof cutDraft

const MM = { mm: 1, cm: 10, m: 1000 }

// A size in millimetres, in the unit written after it or else in the field's
// own; null for anything that is not a size. Up to 10 m, to catch typing
// mistakes: it is not a limit of the workshop.
function parseMm(text: string, unit: keyof typeof MM) {
  const match = /^(\d+(?:[.,]\d+)?|[.,]\d+)\s*(mm|cm|m)?$/i.exec(text.trim())
  if (!match) return null
  const factor = MM[(match[2]?.toLowerCase() ?? unit) as keyof typeof MM]
  // Rounded, since 0,3 × 10 is not quite 3 for a computer
  const value = Math.round(Number(match[1].replace(',', '.')) * factor * 1000) / 1000
  return value > 0 && value <= 10000 ? value : null
}
// "12,5", "12.5 cm" and "125 mm" are all twelve and a half centimetres.
export function parseCm(text: string) {
  const value = parseMm(text, 'cm')
  return value && value / 10
}
export const parseThickness = (text: string) => parseMm(text, 'mm')

// The largest thickness mentioned, for the notes on the published limits:
// "18-20", "cca 18 mm" and "1,5-2 cm" too. A number without a unit takes the
// next one written, or else millimetres.
export function largestThickness(text: string) {
  const found = [...text.matchAll(/(\d+(?:[.,]\d+)?)\s*(mm|cm|m(?![a-zăâîșț]))?/gi)]
  return Math.max(
    0,
    ...found.map(([, number], index) => {
      const unit = found.slice(index).find((match) => match[2])?.[2].toLowerCase() ?? 'mm'
      return Number(number.replace(',', '.')) * MM[unit as keyof typeof MM]
    }),
  )
}

// Above this the owner has to say whether it can be made: the site publishes
// no largest size.
export const LARGE_CM = 100

// "21,5": sizes don't take the two decimals of the prices.
export const formatMeasure = (value: number) =>
  String(Math.round(value * 100) / 100).replace('.', ',')

export function cutPrice({ width, height, quantity }: CutRequest) {
  const w = parseCm(width)
  const h = parseCm(height)
  if (!w || !h) return null
  const area = w * h
  return { width: w, height: h, area, each: area * ACRYLIC_PRICE_PER_CM2, total: area * ACRYLIC_PRICE_PER_CM2 * quantity }
}

// What a request can't do without: the sizes, or, for a design file or a set of
// different pieces, both left empty and a few words in the details.
export function missingInCut(request: CutRequest) {
  if (cutPrice(request)) return []
  const { width, height, details } = request
  if (!width.trim() && !height.trim() && details.trim()) return []
  return (['width', 'height'] as const).filter((field) => !parseCm(request[field]))
}

export function cutMessage(request: CutRequest) {
  const price = cutPrice(request)
  const thickness = parseThickness(request.thickness)
  return [
    'Bună ziua! Aș dori o ofertă pentru tăiere laser plexiglas:',
    '',
    ...chosen('Materialul', acrylicTypes, request.tip),
    ...line(
      'Grosimea',
      thickness ? `${formatMeasure(thickness)} mm` : withUnit(request.thickness, 'mm'),
    ),
    ...(price
      ? [`Dimensiunile: ${formatMeasure(price.width)} × ${formatMeasure(price.height)} cm`]
      : []),
    ...(price || request.quantity > 1 ? [`Numărul de bucăți: ${request.quantity}`] : []),
    ...(price ? [`Preț orientativ de pe site: ${formatLei(price.total)}`] : []),
    ...note(request.details),
    '',
    'Vă rog să-mi confirmați prețul și termenul de execuție.',
  ].join('\n')
}

// --- Wood, leather and textiles ---------------------------------------------

export const MAX_WOOD_MM = 15
export const MAX_PLYWOOD_MM = 20

// `max`: the published limits, only where there is one
export const woodMaterials = [
  { id: 'lemn', label: 'Lemn masiv', order: 'lemn masiv', max: MAX_WOOD_MM },
  { id: 'placaj', label: 'Placaj', order: 'placaj', max: MAX_PLYWOOD_MM },
  { id: 'mdf', label: 'MDF', order: 'MDF', max: MAX_PLYWOOD_MM },
  { id: 'piele', label: 'Piele', order: 'piele' },
  { id: 'textile', label: 'Textile, fetru', order: 'textile sau fetru' },
  { id: 'carton', label: 'Carton, hârtie', order: 'carton sau hârtie' },
  { id: 'ajutor', label: 'Ajutați-mă să aleg', order: 'vă rog să mă ajutați să aleg' },
] as const

export const woodDraft = {
  material: '',
  object: '',
  size: '',
  thickness: '',
  details: '',
  quantity: 1,
}
export type WoodRequest = typeof woodDraft

// Without the object there is nothing to price.
export const missingInWood = ({ object, details }: WoodRequest) =>
  !normalizeText(object) && !details.trim()

// The published limit the typed thickness goes over, if any
export function woodLimit({ material, thickness }: WoodRequest) {
  const chosenOne = woodMaterials.find((item) => item.id === material)
  return chosenOne && 'max' in chosenOne && largestThickness(thickness) > chosenOne.max
    ? chosenOne
    : undefined
}

export function woodMessage(request: WoodRequest) {
  const thickness = parseThickness(request.thickness)
  return [
    'Bună ziua! Aș dori o ofertă pentru tăiere laser:',
    '',
    ...chosen('Materialul', woodMaterials, request.material),
    ...line('Piesa', request.object),
    ...line('Dimensiunile', withUnit(request.size, 'cm')),
    ...line(
      'Grosimea',
      thickness ? `${formatMeasure(thickness)} mm` : withUnit(request.thickness, 'mm'),
    ),
    `Numărul de bucăți: ${request.quantity}`,
    ...note(request.details),
    '',
    'Vă rog să-mi spuneți prețul și termenul de execuție.',
  ].join('\n')
}

// --- Engraving -------------------------------------------------------------

export const engravingMaterials = [
  { id: 'lemn', label: 'Lemn', order: 'lemn sau bambus' },
  { id: 'sticla', label: 'Sticlă', order: 'sticlă sau cristal' },
  { id: 'piele', label: 'Piele', order: 'piele' },
  { id: 'plexiglas', label: 'Plexiglas', order: 'plexiglas sau plastic' },
  { id: 'ajutor', label: 'Ajutați-mă să aleg', order: 'vă rog să mă ajutați să aleg' },
] as const

export const engravingDraft = {
  material: '',
  object: '',
  text: '',
  details: '',
  quantity: 1,
}
export type EngravingRequest = typeof engravingDraft

// Without the object there is nothing to price.
export const missingInEngraving = ({ object, details }: EngravingRequest) =>
  !normalizeText(object) && !details.trim()

export function engravingMessage(request: EngravingRequest) {
  return [
    'Bună ziua! Aș dori o ofertă pentru gravură laser:',
    '',
    ...chosen('Materialul', engravingMaterials, request.material),
    ...line('Obiectul', request.object),
    ...quoted('Textul de gravat', request.text),
    `Numărul de bucăți: ${request.quantity}`,
    ...note(request.details),
    '',
    'Vă rog să-mi spuneți prețul și termenul de execuție.',
  ].join('\n')
}

// --- 3D letters ------------------------------------------------------------

export const letterUses = [
  { id: 'nunta', label: 'Nuntă', order: 'nuntă' },
  { id: 'eveniment', label: 'Alt eveniment', order: 'eveniment' },
  { id: 'firma', label: 'Firmă', order: 'firmă' },
  { id: 'altceva', label: 'Altceva', order: 'altceva' },
] as const

export const letterMaterials = [
  { id: 'plexiglas', label: 'Plexiglas', order: 'plexiglas' },
  { id: 'lemn', label: 'Lemn sau MDF', order: 'lemn sau MDF' },
  { id: 'ajutor', label: 'Ajutați-mă să aleg', order: 'vă rog să mă ajutați să aleg' },
] as const

export const lettersDraft = {
  use: '',
  text: '',
  height: '',
  material: '',
  date: '',
  details: '',
}
export type LettersRequest = typeof lettersDraft

export const missingInLetters = ({ text }: LettersRequest) => !normalizeText(text)

// A wedding or an event has a date; a company or anything else, a deadline.
export const hasEventDate = (use: string) => use !== 'firma' && use !== 'altceva'

export function lettersMessage(request: LettersRequest) {
  const height = parseCm(request.height)
  return [
    'Bună ziua! Aș dori o ofertă pentru litere volumetrice:',
    '',
    ...chosen('Pentru', letterUses, request.use),
    ...quoted('Textul', request.text),
    ...line(
      'Înălțimea literelor',
      height ? `${formatMeasure(height)} cm` : withUnit(request.height, 'cm'),
    ),
    ...chosen('Materialul', letterMaterials, request.material),
    ...line(hasEventDate(request.use) ? 'Data evenimentului' : 'Termenul dorit', request.date),
    ...note(request.details),
    '',
    'Vă rog să-mi spuneți prețul și termenul de execuție.',
  ].join('\n')
}
