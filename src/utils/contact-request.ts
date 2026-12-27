// The message started on /contact (components/ContactMessage.tsx): the four
// things a quote needs. As with the other request forms, nothing is stored and
// nothing is sent from here.

import { normalizeText } from '~/utils/cart'

export const contactFields = [
  {
    id: 'product',
    label: 'Ce produs doriți',
    order: 'Produsul',
    placeholder: 'ex.: o plăcuță de adresă',
  },
  {
    id: 'size',
    label: 'Dimensiunile și cantitatea',
    order: 'Dimensiunile și cantitatea',
    placeholder: 'ex.: 30 × 20 cm, 2 bucăți',
  },
  {
    id: 'text',
    label: 'Numele sau textul de pe piesă',
    order: 'Numele sau textul de pe piesă',
    placeholder: 'ex.: Str. Zorilor 35',
  },
  {
    id: 'date',
    label: 'Data până la care aveți nevoie',
    order: 'Am nevoie de comandă până la',
    placeholder: 'ex.: 15 martie',
  },
] as const

export type ContactRequest = Record<(typeof contactFields)[number]['id'], string>

// Page memory only, see useRequestValues
export const contactDraft: ContactRequest = { product: '', size: '', text: '', date: '' }

// With nothing filled in, the four lines are there to be completed in WhatsApp;
// otherwise only what was written.
export function contactMessage(request: ContactRequest) {
  const filled = contactFields.filter((field) => normalizeText(request[field.id]))
  return [
    'Bună ziua! Aș dori o ofertă.',
    '',
    ...(filled.length ? filled : contactFields).map((field) =>
      `${field.order}: ${normalizeText(request[field.id])}`.trimEnd(),
    ),
    '',
    'Vă rog să-mi spuneți prețul și termenul de execuție.',
  ].join('\n')
}
