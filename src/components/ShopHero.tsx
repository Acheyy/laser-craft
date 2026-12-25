import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import { useId } from 'react'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { Container } from '~/components/ui'
import { SHOW_CHRISTMAS_PROMO, formatLei } from '~/data/business'
import { type ShopProduct, linkedShopProduct } from '~/data/shop'

// Hero of /magazin: text on the left, and the shop's own photos on the
// right. They were all shot on the hero's slate, so with their edges masked
// (.shop-scene-photo in app.css) they read as one table of pieces, each linking to
// its product page with its price. Phones show the first three.
//
// `oval`: masked to an ellipse around the piece, for the photos whose
// backdrop is lighter than the slate. `fade` is how far the side edges fade,
// for a piece that nearly fills the width of its photo.
type ScenePiece = { slug: string; short: string; fade?: string; oval?: boolean }

const scene: Array<{ product: ShopProduct } & Omit<ScenePiece, 'slug'>> = (
  SHOW_CHRISTMAS_PROMO
    ? ([
        { slug: 'glob-craciun-cu-nume', short: 'Glob cu nume', fade: '10%' },
        { slug: 'glob-craciun-lemn-craiova', short: 'Glob din lemn' },
        { slug: 'glob-craciun-sat-de-iarna', short: 'Sat de iarnă' },
        { slug: 'breloc-cu-nume', short: 'Breloc cu nume', oval: true },
      ] satisfies ScenePiece[])
    : ([
        { slug: 'breloc-inima-geometrica', short: 'Breloc inimă' },
        { slug: 'breloc-cu-nume', short: 'Breloc cu nume', oval: true },
        { slug: 'decor-mama-si-copil', short: 'Mamă și copil' },
        { slug: 'decor-love-pisici', short: '„LOVE” cu pisici', fade: '10%', oval: true },
      ] satisfies ScenePiece[])
).map(({ slug, ...piece }: ScenePiece) => ({ product: linkedShopProduct(slug)!, ...piece }))

export function ShopHero({
  title,
  intro,
}: {
  title: React.ReactNode
  intro: React.ReactNode
}) {
  return (
    <section className="relative overflow-hidden bg-slate-900">
      <Container className="relative">
        <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-8">
          <div className="min-w-0 pt-5 pb-4 sm:pt-10 lg:self-center lg:py-14">
            <nav aria-label="Cale de navigare">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-400">
                <li>
                  <Link to="/" className="-my-3 inline-block py-3 hover:text-amber-300">
                    Acasă
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">›</span>
                  <span aria-current="page" className="text-zinc-200">
                    Magazin
                  </span>
                </li>
              </ol>
            </nav>
            <h1 className="mt-2.5 text-[1.75rem] leading-[1.1] sm:mt-3 font-extrabold text-white text-balance sm:text-5xl sm:leading-[1.05]">
              {title}
            </h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-zinc-300 sm:mt-5 sm:text-lg">
              {intro}
            </p>
          </div>

          <ul className="flex lg:self-stretch">
            {scene.map(({ product, ...piece }, index) => (
              <li
                key={product.slug}
                className={`relative min-w-0 flex-1 ${index === 3 ? 'max-sm:hidden' : ''}`}
              >
                <ScenePhoto product={product} {...piece} priority={index < 3} />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  )
}

function ScenePhoto({
  product,
  short,
  fade,
  oval,
  priority,
}: { product: ShopProduct; priority: boolean } & Omit<ScenePiece, 'slug'>) {
  const nameId = useId()
  const priceId = useId()
  return (
    <Link
      to="/magazin/$slug"
      params={{ slug: product.slug }}
      aria-labelledby={`${nameId} ${priceId}`}
      className="shop-scene-link group block pb-5 text-center sm:pb-8"
    >
      <div
        className={`shop-scene-photo -mx-[14%] lg:-mx-[18%] ${oval ? 'shop-scene-oval' : ''}`}
        style={fade ? ({ '--fade': fade } as React.CSSProperties) : undefined}
      >
        <ResponsiveImage
          name={product.image}
          alt={product.alt}
          sizes="(min-width: 1280px) 220px, (min-width: 1024px) 18vw, (min-width: 640px) 30vw, 42vw"
          loading={priority ? 'eager' : 'lazy'}
          className="aspect-square h-auto w-full object-cover transition-transform sm:aspect-auto duration-700 ease-out motion-safe:group-hover:scale-[1.05]"
        />
      </div>
      <span id={nameId} className="relative block text-xs leading-snug text-zinc-300 sm:text-sm">
        {short}
      </span>{' '}
      <span
        id={priceId}
        className="mt-0.5 block font-display text-lg leading-tight font-bold text-white transition-colors group-hover:text-amber-300 sm:text-2xl"
      >
        {formatLei(product.price)}
      </span>
    </Link>
  )
}
