import { createFileRoute, Link } from '@tanstack/react-router'
import type * as React from 'react'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { ContactActions } from '~/components/Contact'
import { Icon } from '~/components/Icon'
import { OrderTicket } from '~/components/OrderTicket'
import { Highlight } from '~/components/PageHero'
import { PortfolioHero } from '~/components/PortfolioHero'
import { IdeaCard } from '~/components/ProductCards'
import { ResponsiveImage, type ImageName, imageMeta } from '~/components/ResponsiveImage'
import { SectionBar } from '~/components/SectionBar'
import { WorkViewer } from '~/components/WorkViewer'
import { ENLARGE_HINT_ID, WorkSectionHeader, WorkTile } from '~/components/WorkWall'
import { Container, Section, SectionHeader, textLink, textLinkDark } from '~/components/ui'
import { type WorkCategory, type WorkEntry, workCategories, workEntries, worksIn } from '~/data/portfolio'
import { PORTFOLIO_WHATSAPP_MESSAGE, getProduct } from '~/data/products'
import { BUSINESS_ID, absoluteUrl, breadcrumbs, jsonLd, seo } from '~/utils/seo'

const PATH = '/portofoliu'

const barSections = workCategories.map(({ id, short, works }) => ({
  id,
  label: short,
  count: works.length,
}))

export const Route = createFileRoute('/portofoliu')({
  component: PortofoliuPage,
  head: () => ({
    ...seo({
      title: 'Portofoliu lucrări laser Craiova – plăcuțe, litere | LaserCraft',
      description:
        'Lucrări laser realizate în Craiova: plăcuțe de adresă, globuri de Crăciun personalizate din plexiglas și lemn, brelocuri cu nume, litere volumetrice și decor.',
      path: PATH,
      image: '/img/og/og-portofoliu-2.jpg',
    }),
    scripts: [
      breadcrumbs([{ name: 'Portofoliu', path: PATH }]),
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'ImageGallery',
        name: 'Portofoliu: lucrări de tăiere și gravură laser',
        url: absoluteUrl(PATH),
        inLanguage: 'ro',
        provider: { '@id': BUSINESS_ID },
        image: workEntries.map((work) => {
          const { width, height, widths } = imageMeta(work.image)
          return {
            '@type': 'ImageObject',
            name: work.title,
            description: work.alt,
            contentUrl: absoluteUrl(`${work.image}-${widths[widths.length - 1]}.webp`),
            width,
            height,
          }
        }),
      }),
    ],
  }),
})

function PortofoliuPage() {
  const [viewing, setViewing] = useState<WorkEntry | null>(null)
  // Synchronous, so the window opens within the tap
  const open = (work: WorkEntry) => flushSync(() => setViewing(work))

  return (
    <>
      <PortfolioHero
        title={
          <>
            Portofoliu: lucrări de tăiere și gravură <Highlight>laser</Highlight>
          </>
        }
        intro={
          <p>
            Proiecte din atelierul nostru din Craiova: plăcuțe de adresă, globuri de Crăciun din
            plexiglas și lemn, brelocuri cu nume, obiecte gravate, litere volumetrice și decor
            pentru evenimente.
          </p>
        }
        actions={<ContactActions message={PORTFOLIO_WHATSAPP_MESSAGE} />}
      />

      <p id={ENLARGE_HINT_ID} hidden>
        Măriți fotografia
      </p>
      {/* The bar stays pinned for as long as this wrapper, so to the end of
          the last category. */}
      <div>
        <SectionBar page="/portofoliu" sections={barSections} unit="lucrări" />
        {workCategories.map((category) => (
          <CategorySection key={category.id} category={category} onOpen={open} />
        ))}
      </div>

      <Techniques />

      <OrderTicket
        title="Aveți un proiect asemănător?"
        intro="Trimiteți-ne poza lucrării care vă place sau ideea dumneavoastră și primiți o ofertă gratuită."
        whatsappMessage={PORTFOLIO_WHATSAPP_MESSAGE}
        emailSubject="Cerere ofertă - proiect asemănător din portofoliu"
      />

      {viewing && <WorkViewer work={viewing} onClose={() => setViewing(null)} />}
    </>
  )
}

type WallProps = { works: WorkEntry[]; onOpen: (work: WorkEntry) => void }

const walls: Record<WorkCategory['id'], { dark: boolean; Wall: React.ComponentType<WallProps> }> = {
  placute: { dark: false, Wall: PlaqueWall },
  cadouri: { dark: true, Wall: GiftWall },
  decoratiuni: { dark: false, Wall: LettersWall },
  globuri: { dark: true, Wall: OrnamentWall },
}

