import { Link, createFileRoute } from '@tanstack/react-router'
import type * as React from 'react'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { OrderTicket } from '~/components/OrderTicket'
import { PriceHero } from '~/components/PriceHero'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { ShelfItem } from '~/components/ShopShelf'
import { WoodCutting } from '~/components/WoodCutting'
import { Section, SectionHeader, textLink } from '~/components/ui'
import {
  ACRYLIC_PRICE_PER_CM2,
  DPI,
  PLAQUE_MIN_PRICE,
  PRECISION,
  SHOW_CHRISTMAS_PROMO,
  URGENT,
  formatAmount,
  formatLei,
  plaquePricing,
  whatsappHref,
} from '~/data/business'
import { type ProductPath, SERVICES_WHATSAPP_MESSAGE, getProduct } from '~/data/products'
import { linkedShopProduct } from '~/data/shop'
import { plaqueAnchor, plaqueSizes } from '~/utils/plaque-order'
import {
  MAX_ACRYLIC_MM,
  MAX_PLYWOOD_MM,
  MAX_WOOD_MM,
  cutAnchor,
  cutExamples,
} from '~/utils/service-requests'
import {
  BUSINESS_ID,
  SERVICE_AREA,
  SITE_URL,
  absoluteUrl,
  breadcrumbs,
  jsonLd,
  seo,
} from '~/utils/seo'

export const Route = createFileRoute('/servicii')({
  component: ServiciiPage,
  head: () => ({
    ...seo({
      title: 'Prețuri tăiere și gravură laser Craiova – servicii | LaserCraft',
      description:
        'Tăiere laser plexiglas de la 0,09 lei/cm², plăcuțe de adresă de la 55 lei, tăiere laser lemn și MDF, gravură laser pe lemn, sticlă și piele. Atelier în Craiova.',
      path: '/servicii',
      image: '/img/og/og-servicii-2.jpg',
    }),
    scripts: [
      breadcrumbs([{ name: 'Servicii', path: '/servicii' }]),
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'OfferCatalog',
        '@id': `${SITE_URL}/servicii#catalog`,
        name: 'Servicii de tăiere și gravură laser – LaserCraft Craiova',
        url: `${SITE_URL}/servicii`,
        provider: { '@id': BUSINESS_ID },
        itemListElement: [
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Tăiere și gravură laser plexiglas',
              url: `${SITE_URL}/taiere-laser-plexiglas`,
              provider: { '@id': BUSINESS_ID },
              areaServed: SERVICE_AREA,
            },
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price: ACRYLIC_PRICE_PER_CM2,
              priceCurrency: 'RON',
              unitCode: 'CMK',
              unitText: 'cm²',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Plăcuțe de adresă din plexiglas',
              url: `${SITE_URL}/placute-adresa`,
              provider: { '@id': BUSINESS_ID },
              areaServed: SERVICE_AREA,
            },
            priceSpecification: {
              '@type': 'PriceSpecification',
              minPrice: Math.min(...plaquePricing.map((item) => item.price)),
              maxPrice: Math.max(...plaquePricing.map((item) => item.price)),
              priceCurrency: 'RON',
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              '@id': `${SITE_URL}/servicii#taiere-laser-lemn`,
              name: 'Tăiere laser lemn, placaj și MDF',
              serviceType: 'Tăiere laser lemn, placaj și MDF',
              description: `Tăiere laser lemn masiv până la ${MAX_WOOD_MM} mm, placaj și MDF până la ${MAX_PLYWOOD_MM} mm, piele, textile, fetru, carton și hârtie, în Craiova. Preț prin ofertă gratuită.`,
              url: `${SITE_URL}/servicii#taiere-laser-lemn`,
              image: absoluteUrl('/img/products/glob-craciun-lemn-craiova-brad-1200.webp'),
              provider: { '@id': BUSINESS_ID },
              areaServed: SERVICE_AREA,
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Globuri de Crăciun personalizate din plexiglas și lemn',
              url: `${SITE_URL}/globuri-craciun-personalizate`,
              provider: { '@id': BUSINESS_ID },
              areaServed: SERVICE_AREA,
            },
            ...fromPriceSpecification('/globuri-craciun-personalizate'),
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Cadouri personalizate din plexiglas și lemn',
              url: `${SITE_URL}/cadouri-personalizate`,
              provider: { '@id': BUSINESS_ID },
              areaServed: SERVICE_AREA,
            },
            ...fromPriceSpecification('/cadouri-personalizate'),
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Gravură laser',
              url: `${SITE_URL}/gravura-laser-craiova`,
              provider: { '@id': BUSINESS_ID },
              areaServed: SERVICE_AREA,
            },
          },
          {
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: 'Litere volumetrice din plexiglas, lemn sau MDF',
              url: `${SITE_URL}/litere-volumetrice`,
              provider: { '@id': BUSINESS_ID },
              areaServed: SERVICE_AREA,
            },
          },
        ],
      }),
    ],
  }),
})

