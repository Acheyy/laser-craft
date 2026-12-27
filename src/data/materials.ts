import { MAX_ACRYLIC_MM, MAX_PLYWOOD_MM, MAX_WOOD_MM } from '~/utils/service-requests'

// What the laser cuts and engraves, as published on /servicii and /despre-noi.
// `mm`: the published maximum, only where there is one. Two lists, not a
// matrix: an empty cell would say "no" where the workshop has said nothing.
export const materials: Array<{
  title: string
  items: Array<{ name: string; swatch: string; mm?: number }>
}> = [
  {
    title: 'Pentru tăiere laser',
    items: [
      { name: 'Plexiglas (acril)', swatch: 'plexiglas', mm: MAX_ACRYLIC_MM },
      { name: 'Placaj și MDF', swatch: 'placaj', mm: MAX_PLYWOOD_MM },
      { name: 'Lemn masiv', swatch: 'lemn', mm: MAX_WOOD_MM },
      { name: 'Policarbonat', swatch: 'policarbonat' },
      { name: 'Piele naturală și sintetică', swatch: 'piele' },
      { name: 'Textile și fetru', swatch: 'textile' },
      { name: 'Carton și hârtie', swatch: 'carton' },
    ],
  },
  {
    title: 'Pentru gravură laser',
    items: [
      { name: 'Lemn și bambus', swatch: 'lemn' },
      { name: 'Sticlă și cristal', swatch: 'sticla' },
      { name: 'Piele', swatch: 'piele' },
      { name: 'Acril și plastic', swatch: 'plexiglas' },
    ],
  },
]

// "plexiglas (acril), placaj și MDF, …", for running text
export const materialNames = materials.map((group) =>
  group.items.map(({ name }) => `${name.charAt(0).toLowerCase()}${name.slice(1)}`).join(', '),
)