function CategorySection({
  category,
  onOpen,
}: {
  category: WorkCategory
  onOpen: (work: WorkEntry) => void
}) {
  const { dark, Wall } = walls[category.id]
  const titleId = `${category.id}-titlu`
  return (
    <section
      id={category.id}
      aria-labelledby={titleId}
      // The page's scroll padding clears the header; the links also have to
      // clear the category bar when they are reached with (Shift+)Tab.
      className={`scroll-mt-8 overflow-clip py-10 sm:py-16 lg:py-20 [&_:is(a,button)]:scroll-mt-14 ${
        dark ? 'bg-slate-900' : 'bg-white'
      }`}
    >
      <Container>
        <WorkSectionHeader
          id={titleId}
          title={category.title}
          intro={category.intro}
          dark={dark}
          link={
            <Link
              to={category.link.to}
              className={`${dark ? textLinkDark : textLink} inline-flex min-h-11 shrink-0 items-center gap-1.5`}
            >
              {category.link.label}
              <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
            </Link>
          }
        />
        <Wall works={worksIn(category.id)} onOpen={onOpen} />
      </Container>
    </section>
  )
}

// Landscape frames in two columns, and the tall house number beside them from
// lg. Phones: the first across the screen, then pairs; on its side (`side:`,
// app.css) three in a row, so that a whole photo fits on the screen.
function PlaqueWall({ works, onOpen }: WallProps) {
  return (
    <ul className="grid grid-cols-pairs gap-x-3 gap-y-6 sm:gap-x-5 sm:gap-y-8 side:grid-cols-3 lg:grid-cols-3 lg:gap-x-6">
      {works.map((work, index) => {
        const first = index === 0
        const tall = index === works.length - 1
        return (
          <WorkTile
            key={work.id}
            work={work}
            onOpen={onOpen}
            // The tall photo is cropped at the sides, so it is drawn wider
            // than its frame
            sizes={
              tall
                ? '(min-width: 1280px) 555px, (min-width: 1024px) 48vw, 50vw'
                : `(min-width: 1280px) 390px, (min-width: 1024px) 31vw, ${first ? '100vw' : '50vw'}`
            }
            frame={`rounded-xl bg-[#e9e6e1] ${
              tall ? 'aspect-[4/3] lg:aspect-auto lg:min-h-0 lg:flex-1' : 'aspect-[4/3]'
            }`}
            className={
              tall
                ? 'lg:col-start-3 lg:row-span-2 lg:row-start-1'
                : first
                  ? 'max-lg:col-span-full side:col-span-1'
                  : ''
            }
            photoClassName="work-photo"
            captionClassName={`pt-3 ${tall ? 'lg:flex-none' : ''}`}
          />
        )
      })}
      <li className="col-span-full side:col-span-1">
        <IdeaCard
          title="Vreți o plăcuță cu alt text sau model?"
          text="Trimiteți-ne o poză sau o schiță și vă spunem prețul."
          whatsappMessage={getProduct('/placute-adresa').whatsappMessage}
          layout="wide"
          className="h-full"
        />
      </li>
    </ul>
  )
}

// The studio photos share the section's slate: their lower edge fades into
// it, and the names stand there. Two wide pieces keep every row full.
function GiftWall({ works, onOpen }: WallProps) {
  return (
    <ul className="grid grid-cols-pairs gap-3 sm:gap-4 side:grid-cols-4 lg:grid-cols-4">
      {works.map((work) => (
        <WorkTile
          key={work.id}
          work={work}
          onOpen={onOpen}
          tone="dark"
          sizes={
            work.wide
              ? '(min-width: 1280px) 600px, (min-width: 1024px) 47vw, 94vw'
              : '(min-width: 1280px) 292px, (min-width: 1024px) 23vw, 47vw'
          }
          frame={`work-fade lg:aspect-auto lg:h-72 xl:h-80 ${
            work.wide ? 'aspect-[16/10] side:aspect-[2.08]' : 'aspect-square'
          }`}
          className={`overflow-clip rounded-xl bg-[#131a29] ${
            work.wide ? 'col-span-full side:col-span-2 lg:col-span-2' : ''
          }`}
          photoClassName="work-photo"
          captionClassName="-mt-3 px-3 pb-1.5 sm:px-4 sm:pb-2.5"
        />
      ))}
      <li className="col-span-full side:col-span-2 lg:col-span-2">
        <IdeaCard
          title="Aveți o idee de cadou personalizat?"
          text="Trimiteți-ne o poză sau o schiță și vă spunem prețul."
          whatsappMessage={getProduct('/cadouri-personalizate').whatsappMessage}
          dark
          className="h-full"
        />
      </li>
    </ul>
  )
}

