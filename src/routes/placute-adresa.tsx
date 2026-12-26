import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Faq } from '~/components/Faq'
import { useAnchorChoice } from '~/components/FormFields'
import { Icon } from '~/components/Icon'
import { OrderTicket } from '~/components/OrderTicket'
import { Highlight } from '~/components/PageHero'
import { PlaqueGallery } from '~/components/PlaqueGallery'
import { PlaqueForm, PlaqueStage } from '~/components/PlaqueOrder'
import { PlaqueSizes } from '~/components/PlaqueSizes'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { ServiceHero } from '~/components/ServiceHero'
import { Testimonials } from '~/components/Testimonials'
import { Container, Section, SectionHeader, textLink, textLinkDark } from '~/components/ui'
import {
  PRECISION,
  URGENT,
  formatLei,
} from '~/data/business'
import images from '~/data/images.gen.json'
import { getProduct } from '~/data/products'
import {
  ORDER_STAGE_ID,
  plaqueAnchor,
  plaqueDraft,
  plaqueModelAnchor,
  plaqueModels,
  plaqueSizes,
} from '~/utils/plaque-order'
import {
  BUSINESS_ID,
  SITE_URL,
  absoluteUrl,
  breadcrumbs,
  jsonLd,
  seo,
} from '~/utils/seo'

const product = getProduct('/placute-adresa')

const cheapest = plaqueSizes[0]
const priciest = plaqueSizes[plaqueSizes.length - 1]
const standardSizes = plaqueSizes.map((item) => item.size)

const productImages: ImageName[] = [
  '/img/products/placuta-adresa-plexiglas-negru-auriu-1',
  '/img/products/placuta-adresa-plexiglas-negru-auriu-2',
  '/img/products/placuta-adresa-plexiglas-negru-auriu-3',
]

export const Route = createFileRoute('/placute-adresa')({
  component: PlacuteAdresaPage,
  head: () => ({
    ...seo({
      title: `Plăcuțe de adresă din plexiglas Craiova – de la ${formatLei(cheapest.price)}`,
      description: `Plăcuțe de adresă din plexiglas pe 2 straturi, de la ${formatLei(cheapest.price)} (${cheapest.size}), și numere de casă decupate laser, realizate în Craiova. Ofertă gratuită.`,
      path: '/placute-adresa',
      image: '/img/og/og-placute-adresa-2.jpg',
      imageAlt:
        'Plăcuță de adresă din plexiglas negru cu litere și cifre aurii, realizată de LaserCraft Craiova',
    }),
    scripts: [
      breadcrumbs([
        { name: 'Servicii', path: '/servicii' },
        { name: 'Plăcuțe de adresă', path: '/placute-adresa' },
      ]),
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: 'Plăcuță de adresă din plexiglas pe 2 straturi',
        url: `${SITE_URL}/placute-adresa`,
        image: productImages.map((name) =>
          absoluteUrl(`${name}-${images[name].width}.webp`),
        ),
        description:
          'Plăcuță de adresă personalizată din plexiglas, construită pe 2 straturi: textul este decupat laser în placa din față, iar prin decupaje se vede stratul din spate, de altă culoare. Realizată în atelierul LaserCraft din Craiova, cu distanțierele de montaj incluse.',
        brand: { '@type': 'Brand', name: 'LaserCraft' },
        offers: {
          '@type': 'AggregateOffer',
          lowPrice: cheapest.price,
          highPrice: priciest.price,
          priceCurrency: 'RON',
          offerCount: plaqueSizes.length,
          // Google's list of availability values has no MadeToOrder; in its
          // terms InStock means "accepting orders and can fulfil them".
          availability: 'https://schema.org/InStock',
          seller: { '@id': BUSINESS_ID },
          offers: plaqueSizes.map((item) => ({
            '@type': 'Offer',
            name: `Plăcuță de adresă din plexiglas ${item.size}`,
            price: item.price,
            priceCurrency: 'RON',
            availability: 'https://schema.org/InStock',
          })),
        },
      }),
    ],
  }),
})

// What to send for a quote: not sequential, so a checklist rather than steps.
const orderChecklist = [
  'Mărimea (standard sau la comandă) și numărul de bucăți',
  'Combinația de culori (vă ajutăm să alegeți, dacă e nevoie)',
  'Textul exact de pe plăcuță și, dacă există, logo-ul',
  'Fișierele de design, dacă există',
  `Termenul dorit (${URGENT}, la nevoie)`,
]

