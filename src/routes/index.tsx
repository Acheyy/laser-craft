import { Link, createFileRoute } from '@tanstack/react-router'
import { Faq } from '~/components/Faq'
import { Hero } from '~/components/Hero'
import { Icon } from '~/components/Icon'
import { MaterialSlabs } from '~/components/MaterialSlabs'
import { OrderTicket } from '~/components/OrderTicket'
import { ProductSheet } from '~/components/ProductSheet'
import { RecentWork } from '~/components/RecentWork'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { ShopShelf } from '~/components/ShopShelf'
import { Testimonials } from '~/components/Testimonials'
import {
  CheckList,
  Container,
  Section,
  SectionHeader,
  buttonClass,
  textLink,
  textLinkDark,
} from '~/components/ui'
import {
  ACRYLIC_PRICE_PER_CM2,
  DELIVERY,
  PHONE_DISPLAY,
  PLAQUE_MIN_PRICE,
  RESPONSE_TIME,
  SHOW_CHRISTMAS_PROMO,
  URGENT,
  activeChristmasDeadline,
  bucharestTodayIso,
  formatLei,
  plaquePricing,
  type ActiveChristmasDeadline,
} from '~/data/business'
import { getProduct, products } from '~/data/products'
import { SHOP_MIN_PRICE, minPriceIn } from '~/data/shop'
import { BUSINESS_ID, SITE_URL, absoluteUrl, jsonLd, seo } from '~/utils/seo'

const TITLE = 'Tăiere și gravură laser Craiova – plexiglas, lemn | LaserCraft'

// The page and the services it lists, tied to the business and website nodes
// of the site-wide graph (__root.tsx).
const pageGraph = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': `${SITE_URL}/#webpage`,
  url: `${SITE_URL}/`,
  name: TITLE,
  inLanguage: 'ro',
  isPartOf: { '@id': `${SITE_URL}/#website` },
  about: { '@id': BUSINESS_ID },
  primaryImageOfPage: {
    '@type': 'ImageObject',
    url: absoluteUrl('/img/products/numar-casa-plexiglas-negru-model-floral-1200.webp'),
  },
  mainEntity: {
    '@type': 'ItemList',
    name: 'Produse și servicii LaserCraft',
    itemListElement: [
      ...products.map((product) => ({ name: product.label, path: product.to })),
      { name: 'Tăiere laser lemn și MDF', path: '/servicii#taiere-laser-lemn' },
    ].map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      url: absoluteUrl(item.path),
    })),
  },
}

export const Route = createFileRoute('/')({
  component: HomePage,
  // Today's date in Romania for the Christmas deadline copy. It is computed
  // once on the server and hydrated, so both renders show the same text.
  loader: () => ({ today: bucharestTodayIso() }),
  head: () => ({
    ...seo({
      title: TITLE,
      description:
        `Atelier de tăiere și gravură laser în Craiova: plăcuțe de adresă din plexiglas de la ${formatLei(PLAQUE_MIN_PRICE)}, litere volumetrice, decor de evenimente, gravură pe lemn și sticlă.`,
      path: '/',
      image: '/img/og/og-home-2.jpg',
      imageAlt:
        'Lucrări LaserCraft din Craiova: plăcuță de adresă cu cifre aurii, glob din plexiglas, decor mamă și copil și litere volumetrice',
    }),
    scripts: [jsonLd(pageGraph)],
  }),
})

// Owner-supplied dates like '10 decembrie', and 'de la 8 lei', must not split
// across lines.
const keepTogether = (text: string) => text.replace(/ /g, '\u00a0')

const workshopFacts = [
  'De la o singură piesă la serii mari',
  `${URGENT[0].toUpperCase()}${URGENT.slice(1)}`,
  DELIVERY.replace(/\.$/, ''),
]

const plaquePrices = [...plaquePricing].sort((a, b) => a.price - b.price)
const cheapest = plaquePrices[0]
const dearest = plaquePrices[plaquePrices.length - 1]

// Short, self-contained answers from facts published on the inner pages, each
// linking to the page with the details. Deliberately no lead time, courier
// cost or payment method: the owner hasn't given them.
const questions = [
  {
    question: 'Cât costă o plăcuță de adresă personalizată?',
    answer: (
      <p>
        O plăcuță de adresă din plexiglas pe 2 straturi costă la LaserCraft Craiova între{' '}
        {cheapest.price} și {formatLei(dearest.price)}, în funcție de mărime:{' '}
        {plaquePrices.map(({ size, price }) => `${formatLei(price)} la ${size}`).join(', ')}.
        Pentru alte dimensiuni, un logo sau un design propriu, stabilim prețul printr-o ofertă
        gratuită. Vedeți{' '}
        <Link to="/placute-adresa" className={textLink}>
          modelele de plăcuțe de adresă
        </Link>
        .
      </p>
    ),
  },
  {
    question: 'Cât costă tăierea plexiglasului la comandă în Craiova?',
    answer: (
      <p>
        La atelierul LaserCraft din Craiova, tăierea laser a plexiglasului costă{' '}
        {formatLei(ACRYLIC_PRICE_PER_CM2)}/cm². Se înmulțesc lungimea și lățimea piesei: un panou
        de 20&nbsp;×&nbsp;20&nbsp;cm ajunge la aproximativ{' '}
        {formatLei(20 * 20 * ACRYLIC_PRICE_PER_CM2)}. Pentru cantități mari oferim reduceri, iar
        prețul final îl confirmăm în oferta gratuită. Detalii găsiți pe pagina{' '}
        <Link to="/taiere-laser-plexiglas" className={textLink}>
          tăiere laser plexiglas
        </Link>
        .
      </p>
    ),
  },
  {
    question: 'Realizați și o singură piesă sau doar serii?',
    answer: (
      <p>
        Realizăm și o singură piesă, fie că este un breloc cu nume, o plăcuță de adresă sau un
        prototip din plexiglas. Lucrăm și în serie, iar pentru cantități mari oferim reduceri.
        Produsele cu preț fix, de la {formatLei(SHOP_MIN_PRICE)}{' '}
        bucata, le puteți comanda din{' '}
        <Link to="/magazin" className={textLink}>
          magazinul online
        </Link>
        .
      </p>
    ),
  },
  {
    question: 'Livrați și în afara Craiovei?',
    answer: (
      <p>
        Da, LaserCraft trimite comenzile prin curier oriunde în România, nu doar în Craiova și în
        județul Dolj. Dacă vă este mai la îndemână, le puteți ridica personal din Craiova. Vedeți{' '}
        <Link to="/contact" className={textLink}>
          programul și datele de contact
        </Link>
        .
      </p>
    ),
  },
  {
    question: 'Cum comand și cât de repede primesc un răspuns?',
    answer: (
      <p>
        Trimiteți-ne pe WhatsApp, la {keepTogether(PHONE_DISPLAY)}, o poză sau o descriere a
        produsului dorit, împreună cu dimensiunile și cantitatea; ne puteți contacta și telefonic
        sau pe email. {RESPONSE_TIME} Oferta gratuită cuprinde prețul și termenul de execuție.
      </p>
    ),
  },
]