// Two photos of the same event at one height, uncropped, from lg; on phones
// the second shares its row with the question.
function LettersWall({ works, onOpen }: WallProps) {
  return (
    <ul className="grid grid-cols-pairs gap-x-3 gap-y-6 side:flex side:gap-4 lg:flex lg:gap-6">
      {works.map((work, index) => {
        const { width, height } = imageMeta(work.image)
        const ratio = width / height
        return (
          <WorkTile
            key={work.id}
            work={work}
            onOpen={onOpen}
            sizes={`(min-width: 1280px) ${Math.round(530 * ratio)}px, (min-width: 1024px) ${Math.round(41 * ratio)}vw, ${index ? '50vw' : '100vw'}`}
            frame={`rounded-xl bg-paper ${index ? 'aspect-[3/4]' : 'aspect-[3/2]'}`}
            className={`side:[flex:var(--ratio)_1_0%] lg:[flex:var(--ratio)_1_0%] ${index ? '' : 'max-lg:col-span-full'}`}
            style={{ '--ratio': ratio.toFixed(3) }}
            photoClassName="work-photo"
            captionClassName="pt-3"
          />
        )
      })}
      <li className="side:hidden lg:hidden">
        <IdeaCard
          title="Pregătiți o nuntă sau un eveniment?"
          text="Trimiteți-ne o poză sau o schiță și vă spunem prețul."
          whatsappMessage={getProduct('/litere-volumetrice').whatsappMessage}
          className="h-full"
        />
      </li>
    </ul>
  )
}

// The ornaments hang from one line per row: every ribbon runs to the top of
// its photo, and the photos fade into each other at the sides.
function OrnamentWall({ works, onOpen }: WallProps) {
  return (
    <ul className="-mx-4 grid grid-cols-threes gap-y-5 sm:mx-0 sm:grid-cols-4 sm:gap-y-8 lg:grid-cols-6">
      {works.map((work) => (
        <WorkTile
          key={work.id}
          work={work}
          onOpen={onOpen}
          tone="dark"
          compact
          sizes="(min-width: 1280px) 202px, (min-width: 1024px) 16vw, (min-width: 640px) 24vw, 33vw"
          frame="work-hang aspect-[4/5] sm:aspect-[3/4]"
          className="border-t border-[#d9b160]/60"
          photoClassName="work-swing"
          captionClassName="px-1.5 text-center sm:px-2"
        />
      ))}
    </ul>
  )
}

const techniques: Array<{
  title: string
  text: string
  image: ImageName
  alt: string
  position?: string
  links: React.ReactNode
}> = [
  {
    title: 'Decupate',
    text: 'Laserul taie modelul din placă, cu tot cu golurile dintre linii, ca la brelocul în formă de inimă geometrică.',
    image: '/img/products/ornament-craciun-inima-geometrica-roz',
    alt: 'Detaliu: inimă geometrică din plexiglas roz, cu golurile dintre linii decupate laser',
    position: '50% 60%',
    links: (
      <Link to="/taiere-laser-plexiglas" className={textLink}>
        Tăiere laser plexiglas
      </Link>
    ),
  },
  {
    title: 'Gravate',
    text: 'Laserul marchează doar suprafața. Numele „Nicolas” și desenele din jurul lui sunt gravate în lemn, nu decupate.',
    image: '/img/products/gravura-lemn-detaliu-nume',
    alt: 'Detaliu de gravură laser pe lemn baițuit, cu numele „Nicolas” și fulgi de nea',
    links: (
      <Link to="/gravura-laser-craiova" className={textLink}>
        Gravură laser în Craiova
      </Link>
    ),
  },
  {
    title: 'Pe straturi',
    text: 'Pictograma și textul sunt decupate în placa neagră; auriul este al doilea strat, din spate.',
    image: '/img/products/placuta-adresa-plexiglas-detaliu-straturi',
    alt: 'Detaliu de plăcuță de adresă: pictograma casei, decupată în plexiglas negru, cu auriul din spate',
    position: '30% 50%',
    links: (
      <Link to="/placute-adresa" className={textLink}>
        Plăcuțe de adresă pe 2 straturi
      </Link>
    ),
  },
]

function Techniques() {
  return (
    <Section tone="muted" className="overflow-clip">
      <SectionHeader
        title="Decupate, gravate sau pe straturi"
        intro="Cele trei feluri în care sunt lucrate piesele din portofoliu, văzute de aproape."
      />
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-3 sm:gap-5 lg:gap-8">
        {techniques.map((technique) => (
          <li
            key={technique.title}
            className="grid grid-cols-[min(8.5rem,36vw)_minmax(0,1fr)] gap-x-4 sm:block"
          >
            <div className="relative aspect-square overflow-clip rounded-xl bg-slate-900 sm:aspect-[4/3]">
              <ResponsiveImage
                name={technique.image}
                alt={technique.alt}
                sizes="(min-width: 1280px) 400px, (min-width: 640px) 32vw, 204px"
                style={technique.position ? { objectPosition: technique.position } : undefined}
                className="work-photo absolute inset-0 h-full w-full object-cover"
              />
            </div>
            <div className="self-center sm:pt-4">
              <h3 className="font-display text-xl font-bold text-zinc-900 sm:text-2xl">
                {technique.title}
              </h3>
              <p className="mt-1 text-[15px] leading-relaxed text-zinc-700 sm:text-base">
                {technique.text}
              </p>
              <p className="mt-1 inline-flex min-h-11 items-center text-[15px] sm:text-base">
                {technique.links}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}