// Starting price per piece for the ornaments and gifts: their cheapest piece
// in the shop (products.ts fromPrice).
function fromPriceSpecification(to: ProductPath) {
  const { fromPrice } = getProduct(to)
  return fromPrice
    ? {
        priceSpecification: {
          '@type': 'PriceSpecification',
          minPrice: fromPrice,
          priceCurrency: 'RON',
        },
      }
    : {}
}

const PLAQUE_MESSAGE = getProduct('/placute-adresa').whatsappMessage
const plaqueMax = Math.max(...plaquePricing.map((item) => item.price))
const RATE = `${formatLei(ACRYLIC_PRICE_PER_CM2)}/cm²`

const gifts = [
  'breloc-cu-nume',
  'breloc-os-caine',
  'decor-mama-si-copil',
  'icoana-decorativa',
]
const globes = ['glob-craciun-lemn-cu-nume', 'glob-craciun-fericit-lemn-pictat']
// Christmas first while the promo is on, as in the shop
const shelf = (SHOW_CHRISTMAS_PROMO ? [...globes, ...gifts] : [...gifts, ...globes]).map(
  (slug) => linkedShopProduct(slug)!,
)

// The services with a page of their own. The ids keep the old anchors working.
const services: Array<{
  id?: string
  to: ProductPath
  title: string
  text: string
  facts: string
  cue: string
  image: ImageName
  alt: string
  position?: string
}> = [
  {
    id: 'taiere-laser-plexiglas',
    to: '/taiere-laser-plexiglas',
    title: 'Tăiere laser plexiglas (acril)',
    text: 'Debitare la dimensiune și tăiere în orice formă, pentru semnalistică, plăcuțe, litere și decorațiuni.',
    facts: `Grosimi de până la ${MAX_ACRYLIC_MM}\u00a0mm, precizie\u00a0${PRECISION}`,
    cue: 'Detalii și prețuri',
    image: '/img/products/numar-casa-plexiglas-negru-model-floral',
    alt: 'Număr de casă 32 din plexiglas negru, cu cifre decupate și model floral tăiat laser',
    position: '50% 50%',
  },
  {
    id: 'gravura-laser',
    to: '/gravura-laser-craiova',
    title: 'Gravură laser',
    text: 'Personalizare pentru cadouri, trofee și logo-uri de firmă, pe lemn, sticlă, piele sau acril.',
    facts: `Până la ${DPI}`,
    cue: 'Detalii și exemple',
    image: '/img/products/gravura-lemn-detaliu-nume',
    alt: 'Detaliu de gravură laser pe lemn baițuit: numele „Nicolas”, fulgi de nea, un om de zăpadă și o căsuță',
    position: '50% 0%',
  },
  {
    to: '/litere-volumetrice',
    title: 'Litere volumetrice',
    text: 'Nume și inscripții 3D din plexiglas, lemn sau MDF, pentru evenimente și firme.',
    facts: 'Preț prin ofertă gratuită',
    cue: 'Detalii și modele',
    image: '/img/products/litere-volumetrice-decor-eveniment-2',
    alt: 'Litere volumetrice din plexiglas alb „Nuntă de probă” pe panou crem, cu aranjament floral',
    position: '26% 50%',
  },
]

