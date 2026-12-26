import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import { useId } from 'react'
import { Highlight } from '~/components/PageHero'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { Container } from '~/components/ui'
import { formatLei } from '~/data/business'
import { linkedShopProduct } from '~/data/shop'

// First screen of /cadouri-personalizate: "who is it for" as one dark sheet
// cut into six tiles, each leading to its gift further down. The photos share
// the slate of the sheet; on load the laser runs once through the gaps
// (.gift-sheet in app.css).
type Tile = {
  who: string
  // Section or piece on this page (ids in routes/cadouri-personalizate.tsx)
  to: string
  slug?: string
  // Without a shop product: the photo, and the hint in place of the price
  image?: ImageName
  hint?: string
  alt: string
  // object-position of the square crop
  position: string
}

const tiles: Tile[] = [
  {
    who: 'Cu numele lor',
    to: 'brelocuri',
    slug: 'breloc-cu-nume',
    alt: 'Breloc cu numele „Jonut” din plexiglas alb pe fundal roz',
    position: '50% 53%',
  },
  {
    who: 'Pentru mama',
    to: 'decor',
    slug: 'decor-mama-si-copil',
    alt: 'Decor cu siluetele unei mame și ale unui copil, sub o arcadă magenta',
    position: '50% 66%',
  },
  {
    who: 'Cineva drag',
    to: 'inima',
    slug: 'breloc-inima-geometrica',
    alt: 'Inimă geometrică din plexiglas roz, decupată laser',
    position: '50% 58%',
  },
  {
    who: 'Iubitori de pisici',
    to: 'animale',
    slug: 'decor-love-pisici',
    alt: 'Decor „LOVE” cu siluete de pisici în litere',
    position: '50% 50%',
  },
  {
    who: 'Iubitori de câini',
    to: 'os',
    slug: 'breloc-os-caine',
    alt: 'Os din plexiglas roz cu orificiu în formă de inimă',
    position: '50% 74%',
  },
  {
    who: 'Colegi și clienți',
    to: 'firme',
    image: '/img/products/breloc-gravat-mesaj-personalizat',
    hint: 'la comandă',
    alt: 'Breloc negru gravat cu mesajul „you are INDISPENSABLE”',
    position: '50% 36%',
  },
]

export function GiftHero({
  price,
  intro,
  actions,
}: {
  price: string
  intro: React.ReactNode
  actions: React.ReactNode
}) {
  return (
    <section className="relative overflow-hidden bg-slate-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative pt-3.5 pb-8 sm:py-10 lg:py-14">
        <div className="grid gap-x-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,7fr)] lg:grid-rows-[auto_1fr] xl:gap-x-16">
          <div className="min-w-0 lg:self-end">
            <nav aria-label="Cale de navigare">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-400">
                <li>
                  <Link to="/" className="-my-3 inline-block py-3 hover:text-amber-300">
                    Acasă
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">›</span>
                  <Link to="/servicii" className="-my-3 inline-block py-3 hover:text-amber-300">
                    Servicii
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">›</span>
                  <span aria-current="page" className="text-zinc-200">
                    Cadouri personalizate
                  </span>
                </li>
              </ol>
            </nav>
            <h1 className="mt-2.5 text-[1.625rem] leading-[1.12] font-extrabold text-white text-balance sm:mt-3 sm:text-4xl lg:mt-5 lg:text-[2.75rem] lg:leading-[1.08] xl:text-5xl xl:leading-[1.06]">
              <Highlight>Cadouri personalizate</Highlight> din plexiglas și lemn, realizate în
              Craiova
            </h1>
            <p className="mt-2 flex flex-wrap items-baseline gap-x-2 text-zinc-300 sm:mt-4">
              <span className="font-display text-2xl leading-tight font-bold text-amber-300 sm:text-3xl">
                {price}
              </span>{' '}
              <span className="text-sm sm:text-base">
                <span aria-hidden="true" className="max-[359px]:hidden">
                  ·{' '}
                </span>
                livrare în toată România
              </span>
            </p>
          </div>

          <div className="mt-4 min-w-0 sm:mt-8 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
            <h2 className="font-sans text-[15px] font-semibold tracking-normal text-white sm:text-lg">
              Pentru cine este cadoul?
            </h2>
            <div className="gift-sheet relative mt-2.5 overflow-clip rounded-xl sm:mt-4 sm:rounded-2xl">
              {/* Equal rows, so the cut line in the middle runs in the gap */}
              <ul className="grid auto-rows-fr grid-cols-3 gap-[3px] sm:gap-1">
                {tiles.map((tile, index) => (
                  <li key={tile.who}>
                    <GiftTile tile={tile} eager={index < 3} />
                  </li>
                ))}
              </ul>
              <span aria-hidden="true" className="gift-cut gift-cut-x top-1/2" />
              <span aria-hidden="true" className="gift-cut gift-cut-y left-1/3" />
              <span aria-hidden="true" className="gift-cut gift-cut-y gift-cut-last left-2/3" />
            </div>
          </div>

          <div className="max-w-xl max-lg:mt-6 lg:mt-5">
            {intro}
            <div data-placement="hero" data-hero-actions className="mt-5 lg:mt-7">
              {actions}
            </div>
          </div>
        </div>
      </Container>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
      />
    </section>
  )
}

function GiftTile({ tile, eager }: { tile: Tile; eager: boolean }) {
  const product = linkedShopProduct(tile.slug)
  const whoId = useId()
  const priceId = useId()
  return (
    <a
      href={`#${tile.to}`}
      aria-labelledby={`${whoId} ${priceId}`}
      className="group relative flex h-full flex-col overflow-hidden bg-[#131a29] focus-visible:z-10"
    >
      <div className="aspect-square overflow-hidden [mask-image:linear-gradient(#000_78%,transparent)]">
        <ResponsiveImage
          name={product?.image ?? tile.image!}
          alt={tile.alt}
          sizes="(min-width: 1280px) 210px, (min-width: 1024px) 17vw, 31vw"
          loading={eager ? 'eager' : 'lazy'}
          style={{ objectPosition: tile.position }}
          className="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.06]"
        />
      </div>
      <div className="relative px-1.5 pt-0.5 pb-2.5 text-center sm:pb-4">
        <span
          id={whoId}
          className="block text-[13px] leading-tight font-semibold text-white min-[375px]:text-sm sm:text-base"
        >
          {tile.who}
        </span>{' '}
        <span
          id={priceId}
          className="mt-0.5 block text-[13px] leading-tight font-semibold text-amber-300 sm:text-[15px]"
        >
          {product ? formatLei(product.price) : tile.hint}
        </span>
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gradient-to-r from-amber-400 to-orange-500 transition-transform duration-500 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
    </a>
  )
}
