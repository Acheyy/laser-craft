import { Link } from '@tanstack/react-router'
import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '~/components/Icon'
import { IdeaCard } from '~/components/ProductCards'
import { ResponsiveImage, type ImageName, imageMeta } from '~/components/ResponsiveImage'
import { Container, SectionHeader, buttonClass } from '~/components/ui'
import type { ProductPath } from '~/data/products'

// Made-to-order pieces, uncropped at one height, in a rail that runs to the
// edge of the screen and ends in an invitation to send an idea. No photo
// repeats one from the sections above, and none leads with Christmas.
type Work = {
  image: ImageName
  alt: string
  label: string
  to: ProductPath
}

const works: Work[] = [
  {
    image: '/img/products/placuta-adresa-plexiglas-negru-auriu-3',
    alt: 'Plăcuță de adresă din plexiglas negru lucios cu simbol de casă și text auriu, montată pe perete',
    label: 'Plăcuță cu simbol de casă',
    to: '/placute-adresa',
  },
  {
    image: '/img/products/ornament-pisica-inger-plexiglas-roz',
    alt: 'Pisicuță-înger din plexiglas roz, așezată pe un nor, cu aureolă, aripi și detalii conturate în negru',
    label: 'Pisicuță-înger',
    to: '/cadouri-personalizate',
  },
  {
    image: '/img/products/gravura-lemn-detaliu-nume',
    alt: 'Detaliu de gravură laser pe lemn baițuit, cu numele „Nicolas” și fulgi de nea',
    label: 'Gravură pe lemn, detaliu',
    to: '/gravura-laser-craiova',
  },
  {
    image: '/img/products/litere-volumetrice-decor-eveniment-1',
    alt: 'Litere volumetrice din plexiglas alb pe panou crem, decor de eveniment cu aranjament floral',
    label: 'Decor de eveniment, Roselle',
    to: '/litere-volumetrice',
  },
  {
    image: '/img/products/placuta-adresa-plexiglas-negru-auriu-1',
    alt: 'Plăcuță de adresă din plexiglas negru cu litere și cifre aurii volumetrice',
    label: 'Plăcuță de adresă pe 2 straturi',
    to: '/placute-adresa',
  },
]

export function RecentWork() {
  const railRef = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState<'start' | 'middle' | 'end' | 'none'>('start')

  useEffect(() => {
    const rail = railRef.current
    if (!rail) return
    const update = () => {
      const room = rail.scrollWidth - rail.clientWidth
      setEdge(
        room < 2
          ? 'none'
          : rail.scrollLeft < 2
            ? 'start'
            : rail.scrollLeft > room - 2
              ? 'end'
              : 'middle',
      )
    }
    update()
    rail.addEventListener('scroll', update, { passive: true })
    const observer = new ResizeObserver(update)
    observer.observe(rail)
    return () => {
      rail.removeEventListener('scroll', update)
      observer.disconnect()
    }
  }, [])

  const page = (direction: 1 | -1) => {
    const rail = railRef.current
    // No `behavior`: the rail's CSS scroll-behavior decides, and reduced
    // motion turns that off.
    rail?.scrollBy({ left: direction * rail.clientWidth * 0.7 })
  }

  const arrow = (direction: 1 | -1) => {
    const disabled = direction === 1 ? edge === 'end' : edge === 'start'
    return (
      <button
        type="button"
        onClick={() => page(direction)}
        // aria-disabled, not disabled: focus stays on the button at the end.
        aria-disabled={disabled}
        aria-label={direction === 1 ? 'Lucrările următoare' : 'Lucrările anterioare'}
        className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-zinc-300 text-zinc-900 transition-colors hover:border-slate-900 hover:bg-slate-900 hover:text-white aria-disabled:pointer-events-none aria-disabled:border-zinc-200 aria-disabled:text-zinc-400"
      >
        <Icon name="arrowRight" className={`h-5 w-5 ${direction === -1 ? 'rotate-180' : ''}`} />
      </button>
    )
  }

  return (
    <section className="overflow-clip bg-white py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="mb-7 flex items-end justify-between gap-6 sm:mb-9">
          <SectionHeader title="Lucrări recente din atelierul din Craiova" className="mb-0! sm:mb-0!" />
          {edge !== 'none' && (
            <div className="hidden shrink-0 gap-2 sm:flex">
              {arrow(-1)}
              {arrow(1)}
            </div>
          )}
        </div>
      </Container>

      {/* The rail's padding lines its first photo up with the container. */}
      <div className="drift-in">
        <ul
          ref={railRef}
          className="flex snap-x gap-3 overflow-x-auto overscroll-x-contain px-(--rail-pad) -mt-1 pt-1 pb-2 [--rail-pad:max(1rem,calc((100%-80rem)/2+1rem))] scroll-px-(--rail-pad) [scrollbar-width:none] motion-safe:scroll-smooth sm:gap-5 sm:[--rail-pad:max(1.5rem,calc((100%-80rem)/2+1.5rem))] lg:[--rail-pad:max(2rem,calc((100%-80rem)/2+2rem))]"
        >
          {works.map((work) => (
            <li key={work.image} className="shrink-0 snap-start">
              <WorkCard work={work} />
            </li>
          ))}
          <li className="w-64 shrink-0 snap-start sm:w-72">
            <IdeaCard
              text="Trimiteți-ne o poză sau o schiță și vă facem o ofertă gratuită."
              whatsappMessage="Bună ziua! Aș dori o ofertă pentru un produs personalizat."
              className="h-64 sm:h-80 lg:h-[25rem]"
            />
          </li>
        </ul>
      </div>

      <Container className="mt-7 sm:mt-9">
        <Link to="/portofoliu" className={buttonClass('outlineLight')}>
          Vedeți tot portofoliul
          <Icon name="arrowRight" className="w-5 h-5" />
        </Link>
      </Container>
    </section>
  )
}

// Named by its label only; the photo alt stays readable in browse mode.
function WorkCard({ work }: { work: Work }) {
  const labelId = useId()
  const { width, height } = imageMeta(work.image)
  const ratio = width / height
  return (
    <Link to={work.to} aria-labelledby={labelId} className="group block rounded-xl">
      <div
        className="h-64 overflow-hidden rounded-xl bg-zinc-100 sm:h-80 lg:h-[25rem]"
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        <ResponsiveImage
          name={work.image}
          alt={work.alt}
          sizes={`(min-width: 1024px) ${Math.round(400 * ratio)}px, (min-width: 640px) ${Math.round(320 * ratio)}px, ${Math.round(256 * ratio)}px`}
          className="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
        />
      </div>
      <p
        id={labelId}
        className="mt-3 text-[15px] font-semibold text-zinc-900 group-hover:text-amber-800"
      >
        {work.label}
      </p>
    </Link>
  )
}
