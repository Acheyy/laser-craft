import { Link } from '@tanstack/react-router'
import { useId } from 'react'
import { Icon } from '~/components/Icon'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { SHOW_CHRISTMAS_PROMO } from '~/data/business'
import { type ProductPath, getProduct } from '~/data/products'

// The home product grid: one sheet cut into tiles, with the kerf showing
// between them (.cut-sheet in app.css). Phones: the plaque across, the rest
// two by two. Desktop: the plaque fills the left of the first two rows, two
// landscape tiles sit beside it, four portrait ones below.
//
// Photos may differ from the shared product.image where the tile needs
// another crop, or where the hero already shows that piece.
type Tile = {
  to: ProductPath | '/servicii'
  hash?: string
  label: string
  hint: string
  description?: string
  image: ImageName
  alt: string
  position?: string
  seasonal?: boolean
  shape: 'lead' | 'wide' | 'tall'
  // Overrides the shape's `sizes` when the photo is much wider than its
  // frame, so object-cover draws it wider than the tile
  sizes?: string
}

function productTile(
  to: ProductPath,
  shape: Tile['shape'],
  photo?: Partial<Pick<Tile, 'image' | 'alt' | 'position' | 'sizes'>>,
): Tile {
  const product = getProduct(to)
  return {
    to,
    shape,
    label: product.label,
    hint: product.hint,
    description: product.description,
    image: product.image,
    alt: product.alt,
    position: product.imagePosition,
    seasonal: product.seasonal,
    ...photo,
  }
}

const tiles: Tile[] = [
  productTile('/placute-adresa', 'lead', {
    image: '/img/products/placuta-adresa-plexiglas-negru-auriu-2',
    alt: 'Plăcuță de adresă orizontală din plexiglas negru lucios cu cifre aurii și distanțiere aurii',
    position: '50% 75%',
  }),
  productTile('/cadouri-personalizate', 'wide'),
  productTile('/litere-volumetrice', 'wide', {
    image: '/img/products/litere-volumetrice-decor-eveniment-2',
    alt: 'Litere volumetrice din plexiglas alb „Nuntă de probă” pe panou crem, cu aranjament floral',
    // Keeps the whole text in the portrait phone crop
    position: '28% 60%',
    sizes:
      '(min-width: 1280px) 505px, (min-width: 1024px) 40vw, (min-width: 640px) 57vw, 94vw',
  }),
  productTile('/taiere-laser-plexiglas', 'tall', {
    image: '/img/products/ornament-craciun-inima-geometrica-roz',
    alt: 'Inimă geometrică din plexiglas roz, cu zeci de triunghiuri decupate laser',
    position: '50% 55%',
  }),
  // Keeps the metal ring clear of the top edge in the square tablet frame
  productTile('/gravura-laser-craiova', 'tall', { position: '50% 25%' }),
  {
    to: '/servicii',
    hash: 'taiere-laser-lemn',
    shape: 'tall',
    label: 'Tăiere laser lemn și MDF',
    hint: 'lemn, placaj, MDF',
    image: '/img/products/glob-craciun-lemn-craiova-brad',
    alt: 'Glob din placaj tăiat laser, cu un brad ajurat și textul „Craiova”',
    position: '50% 50%',
  },
  productTile('/globuri-craciun-personalizate', 'tall'),
]

const shapes = {
  lead: 'col-span-2 lg:col-span-7 lg:row-span-2',
  wide: 'lg:col-span-5',
  tall: 'lg:col-span-3',
}

const frames = {
  lead: 'aspect-[5/4] sm:aspect-[5/3] lg:aspect-auto lg:min-h-0 lg:flex-1',
  wide: 'aspect-[4/5] sm:aspect-[4/3] lg:aspect-[2/1]',
  tall: 'aspect-[4/5] sm:aspect-square lg:aspect-[4/5]',
}

const sizes = {
  lead: '(min-width: 1280px) 706px, (min-width: 1024px) 56vw, 100vw',
  wide: '(min-width: 1280px) 505px, (min-width: 1024px) 40vw, 50vw',
  tall: '(min-width: 1280px) 302px, (min-width: 1024px) 24vw, 50vw',
}

export function ProductSheet() {
  return (
    <ul className="cut-sheet grid grid-cols-2 gap-[3px] lg:grid-cols-12 lg:gap-1">
      {tiles.map((tile) => (
        <li key={tile.label} className={shapes[tile.shape]}>
          <SheetTile tile={tile} />
        </li>
      ))}
    </ul>
  )
}

function SheetTile({ tile }: { tile: Tile }) {
  // The link is named by its title and price only; the photo alt stays
  // readable in browse mode.
  const titleId = useId()
  const hintId = useId()
  const lead = tile.shape === 'lead'
  return (
    <Link
      to={tile.to}
      hash={tile.hash}
      activeOptions={{ includeHash: true }}
      aria-labelledby={`${titleId} ${hintId}`}
      className={`group flex h-full flex-col ${
        lead ? 'bg-paper' : 'bg-slate-900'
      }`}
    >
      <div className={`relative overflow-hidden ${frames[tile.shape]}`}>
        <ResponsiveImage
          name={tile.image}
          alt={tile.alt}
          sizes={tile.sizes ?? sizes[tile.shape]}
          style={tile.position ? { objectPosition: tile.position } : undefined}
          className={`h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04] lg:absolute lg:inset-0 ${
            // White-background product shot: multiply lets it take the
            // tile's paper tone, and the mask fades the gloved hand out
            // where the photo ends.
            lead ? 'mix-blend-multiply [mask-image:linear-gradient(#000_90%,transparent)]' : ''
          }`}
        />
        {SHOW_CHRISTMAS_PROMO && tile.seasonal && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-400 px-2.5 py-1 text-xs font-bold text-slate-950 shadow">
            Comenzi de Crăciun
          </span>
        )}
      </div>
      <div
        className={`relative flex flex-1 items-end gap-3 p-3.5 sm:p-5 ${lead ? 'lg:flex-none' : ''}`}
      >
        {/* The cut line: drawn across the tile on hover and focus. */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-amber-400 to-orange-500 transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
        />
        <div className="min-w-0 flex-1 self-start">
          <h3
            id={titleId}
            className={`font-display leading-tight font-bold text-balance ${
              lead ? 'text-2xl text-zinc-900 sm:text-3xl' : 'text-lg text-white sm:text-xl'
            }`}
          >
            {tile.label}
          </h3>
          <p
            id={hintId}
            className={`mt-1 font-semibold ${
              lead ? 'text-amber-800 sm:text-lg' : 'text-sm text-amber-300'
            }`}
          >
            {tile.hint}
          </p>
          {lead && <p className="mt-1 text-sm text-zinc-600 sm:text-base">{tile.description}</p>}
        </div>
        <span
          aria-hidden="true"
          className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 group-hover:border-amber-400 group-hover:bg-amber-400 group-hover:text-slate-950 sm:inline-flex ${
            lead ? 'border-zinc-300 text-zinc-900' : 'border-white/25 text-white'
          }`}
        >
          <Icon name="arrowRight" className="h-5 w-5" />
        </span>
      </div>
    </Link>
  )
}
