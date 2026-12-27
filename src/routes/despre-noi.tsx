import { Link, createFileRoute } from '@tanstack/react-router'
import type * as React from 'react'
import { ContactActions } from '~/components/Contact'
import { CutSheet } from '~/components/CutSheet'
import { Icon } from '~/components/Icon'
import { OrderTicket } from '~/components/OrderTicket'
import { Highlight } from '~/components/PageHero'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { SeriesSheet } from '~/components/SeriesSheet'
import { Testimonials } from '~/components/Testimonials'
import { Container, Section, SectionHeader, textLink, textLinkDark } from '~/components/ui'
import {
  COMPANY,
  DELIVERY,
  DPI,
  EMAIL,
  HOURS_SHORT,
  PHONE_DISPLAY,
  PHONE_HREF,
  PRECISION,
  RESPONSE_TIME,
  URGENT,
  emailHref,
  formatLei,
} from '~/data/business'
import { materialNames } from '~/data/materials'
import { linkedShopProduct } from '~/data/shop'
import { BUSINESS_ID, SITE_URL, absoluteUrl, breadcrumbs, jsonLd, seo } from '~/utils/seo'
import { MAX_ACRYLIC_MM, MAX_PLYWOOD_MM, MAX_WOOD_MM } from '~/utils/service-requests'

const PATH = '/despre-noi'
const TITLE = 'Despre LaserCraft – atelier de tăiere și gravură laser Craiova'

export const Route = createFileRoute('/despre-noi')({
  component: DespreNoiPage,
  head: () => ({
    ...seo({
      title: TITLE,
      description:
        'LaserCraft, atelier de tăiere și gravură laser din Craiova: peste 10 ani de experiență și peste 2000 de proiecte realizate.',
      path: PATH,
      image: '/img/og/og-despre-noi-2.jpg',
    }),
    scripts: [
      breadcrumbs([{ name: 'Despre noi', path: PATH }]),
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'AboutPage',
        '@id': `${absoluteUrl(PATH)}#webpage`,
        url: absoluteUrl(PATH),
        name: TITLE,
        inLanguage: 'ro',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        mainEntity: { '@id': BUSINESS_ID },
      }),
    ],
  }),
})

const figures = [
  { value: '10+', label: 'ani\u00a0de experiență' },
  { value: '2000+', label: 'proiecte realizate' },
  { value: '500+', label: 'clienți fideli' },
  { value: '99%', label: 'clienți mulțumiți' },
]

const steps = [
  {
    title: 'Ne scrieți ce doriți',
    description: 'Produsul, dimensiunile, cantitatea și data dorită. O poză cu un model ne ajută.',
  },
  {
    title: 'Primiți oferta gratuită',
    description: `${RESPONSE_TIME} Oferta cuprinde prețul și termenul de execuție.`,
  },
  {
    title: 'Realizăm comanda',
    description: 'După confirmarea ofertei trecem la execuție, în atelierul din Craiova.',
  },
  {
    title: 'O ridicați sau o primiți prin curier',
    description: 'Din Craiova sau prin curier, oriunde în România.',
  },
]

function DespreNoiPage() {
  return (
    <>
      <AboutHero />
      <Story />
      <HowWeWork />
      <WorkshopSheet />
      <Testimonials tone="white" />
      <OrderTicket brief checklistTitle="Cum decurge o comandă" steps={steps} />
    </>
  )
}

function AboutHero() {
  return (
    <section className="relative overflow-clip bg-slate-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative pt-3.5 pb-9 sm:py-10 lg:py-14">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:grid-rows-[1fr_auto_auto_1fr] lg:gap-x-14 xl:gap-x-16">
          <div className="min-w-0 lg:row-start-2">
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
                    Despre noi
                  </span>
                </li>
              </ol>
            </nav>
            <h1 className="mt-2.5 text-[1.625rem] leading-[1.12] font-extrabold text-white text-balance sm:mt-3 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] xl:text-5xl xl:leading-[1.06]">
              Despre <Highlight>LaserCraft</Highlight>, atelier de tăiere și gravură laser din
              Craiova
            </h1>
          </div>

          <CutSheet
            figures={figures}
            className="mt-4 max-sm:-mx-4 sm:mt-7 sm:rounded-md lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0 lg:self-center"
          />

          <div className="mt-5 min-w-0 lg:row-start-3">
            <p className="leading-relaxed text-zinc-300 sm:text-lg">
              Suntem o echipă din Craiova cu peste 10 ani de experiență în tăierea și gravura
              laser.
            </p>
            <div data-placement="hero" data-hero-actions className="mt-4 sm:mt-6">
              <ContactActions />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">
              Contururile din foaie sunt ale unor lucrări reale, din{' '}
              <Link to="/portofoliu" className={textLinkDark}>
                portofoliul nostru
              </Link>
              .
            </p>
          </div>
        </div>
      </Container>
    </section>
  )
}

