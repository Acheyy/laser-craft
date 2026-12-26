// The plaque order form (components/PlaqueOrder.tsx): the models it offers,
// the sizes, and the message it writes. Nothing is stored and nothing is sent
// from here: the text opens in WhatsApp or email when the visitor asks for it.

import type { ImageName } from '~/components/ResponsiveImage'
import { formatLei, plaquePricing } from '~/data/business'
import { marksNote, normalizeText } from '~/utils/cart'

// Target of the links to the form: the photo above it, on /placute-adresa
export const ORDER_STAGE_ID = 'modelul'

export type PlaqueSize = (typeof plaquePricing)[number]

// The price table on /servicii links to the form with a size: "marime-30x20"
export const plaqueAnchor = (size: PlaqueSize) => `marime-${size.cm.join('x')}`

// Cheapest (and smallest) first, everywhere on the page
export const plaqueSizes = [...plaquePricing].sort((a, b) => a.price - b.price)

export type PlaqueModel = {
  id: 'inox' | 'auriu' | 'casa'
  title: string
  description: string
  meta: string
  // The photo of the order stage, cropped to a landscape frame
  stage: { image: ImageName; alt: string; position?: string }
  // The gallery photo, in a 4:3 frame. `whole`: a square photo whose piece
  // reaches its edges, so it is fitted instead of cropped
  gallery: {
    image: ImageName
    alt: string
    position?: string
    onWhite?: boolean
    whole?: boolean
  }
}

// The plaques of the price list. The floral house number and the metal plate
// are other builds, made on request, so they are only in the gallery.
export const plaqueModels: PlaqueModel[] = [
  {
    id: 'inox',
    title: 'Text auriu, distanțiere din inox',
    description:
      'Numele străzii și numărul casei decupate în placa neagră, cu plexiglas auriu în spate și distanțiere din inox.',
    meta: 'Plexiglas negru + auriu',
    stage: {
      image: '/img/products/placuta-adresa-plexiglas-negru-auriu-frontal',
      alt: 'Plăcuță de adresă din plexiglas negru și auriu pe două straturi, cu numărul 35 și textul „Str. Zorilor”',
    },
    gallery: {
      image: '/img/products/placuta-adresa-plexiglas-negru-auriu-1',
      alt: 'Plăcuță de adresă din plexiglas negru cu litere și cifre aurii, prinsă cu distanțiere din inox',
      onWhite: true,
      whole: true,
    },
  },
  {
    id: 'auriu',
    title: 'Format orizontal, negru lucios',
    description: 'Numărul casei în cifre aurii, cu distanțiere aurii asortate.',
    meta: 'Plexiglas negru lucios + auriu',
    stage: {
      image: '/img/products/placuta-adresa-plexiglas-negru-auriu-2',
      alt: 'Plăcuță de adresă orizontală din plexiglas negru lucios cu cifre aurii și distanțiere aurii',
      // All four gold standoffs whole; the plaque is a little taller than the frame
      position: '50% 70%',
    },
    gallery: {
      image: '/img/products/placuta-adresa-plexiglas-negru-auriu-2',
      alt: 'Plăcuță de adresă orizontală din plexiglas negru lucios cu cifre aurii și distanțiere aurii',
      position: '50% 85%',
      onWhite: true,
    },
  },
  {
    id: 'casa',
    title: 'Pictogramă de casă și text auriu',
    description: 'Pictograma, numele străzii și numărul în auriu, montaj cu distanțiere.',
    meta: 'Plexiglas negru lucios + auriu',
    stage: {
      image: '/img/products/placuta-adresa-plexiglas-negru-auriu-3',
      alt: 'Plăcuță de adresă din plexiglas negru lucios cu pictogramă de casă și text auriu',
    },
    gallery: {
      image: '/img/products/placuta-adresa-plexiglas-negru-auriu-3',
      alt: 'Plăcuță de adresă din plexiglas negru lucios cu pictogramă de casă și text auriu',
    },
  },
]

// The portfolio's plaques link to the form with their model: "model-casa"
export const plaqueModelAnchor = (model: Pick<PlaqueModel, 'id'>) => `model-${model.id}`

export type PlaqueOrder = {
  model: PlaqueModel
  size: PlaqueSize
  number: string
  street: string
  note: string
  quantity: number
}

// What is being filled in, so that a look at another page of the site and Back
// doesn't empty the form. Page memory only, written in the browser's effects:
// never stored, gone with the tab (the privacy page says so).
export const plaqueDraft: PlaqueOrder = {
  model: plaqueModels[0],
  size: plaqueSizes[0],
  number: '',
  street: '',
  note: '',
  quantity: 1,
}

// Nothing to cut: the order needs a number, a street or both.
export const missingPlaqueText = ({ number, street }: Pick<PlaqueOrder, 'number' | 'street'>) =>
  !normalizeText(number) && !normalizeText(street)

const lowerFirst = (text: string) => `${text.charAt(0).toLowerCase()}${text.slice(1)}`

// Plain text for WhatsApp and email, in the same form as the shop's order
// message (orderMessage in utils/cart.ts). An empty line of the plaque says
// so, since the owner would otherwise have to ask. With details (another size,
// a logo) the total is only the list price, and the message says that too.
export function plaqueMessage({ model, size, number, street, note, quantity }: PlaqueOrder) {
  const line = (label: string, text: string, none: string) => {
    const clean = normalizeText(text)
    return `${label}: ${clean ? `„${clean}”${marksNote(clean)}` : none}`
  }
  const extra = note.trim()
  return [
    'Bună ziua! Aș dori să comand o plăcuță de adresă din plexiglas:',
    '',
    `Modelul: ${model.title} (${lowerFirst(model.meta)})`,
    `Mărimea: ${size.size}`,
    line('Numărul casei', number, 'fără număr'),
    line('Strada', street, 'fără stradă'),
    ...(extra ? [`Alte detalii: ${extra}`] : []),
    `${quantity} × ${formatLei(size.price)} = ${formatLei(quantity * size.price)} (${
      extra ? 'preț standard, ' : ''
    }fără livrare)`,
    '',
    'Vă rog să-mi confirmați prețul, termenul, livrarea și modalitatea de plată.',
  ].join('\n')
}