const layers = [
  {
    label: 'Placa din față',
    text: 'Tăiată laser la dimensiunea aleasă, cu numărul casei, numele străzii și eventualele simboluri decupate în ea (în portofoliu, negru lucios).',
  },
  {
    label: 'Stratul din spate',
    text: 'Plexiglas de altă culoare, care se vede prin decupaje și dă textului adâncime (în portofoliu, auriu).',
  },
]

// Price-free anchors: the per-cm² rate lives on /taiere-laser-plexiglas only.
const relatedServices = [
  {
    to: '/taiere-laser-plexiglas',
    anchor: 'Tăiere laser plexiglas la comandă',
    note: 'Piese și semnalistică din plexiglas.',
  },
  {
    to: '/litere-volumetrice',
    anchor: 'Litere volumetrice pentru decor de evenimente',
    note: 'Nume și inscripții 3D pentru evenimente și firme.',
  },
  {
    to: '/gravura-laser-craiova',
    anchor: 'Gravură laser în Craiova',
    note: 'Logo gravat pe lemn, sticlă sau piele.',
  },
] as const

// A close-up of the plaque with the house, on the photo's own black, so the
// acrylic runs on into the page.
function PlaqueLayers() {
  return (
    <section className="overflow-clip bg-[#111110] text-white">
      <Container className="grid items-center lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-6">
        <div className="plaque-closeup -mx-4 sm:-mx-6 lg:-ml-8 lg:mr-0">
          <ResponsiveImage
            name="/img/products/placuta-adresa-plexiglas-detaliu-straturi"
            alt="Detaliu dintr-o plăcuță de adresă: pictograma unei case, din plexiglas auriu și plexiglas negru lucios, pe două straturi"
            sizes="(min-width: 1280px) 720px, (min-width: 1024px) 58vw, 100vw"
            className="aspect-[4/3] h-auto w-full object-cover object-left lg:aspect-[5/3]"
          />
        </div>
        <div className="relative pt-2 pb-12 sm:pb-16 lg:py-20">
          <h2 className="text-2xl font-bold text-balance sm:text-3xl lg:text-4xl lg:leading-[1.12]">
            Construcția pe 2 straturi
          </h2>
          <ol className="mt-6 divide-y divide-white/15 border-y border-white/15">
            {layers.map((layer, index) => (
              <li key={layer.label} className="flex gap-4 py-4">
                <span
                  aria-hidden="true"
                  className="w-6 shrink-0 font-display text-3xl leading-none font-bold text-amber-400"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-semibold sm:text-lg">{layer.label}</h3>
                  <p className="mt-1 leading-relaxed text-zinc-300">{layer.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-5 leading-relaxed text-zinc-300">
            Tăiem plexiglas transparent, colorat sau oglindă, cu margini lustruite și toleranțe
            de {PRECISION}, așa că și cifrele fine au contururi precise.
          </p>
        </div>
      </Container>
    </section>
  )
}

function PlacuteAdresaPage() {
  const [model, setModel] = useState(() => plaqueDraft.model)
  const [size, setSize] = useState(() => plaqueDraft.size)
  useAnchorChoice(plaqueSizes, plaqueAnchor, setSize)
  useAnchorChoice(plaqueModels, plaqueModelAnchor, setModel)

  return (
    <>
      <ServiceHero
        crumb="Plăcuțe de adresă"
        title={
          <>
            Plăcuțe de adresă din plexiglas, <Highlight>personalizate</Highlight> în Craiova
          </>
        }
        lead={`de la ${formatLei(cheapest.price)}`}
        aside={
          <>
            {plaqueSizes.length} mărimi
            <span className="max-[359px]:hidden">, livrare în toată România</span>
          </>
        }
        intro={
          <>
            Plăcuțe de adresă din plexiglas pe 2 straturi, tăiate și gravate laser în atelierul
            nostru din Craiova, cu numărul casei, numele străzii și, la cerere, un simbol grafic.
            Realizăm și numere de casă decupate laser.
          </>
        }
        stage={<PlaqueStage model={model} onModel={setModel} />}
        form={<PlaqueForm model={model} size={size} onSize={setSize} />}
        whatsappMessage={product.orderMessage}
      />

      <Section id="preturi">
        <SectionHeader
          title="Prețuri plăcuțe de adresă"
          intro={
            <p>
              {plaqueSizes.length} mărimi standard, la preț fix. Prețul include ambele straturi de
              plexiglas, tăierea laser, gravarea textului și distanțierele de montaj.
            </p>
          }
        />
        <PlaqueSizes size={size} onSize={setSize} />
      </Section>

      <Section tone="muted">
        <SectionHeader
          title="Modele de plăcuțe de adresă și numere de casă"
          intro={
            <p>
              Plăcuțe realizate în atelierul din Craiova. Mai multe lucrări
              găsiți în{' '}
              <Link to="/portofoliu" className={textLink}>
                portofoliul LaserCraft
              </Link>
              .
            </p>
          }
        />
        <PlaqueGallery model={model} onModel={setModel} />
      </Section>

      <PlaqueLayers />

      <Section>
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeader
              title="Dimensiuni la comandă, logo sau design personalizat"
              className="mb-4! sm:mb-5!"
            />
            <p className="leading-relaxed text-zinc-600 sm:text-lg">
              Dacă formatele standard nu vi se potrivesc, realizăm plăcuțe de adresă în orice
              formă, cu dimensiuni la comandă, cu logo sau cu designul dumneavoastră. Prețul lor îl
              stabilim prin ofertă gratuită.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-bold text-zinc-900">Servicii înrudite</h3>
            <ul className="mt-2 divide-y divide-paper-line border-y border-paper-line">
              {relatedServices.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="group flex items-center justify-between gap-3 py-3"
                  >
                    <span>
                      <span className={textLink}>{item.anchor}</span>
                      <span className="mt-0.5 block text-sm text-zinc-600">
                        {item.note}
                      </span>
                    </span>
                    <Icon
                      name="chevronRight"
                      className="w-5 h-5 shrink-0 text-amber-600 transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Testimonials to="/placute-adresa" />

      <OrderTicket
        title="Cum comandați o plăcuță de adresă"
        intro={
          <>
            Cel mai simplu,{' '}
            <a href={`#${ORDER_STAGE_ID}`} className={textLinkDark}>
              din formularul de mai sus
            </a>
            : mesajul se scrie singur. Sau{' '}
            <span className="whitespace-nowrap">scrieți-ne</span> direct, pe WhatsApp ori pe email.
          </>
        }
        checklist={orderChecklist}
        checklistTitle="Ce ne trimiteți"
        whatsappMessage={product.orderMessage}
        emailSubject="Cerere ofertă - plăcuță de adresă"
      />

      <Faq
        whatsappMessage={product.orderMessage}
        items={[
          {
            question: 'Cât costă o plăcuță de adresă din plexiglas?',
            answer: `Formatele standard costă între ${formatLei(cheapest.price)} (${cheapest.size}) și ${formatLei(priciest.price)} (${priciest.size}). Prețul include ambele straturi de plexiglas, tăierea, gravarea textului și distanțierele de montaj.`,
          },
          {
            question: 'Ce dimensiuni sunt disponibile?',
            answer: `Formatele standard sunt ${standardSizes.slice(0, -1).join(', ')} și ${standardSizes[standardSizes.length - 1]}. Pentru alte dimensiuni vă pregătim o ofertă gratuită.`,
          },
          {
            // A different build from the 2-layer plaque: no price from the table.
            question: 'Puteți face doar numărul casei?',
            answer:
              'Da, ca modelul „Număr de casă cu model floral” din galerie: cifrele decupate într-o bandă de plexiglas. Prețul îl stabilim prin ofertă gratuită.',
          },
          {
            question: 'Pot adăuga un logo sau un design propriu?',
            answer:
              'Da. Plăcuțele cu logo sau cu design propriu se realizează pe bază de ofertă. Trimiteți-ne fișierele de design, dacă le aveți, împreună cu dimensiunile dorite.',
          },
          {
            question: 'În cât timp este gata plăcuța?',
            // Leads with the usual turnaround once the owner gives it.
            answer: product.leadTime
              ? `${product.leadTime} La nevoie, oferim ${URGENT}. Menționați termenul dorit când ne scrieți.`
              : `Lucrăm cu termene de execuție scurte și, la nevoie, oferim ${URGENT}. Menționați termenul dorit când ne scrieți.`,
          },
          {
            question: 'Ce culori de plexiglas pot alege?',
            answer:
              'Prelucrăm plexiglas transparent, colorat sau oglindă. Modelele din portofoliu combină plexiglas negru lucios cu plexiglas auriu; pentru o altă combinație, menționați-o când ne scrieți.',
          },
          {
            question: 'Oferiți reduceri pentru mai multe plăcuțe?',
            answer:
              'Da, pentru cantități mari oferim reduceri. Precizați numărul de bucăți când ne scrieți.',
          },
          {
            question: 'Livrați plăcuța și în alte orașe?',
            answer:
              'Da, livrăm prin curier în toată România. În Craiova puteți ridica personal comanda.',
          },
        ]}
      />
    </>
  )
}