function HomePage() {
  const { today } = Route.useLoaderData()

  return (
    <>
      <Hero />
      {SHOW_CHRISTMAS_PROMO && (
        <ChristmasStrip deadline={activeChristmasDeadline(today)} />
      )}

      <Section className="max-sm:pt-9">
        <SectionHeader title="Ce realizăm în atelier" className="max-sm:mb-5" />
        <ProductSheet />
      </Section>

      <ShopShelf />

      <RecentWork />

      <Section tone="dark">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <div>
            <SectionHeader
              dark
              title={'Tăiere și gravură laser în\u00a0Craiova: materiale și grosimi'}
              className="mb-0! sm:mb-0!"
            />
            <p className="mt-5 leading-relaxed text-zinc-300 sm:text-lg">
              LaserCraft este un atelier de tăiere și gravură laser din Craiova, județul Dolj.
              Tăiem plexiglas, lemn masiv, placaj și MDF, iar gravură facem pe lemn, sticlă, piele
              și plexiglas. Grosimile maxime sunt desenate la aceeași scară.
            </p>
            <CheckList dark items={workshopFacts} className="mt-6" />
            <Link
              to="/servicii"
              className={`mt-5 inline-flex min-h-11 items-center gap-1.5 ${textLinkDark}`}
            >
              Toate serviciile și prețurile
              <Icon name="arrowRight" className="w-4 h-4" />
            </Link>
          </div>
          <MaterialSlabs />
        </div>
      </Section>

      <Testimonials tone="white" />

      <Faq items={questions} />

      <OrderTicket />
    </>
  )
}

const stripOrnaments: ImageName[] = [
  '/img/products/ornament-craciun-bastoane-rosii',
  '/img/products/glob-craciun-lemn-nume-nicolas',
  '/img/products/ornament-craciun-fulg-de-nea-alb',
]

// Seasonal banner under the hero. Switched off with SHOW_CHRISTMAS_PROMO.
// The thumbnails are decorative (alt=""): the text names the link. Phones
// show one of them and an arrow, larger screens three and a button.
function ChristmasStrip({ deadline }: { deadline: ActiveChristmasDeadline | null }) {
  return (
    <aside
      aria-label="Comenzi de Crăciun"
      className="border-b border-amber-200 bg-amber-50"
    >
      <Container>
        <Link
          to="/magazin"
          hash="craciun"
          className="group flex items-center gap-3 py-2.5 sm:gap-4 sm:py-3"
        >
          <div className="flex shrink-0 gap-1.5">
            {stripOrnaments.map((image, index) => (
              <div
                key={image}
                className={`h-12 w-12 overflow-hidden rounded-lg bg-slate-900 ring-1 ring-amber-200 sm:h-14 sm:w-14 ${
                  index > 0 ? 'hidden sm:block' : ''
                }`}
              >
                <ResponsiveImage
                  name={image}
                  alt=""
                  sizes="(min-width: 640px) 56px, 48px"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
          <p className="min-w-0 flex-1 text-sm leading-snug text-zinc-700 sm:text-base">
            <strong className="font-semibold text-zinc-900 group-hover:text-amber-800">
              {getProduct('/globuri-craciun-personalizate').label}
            </strong>{' '}
            –{' '}
            {/* Once the courier day has passed, only pickup is left. The
                no-break spaces keep 'de la 8 lei' and 'comandați online'
                whole on 360px phones (text-pretty would split the product
                name). */}
            {deadline
              ? `comandați până la ${keepTogether(deadline.next.label)}${
                  deadline.next.kind === 'pickup' ? ', cu ridicare din Craiova' : ''
                }`
              : `${keepTogether(`de la ${formatLei(minPriceIn('craciun'))}`)}, comandați\u00a0online`}
          </p>
          <Icon
            name="arrowRight"
            className="w-5 h-5 shrink-0 text-amber-700 transition-transform group-hover:translate-x-0.5 sm:hidden"
          />
          {/* Styled as a button, but the whole strip stays the one link.
              Dark, not the gradient: that stays for WhatsApp. */}
          <span className="hidden shrink-0 sm:block">
            <span className={buttonClass('dark', 'sm', 'group-hover:bg-slate-800')}>
              Comandați online
              <Icon name="arrowRight" className="w-4 h-4" />
            </span>
          </span>
        </Link>
      </Container>
    </aside>
  )
}