const storyPhotos: Array<{
  image: ImageName
  alt: string
  caption: string
  className: string
  sizes: string
  position?: string
}> = [
  {
    image: '/img/products/litere-volumetrice-decor-eveniment-2',
    alt: 'Litere volumetrice din plexiglas alb „Nuntă de probă” și „Roselle” pe panouri arcuite, lângă un aranjament floral',
    caption: 'Decor de eveniment pentru locația Roselle',
    className: 'col-span-2 aspect-[3/2]',
    sizes: '(min-width: 1280px) 600px, (min-width: 1024px) 48vw, 100vw',
  },
  {
    image: '/img/products/placuta-adresa-plexiglas-negru-auriu-frontal',
    alt: 'Plăcuță de adresă din plexiglas negru și auriu pe două straturi, cu numărul 35 și textul „Str. Zorilor”',
    caption: 'Plăcuță pe 2\u00a0straturi',
    className: 'aspect-square',
    sizes: '(min-width: 1280px) 290px, (min-width: 1024px) 23vw, 50vw',
  },
  {
    image: '/img/products/glob-craciun-cu-nume-personalizat',
    alt: 'Glob de Crăciun personalizat din plexiglas roșu cu numele „Cristina”, Moș Crăciun în sanie cu reni și fulgi de nea, tăiat laser',
    caption: 'Glob „Cristina”',
    className: 'aspect-square',
    sizes: '(min-width: 1280px) 290px, (min-width: 1024px) 23vw, 50vw',
    position: '50% 42%',
  },
]