// `mm`: the published maximum, only where there is one. Two lists, not a
// matrix: an empty cell would say "no" where the workshop has said nothing.
const materials: Array<{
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

function ServiciiPage() {
  return (
    <>
      <PriceHero />

      <Section className="max-sm:pt-10">
        <SectionHeader
          className="max-sm:mb-6"
          title="Prețuri pe mărimi și exemple de calcul"
          intro={
            // One passage that answers "cât costă" by itself, from the price data
            <p>
              La atelierul LaserCraft din Craiova, o plăcuță de adresă din plexiglas costă între{' '}
              {formatAmount(PLAQUE_MIN_PRICE)} și {formatLei(plaqueMax)}, în funcție de mărime, iar
              piesele din plexiglas la comandă, tăiate sau gravate, {RATE}. Pentru lemn, MDF, litere
              volumetrice și gravură pe alte materiale, prețul îl stabilim prin ofertă gratuită.
            </p>
          }
        />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[repeat(2,minmax(0,1fr))] lg:gap-14">
          <PriceTable
            title="Plăcuțe de adresă"
            intro="Plexiglas pe 2 straturi: textul decupat în placa din față, altă culoare în spate."
            photo={{
              image: '/img/products/placuta-adresa-plexiglas-negru-auriu-1',
              alt: 'Plăcuță de adresă din plexiglas negru cu litere și cifre aurii, prinsă cu distanțiere din inox',
            }}
            caption="Prețuri plăcuțe de adresă din plexiglas, pe mărimi"
            column="Mărime"
            rows={plaqueSizes.map((size) => ({
              label: size.size,
              price: formatLei(size.price),
              cm: size.cm,
              link: { to: '/placute-adresa', hash: plaqueAnchor(size) },
            }))}
          >
            <p>
              Prețul include ambele straturi, tăierea, textul și distanțierele. Logo sau design
              propriu: preț prin ofertă.
            </p>
            <p className="mt-1 flex flex-wrap gap-x-6">
              <Link to="/placute-adresa" className={standaloneLink}>
                Modele de plăcuțe de adresă din plexiglas
              </Link>
              <a
                href={whatsappHref(`${PLAQUE_MESSAGE} Mărimea dorită: `)}
                target="_blank"
                rel="noopener"
                data-placement="price-table"
                className={`${standaloneLink} items-center gap-1.5`}
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                Comandați pe WhatsApp
              </a>
            </p>
          </PriceTable>

          <PriceTable
            title="Tăiere și gravură pe plexiglas"
            intro={`Piese la comandă, în orice formă: ${RATE}, calculat pe dreptunghiul în care încape piesa.`}
            photo={{
              image: '/img/products/ornament-craciun-inima-geometrica-roz',
              alt: 'Inimă geometrică din plexiglas roz, cu zeci de triunghiuri decupate laser',
              position: '50% 52%',
            }}
            caption="Exemple de preț pentru piese din plexiglas la comandă"
            column="Dimensiuni"
            rows={cutExamples.map((item) => ({
              label: `${item.width}\u00a0×\u00a0${item.height}\u00a0cm`,
              note: item.label,
              price: `≈\u00a0${formatLei(item.price)}`,
              cm: [item.width, item.height],
              link: { to: '/taiere-laser-plexiglas', hash: cutAnchor(item) },
            }))}
          >
            <p>
              Plexiglas transparent, colorat sau oglindă, cu reduceri pentru cantități mari. Prețul
              final vi-l confirmăm în oferta gratuită.
            </p>
            <p className="mt-1">
              <Link to="/taiere-laser-plexiglas" className={standaloneLink}>
                Prețuri și detalii pentru tăierea plexiglasului
              </Link>
            </p>
          </PriceTable>
        </div>
      </Section>

      <Section tone="muted">
        <SectionHeader
          title="Produse personalizate din plexiglas și lemn"
          intro={<p>Preț fix pe bucată. La produsele cu nume, numele este inclus în preț.</p>}
          className="mb-0! sm:mb-0!"
        />
        {/* Phones: one row to swipe, cut off at the edge so that it shows */}
        <ul className="-mx-4 mt-6 flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-9 sm:grid sm:grid-cols-3 sm:gap-x-5 sm:gap-y-7 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-6">
          {shelf.map((product) => (
            <li key={product.slug} className="w-[40vw] max-w-44 shrink-0 snap-start sm:w-auto sm:max-w-none">
              <ShelfItem
                product={product}
                sizes="(min-width: 1280px) 186px, (min-width: 1024px) 15vw, (min-width: 640px) 31vw, 40vw"
              />
            </li>
          ))}
        </ul>
        <p className="mt-4 sm:mt-6">
          <Link to="/magazin" className={standaloneLink}>
            Globuri și cadouri la preț fix, în magazinul online
          </Link>
        </p>
      </Section>

      <WoodCutting />

      <Section>
        <ul className="grid gap-x-8 gap-y-8 lg:grid-cols-3">
          {services.map((service) => (
            <li key={service.to} id={service.id} className="scroll-mt-12 max-lg:[&:not(:last-child)]:border-b max-lg:[&:not(:last-child)]:border-paper-line max-lg:[&:not(:last-child)]:pb-8">
              <article className="group relative grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-4 sm:gap-x-7 lg:flex lg:h-full lg:flex-col">
                <div className="relative aspect-[4/5] self-start overflow-hidden rounded-xl bg-slate-900 sm:aspect-[4/3] lg:self-auto">
                  <ResponsiveImage
                    name={service.image}
                    alt={service.alt}
                    sizes="(min-width: 1280px) 384px, (min-width: 1024px) 31vw, (min-width: 640px) 40vw, 60vw"
                    style={{ objectPosition: service.position }}
                    className="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-amber-400 to-orange-500 transition-transform duration-500 ease-out group-focus-within:scale-x-100 group-hover:scale-x-100"
                  />
                </div>
                <div className="flex min-w-0 flex-col lg:mt-5 lg:flex-1">
                  <h2 className="text-xl leading-tight font-bold [overflow-wrap:anywhere] text-zinc-900 sm:text-2xl">
                    <Link
                      to={service.to}
                      className="after:absolute after:inset-0 after:rounded-xl group-hover:text-amber-800"
                    >
                      {service.title}
                    </Link>
                  </h2>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-zinc-600 sm:mt-2 sm:text-base">
                    {service.text}
                  </p>
                  <p className="mt-1.5 text-[15px] font-semibold text-zinc-900 sm:mt-2">
                    {service.facts}
                  </p>
                  <p
                    aria-hidden="true"
                    className="mt-auto flex items-center gap-1.5 pt-2.5 text-sm font-semibold text-amber-800"
                  >
                    {service.cue}
                    <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
                  </p>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="muted">
        <SectionHeader title="Materiale prelucrate" className="mb-6! sm:mb-9!" />
        <div className="grid grid-cols-[minmax(0,1fr)] gap-10 md:grid-cols-[repeat(2,minmax(0,1fr))] md:gap-x-10 lg:gap-x-16">
          {materials.map((group) => (
            <div key={group.title}>
              <h3 className="font-semibold text-zinc-900 sm:text-lg">{group.title}</h3>
              <ul className="mt-3 divide-y divide-paper-line border-y border-paper-line">
                {group.items.map((item) => (
                  <li key={item.name} className="flex items-center gap-3.5 py-1.5 sm:gap-4 sm:py-2.5">
                    <span aria-hidden="true" className={`swatch swatch-${item.swatch}`} />
                    <span className="min-w-0 flex-1 leading-snug text-zinc-900 sm:text-lg">
                      {item.name}
                    </span>{' '}
                    {item.mm && (
                      <span className="max-w-[46%] text-right text-sm text-zinc-600">
                        grosime max.{' '}
                        <span className="font-display text-xl leading-none font-bold whitespace-nowrap text-zinc-900 sm:text-2xl">
                          {item.mm}&nbsp;mm
                        </span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Section>

      <OrderTicket
        title="Cereți o ofertă pentru proiectul dumneavoastră"
        intro={<>Vă trimitem prețul și termenul de execuție. La nevoie, avem {URGENT}.</>}
        whatsappMessage={SERVICES_WHATSAPP_MESSAGE}
        brief
      />
    </>
  )
}

// Links on their own line get a 44px tap target
const standaloneLink = `${textLink} inline-flex min-h-11 items-center`

type PriceTableRow = {
  label: string
  note?: string
  price: string
  // Drawn as a small rectangle, the rows of a table at one scale
  cm: readonly number[]
  link: { to: ProductPath; hash: string }
}

// Every row starts the order it prices: the link carries the size, and the
// form on the other page opens with it (useAnchorChoice). Without JavaScript it
// still opens the right page.
function PriceTable({
  title,
  intro,
  photo,
  caption,
  column,
  rows,
  children,
}: {
  title: string
  intro: string
  photo: { image: ImageName; alt: string; position?: string }
  caption: string
  column: string
  rows: PriceTableRow[]
  children: React.ReactNode
}) {
  const largest = Math.max(...rows.flatMap((row) => row.cm))
  return (
    <div>
      <div className="mb-4 flex items-center gap-4 sm:gap-5">
        <ResponsiveImage
          name={photo.image}
          alt={photo.alt}
          sizes="(min-width: 640px) 128px, 96px"
          style={{ objectPosition: photo.position }}
          className="h-24 w-24 shrink-0 rounded-xl object-cover ring-1 ring-paper-line sm:h-32 sm:w-32"
        />
        <div className="min-w-0">
          <h3 className="text-lg leading-snug font-semibold text-zinc-900 sm:text-xl">{title}</h3>
          <p className="mt-1 leading-snug text-zinc-600 sm:leading-relaxed">{intro}</p>
        </div>
      </div>
      {/* Scrolls instead of cutting the prices when the text is enlarged */}
      <div className="overflow-x-auto rounded-2xl border border-paper-line">
        <table className="w-full text-left">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-paper text-sm text-zinc-600">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-semibold sm:px-5">
                {column}
              </th>
              <th scope="col" className="px-4 py-2.5 text-right font-semibold sm:px-5">
                Preț
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-paper-line">
            {rows.map((row) => (
              <tr key={row.label} className="transition-colors has-[a:hover]:bg-amber-50">
                <th scope="row" className="p-0 font-normal">
                  <Link
                    {...row.link}
                    className="group flex min-h-14 items-center gap-3.5 py-2 pl-[16px] focus-visible:outline-offset-[-3px]! sm:pl-[20px]"
                  >
                    <span aria-hidden="true" className="flex h-8 w-9 shrink-0 items-center max-[21.25rem]:hidden">
                      <span
                        className="block rounded-[2px] border border-orange-600 bg-amber-400/25"
                        style={{
                          width: `${(row.cm[0] / largest) * 100}%`,
                          height: `${((row.cm[1] / largest) * 9 * 100) / 8}%`,
                        }}
                      />
                    </span>
                    <span className="min-w-0">
                      <span className={`block whitespace-nowrap ${textLink}`}>{row.label}</span>{' '}
                      {row.note && (
                        <span className="mt-0.5 block text-sm leading-snug text-zinc-600">
                          {row.note}
                        </span>
                      )}
                    </span>
                  </Link>
                </th>
                <td className="p-0 text-right">
                  {/* A tap on the price does the same; the keyboard stops once a row */}
                  <Link
                    {...row.link}
                    tabIndex={-1}
                    className="flex min-h-14 items-center justify-end px-[16px] font-display text-[min(1.25rem,7vw)] font-bold whitespace-nowrap text-zinc-900 sm:px-[20px] sm:text-2xl"
                  >
                    {row.price}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 text-[15px] leading-relaxed text-zinc-600">{children}</div>
    </div>
  )
}
