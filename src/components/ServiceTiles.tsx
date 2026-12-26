import { Link } from '@tanstack/react-router'
import { Icon } from '~/components/Icon'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import type { ProductPath } from '~/data/products'

export type ServiceTile = {
  title: string
  text: string
  to: ProductPath
  // "Detalii și prețuri", "Detalii și modele"
  cue: string
  image: ImageName
  // object-position of the 4:3 crop on phones and the 4:5 one from lg
  position?: string
  // White-background product shot: shown whole, and multiplied so that it takes
  // the frame's colour
  onWhite?: boolean
  // For a photo drawn much wider than its frame
  sizes?: string
}

// Photo tiles that lead to the page of each product
export function ServiceTiles({ tiles }: { tiles: ServiceTile[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
      {tiles.map((tile) => (
        <li key={tile.to}>
          <article className="group relative flex h-full flex-col">
            <div
              className={`relative aspect-square overflow-hidden rounded-xl sm:aspect-[4/3] lg:aspect-[4/5] ${
                tile.onWhite ? 'bg-[#e9e6e1]' : 'bg-slate-900'
              }`}
            >
              <ResponsiveImage
                name={tile.image}
                alt=""
                sizes={tile.sizes ?? '(min-width: 1280px) 290px, (min-width: 1024px) 23vw, 50vw'}
                style={tile.position ? { objectPosition: tile.position } : undefined}
                className={`h-full w-full transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04] ${
                  tile.onWhite ? 'object-contain object-bottom mix-blend-multiply forced-colors:mix-blend-normal' : 'object-cover'
                }`}
              />
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-amber-400 to-orange-500 transition-transform duration-500 ease-out group-focus-within:scale-x-100 group-hover:scale-x-100"
              />
            </div>
            <h3 className="mt-3 leading-snug font-semibold text-zinc-900 sm:mt-4 sm:text-lg">
              <Link
                to={tile.to}
                className="after:absolute after:inset-0 after:rounded-xl group-hover:text-amber-800"
              >
                {tile.title}
              </Link>
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-zinc-600">{tile.text}</p>
            <p
              aria-hidden="true"
              className="mt-auto flex items-center gap-1.5 pt-2 text-sm font-semibold text-amber-800"
            >
              {tile.cue}
              <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
            </p>
          </article>
        </li>
      ))}
    </ul>
  )
}