function Story() {
  return (
    <Section>
      <div className="grid items-center gap-x-16 gap-y-10 lg:grid-cols-2">
        <div className="min-w-0">
          <SectionHeader title="Povestea noastră" className="mb-0! sm:mb-0!" />
          <p className="mt-4 font-display text-[1.375rem] leading-[1.2] font-bold text-amber-800 text-balance sm:text-2xl lg:text-3xl">
            Am început cu un singur echipament laser.
          </p>
          <div
            aria-hidden="true"
            className="statement-beam mt-4 h-0.5 rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-transparent sm:mt-5"
          />
          <div className="mt-4 space-y-4 leading-8 text-zinc-700 sm:mt-5 sm:text-lg">
            <p>
              LaserCraft face tăiere și gravură laser la comandă pentru clienții din Craiova și din
              toată România. Astăzi realizăm în atelierul din Craiova{' '}
              <Link to="/placute-adresa" className={textLink}>
                plăcuțe de adresă din plexiglas
              </Link>
              ,{' '}
              <Link to="/litere-volumetrice" className={textLink}>
                litere volumetrice pentru nunți și evenimente
              </Link>{' '}
              (ca decorul pentru locația Roselle),{' '}
              <Link to="/cadouri-personalizate" className={textLink}>
                cadouri personalizate
              </Link>{' '}
              și{' '}
              <Link to="/globuri-craciun-personalizate" className={textLink}>
                globuri de Crăciun cu nume
              </Link>
              .
            </p>
            <p>
              Pentru persoane fizice și pentru firme facem{' '}
              <Link to="/gravura-laser-craiova" className={textLink}>
                gravură laser pe lemn, sticlă, piele și plexiglas
              </Link>
              , precum și, la comandă,{' '}
              <Link to="/taiere-laser-plexiglas" className={textLink}>
                tăiere laser pentru plexiglas
              </Link>{' '}
              și{' '}
              <Link to="/servicii" hash="taiere-laser-lemn" className={textLink}>
                tăiere laser pentru lemn, placaj și MDF
              </Link>
              . O parte din lucrări sunt în{' '}
              <Link to="/portofoliu" className={textLink}>
                portofoliul nostru
              </Link>
              .
            </p>
          </div>
        </div>
        <ul className="grid min-w-0 grid-cols-2 gap-2 max-sm:-mx-4 sm:gap-3">
          {storyPhotos.map((photo) => (
            <li key={photo.image} className={`relative overflow-hidden bg-slate-800 sm:rounded-xl ${photo.className}`}>
              <figure>
                <ResponsiveImage
                  name={photo.image}
                  alt={photo.alt}
                  sizes={photo.sizes}
                  style={photo.position ? { objectPosition: photo.position } : undefined}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-3 pt-6 pb-2.5 text-sm leading-snug font-semibold text-white sm:px-4 sm:pb-3 sm:text-base">
                  {photo.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}

const heart = linkedShopProduct('breloc-inima-geometrica')!

function HowWeWork() {
  return (
    // clip, not hidden: the sheet follows the page's scroll
    <section className="relative overflow-clip bg-slate-900 py-12 text-white sm:py-16 lg:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative">
        <div className="grid items-center gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="min-w-0">
            <SectionHeader dark title="Cum lucrăm" className="mb-0! sm:mb-0!" />
            <h3 className="mt-3 text-xl leading-snug font-semibold text-amber-300 sm:text-2xl">
              De la o singură piesă la serii mari
            </h3>
            <p className="mt-3 leading-relaxed text-zinc-300 sm:text-lg">
              Realizăm și o singură piesă, fie că este un breloc cu nume, o plăcuță de adresă sau
              un prototip din plexiglas. Lucrăm și în serie, iar pentru cantități mari oferim
              reduceri. La nevoie, avem {URGENT}.
            </p>
            <ul className="mt-3 sm:mt-4">
              <li>
                <Link
                  to="/magazin/$slug"
                  params={{ slug: heart.slug }}
                  className={`${textLinkDark} inline-flex min-h-11 items-center gap-1.5`}
                >
                  {heart.name}, {formatLei(heart.price)}
                  <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
                </Link>
              </li>
              <li>
                <Link
                  to="/cadouri-personalizate"
                  hash="firme"
                  className={`${textLinkDark} inline-flex min-h-11 items-center gap-1.5`}
                >
                  Cadouri personalizate pentru firme
                  <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
                </Link>
              </li>
            </ul>
          </div>
          <figure className="min-w-0 max-sm:-mx-4">
            <SeriesSheet className="sm:rounded-xl" />
            <figcaption className="mt-2.5 text-sm text-zinc-400 max-sm:px-4">
              Aceeași piesă, o dată sau în serie.
            </figcaption>
          </figure>
        </div>
      </Container>
    </section>
  )
}

// Everything the site states about the workshop in one place, as label and
// value: laid out like the title block of a technical drawing.
const facts: Array<{ label: string; value: React.ReactNode; wide?: boolean; big?: boolean }> = [
  { label: 'Precizie la tăierea plexiglasului', value: PRECISION, big: true },
  { label: 'Rezoluție la gravură, până\u00a0la', value: DPI, big: true },
  { label: 'Execuție urgentă, de\u00a0la', value: '24\u00a0de\u00a0ore', big: true },
  { label: 'Plexiglas, grosime maximă', value: `${MAX_ACRYLIC_MM}\u00a0mm`, big: true },
  { label: 'Placaj și MDF, grosime maximă', value: `${MAX_PLYWOOD_MM}\u00a0mm`, big: true },
  { label: 'Lemn masiv, grosime maximă', value: `${MAX_WOOD_MM}\u00a0mm`, big: true },
  {
    label: 'Materiale pentru tăiere',
    value: materialNames[0],
    wide: true,
  },
  {
    label: 'Materiale pentru gravură',
    value: materialNames[1],
    wide: true,
  },
  { label: 'Program', value: `${HOURS_SHORT}, duminică închis`, wide: true },
  { label: 'Livrare', value: DELIVERY.replace(/\.$/, ''), wide: true },
  {
    label: 'Telefon și WhatsApp',
    value: (
      <a href={PHONE_HREF} className={`${textLink} inline-block py-1 whitespace-nowrap`}>
        {PHONE_DISPLAY}
      </a>
    ),
    wide: true,
  },
  {
    label: 'Email',
    value: (
      <a href={emailHref()} className={`${textLink} inline-block py-1 [overflow-wrap:anywhere]`}>
        {EMAIL}
      </a>
    ),
    wide: true,
  },
  ...(COMPANY
    ? [{ label: 'Firma', value: `${COMPANY.name}, CUI ${COMPANY.cui}, ${COMPANY.regCom}`, wide: true }]
    : []),
]

function WorkshopSheet() {
  return (
    <Section tone="muted">
      <SectionHeader
        title="Fișa atelierului"
        intro={
          <p>
            LaserCraft este un atelier de tăiere și gravură laser din Craiova, județul Dolj. Mai jos
            găsiți grosimile pe care le tăiem, materialele pe care gravăm și programul de lucru.
          </p>
        }
      />
      <div className="title-block relative bg-white">
        {/* Below md two columns, or one where the figures don't fit in two */}
        <dl className="grid max-md:grid-cols-[repeat(auto-fit,minmax(min(100%,max(8.25rem,34%)),1fr))] md:grid-cols-6">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className={`flex flex-col border-paper-line px-3 py-3.5 sm:px-5 sm:py-4 ${
                fact.wide ? 'col-span-full lg:col-span-3' : 'md:col-span-2'
              }`}
            >
              <dt className="text-sm leading-snug text-zinc-600">{fact.label}</dt>
              <dd
                className={
                  fact.big
                    ? 'mt-auto pt-1 font-display text-3xl leading-tight font-bold whitespace-nowrap text-zinc-900 max-[359px]:text-[1.6rem] sm:text-4xl'
                    : 'mt-0.5 leading-snug font-semibold text-zinc-900'
                }
              >
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-5">
        <Link to="/servicii" className={`${textLink} inline-flex min-h-11 items-center gap-1.5`}>
          Toate serviciile și prețurile
          <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
        </Link>
      </p>
    </Section>
  )
}
