// The request form for custom gifts (components/GiftRequest.tsx): the kinds it
// offers and the message it writes. Like the plaque form, nothing is stored
// and nothing is sent from here.

import { marksNote, normalizeText } from '~/utils/cart'

export type GiftKind = {
  id: 'breloc' | 'decor' | 'ornament' | 'firma' | 'altceva'
  label: string
  // "Obiectul: …" in the message
  order: string
}

export const giftKinds: GiftKind[] = [
  { id: 'breloc', label: 'Breloc', order: 'breloc' },
  { id: 'decor', label: 'Decor cu suport', order: 'decor cu suport' },
  { id: 'ornament', label: 'Ornament', order: 'ornament' },
  { id: 'firma', label: 'Cadouri pentru firmă', order: 'cadouri pentru firmă' },
  { id: 'altceva', label: 'Altceva', order: 'altceva' },
]

export type GiftRequest = {
  kind: GiftKind
  // Name or text on the piece
  text: string
  details: string
  quantity: number
}

// What is being filled in, kept while the visitor looks at other pages of the
// site. Page memory only, as for the plaques (the privacy page says so).
export const giftDraft: GiftRequest = { kind: giftKinds[0], text: '', details: '', quantity: 1 }

// What the request still lacks to be answered with a price: "Obiectul: breloc"
// alone says too little, and "altceva" says nothing without the details.
export function missingInGift({ kind, text, details }: GiftRequest): 'text' | 'details' | null {
  if (details.trim()) return null
  if (kind.id === 'altceva') return 'details'
  return normalizeText(text) ? null : 'text'
}

export function giftMessage({ kind, text, details, quantity }: GiftRequest) {
  const clean = normalizeText(text)
  const extra = details.trim()
  return [
    'Bună ziua! Aș dori o ofertă pentru un cadou personalizat:',
    '',
    `Obiectul: ${kind.order}`,
    ...(clean ? [`Textul de pe piesă: „${clean}”${marksNote(clean)}`] : []),
    `Numărul de bucăți: ${quantity}`,
    ...(extra ? [`Detalii: ${extra}`] : []),
    '',
    'Vă rog să-mi spuneți prețul și termenul de execuție.',
  ].join('\n')
}
