import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import type * as React from 'react'
import { flushSync } from 'react-dom'
import { DpiScale } from '~/components/DpiScale'
import { ENGRAVING_FORM_ID, EngravingForm, EngravingStage } from '~/components/EngravingRequest'
import { Faq } from '~/components/Faq'
import { useRequestValues } from '~/components/FormFields'
import { RequestCard } from '~/components/GiftPieces'
import { Icon } from '~/components/Icon'
import { OrderTicket } from '~/components/OrderTicket'
import { Highlight } from '~/components/PageHero'
import { ResponsiveImage } from '~/components/ResponsiveImage'
import { ServiceHero } from '~/components/ServiceHero'
import { NameDialog, ShopCard, ShopToast } from '~/components/Shop'
import { Container, RateCard, Section, SectionHeader, textLink, textLinkDark } from '~/components/ui'
import {
  ACRYLIC_EXAMPLE,
  ACRYLIC_PRICE_PER_CM2,
  DPI,
  PLAQUE_MIN_PRICE,
  URGENT,
  formatAmount,
  formatLei,
} from '~/data/business'
import { getProduct } from '~/data/products'
import { type ShopProduct, linkedShopProduct } from '~/data/shop'
import { engravingDraft } from '~/utils/service-requests'
import {
  BUSINESS_ID,
  SERVICE_AREA,
  SITE_URL,
  breadcrumbs,
  jsonLd,
  seo,
} from '~/utils/seo'

export const Route = createFileRoute('/gravura-laser-craiova')({
  component: GravuraLaserPage,
  head: () => ({
    ...seo({
      title: 'Gravură laser Craiova – lemn, sticlă, piele, plexiglas',
      description:
        `Gravură laser în Craiova pe lemn, bambus, sticlă, piele și plexiglas, cu rezoluție de până la ${DPI}: cadouri, trofee și logo-uri de firmă. Ofertă gratuită.`,
      path: '/gravura-laser-craiova',
      image: '/img/og/og-gravura-laser-2.jpg',
      imageAlt:
        'Breloc din plexiglas negru gravat laser cu mesaj personalizat, LaserCraft Craiova',
    }),
    scripts: [
      breadcrumbs([
        { name: 'Servicii', path: '/servicii' },
        { name: 'Gravură laser', path: '/gravura-laser-craiova' },
      ]),
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Gravură laser',
        serviceType: 'Gravură laser pe lemn, sticlă, piele și plexiglas',
        description:
          `Gravură laser în Craiova pe lemn și bambus, sticlă și cristal, piele, plexiglas și plastic, cu rezoluție de până la ${DPI}, pentru cadouri, trofee, branding și elemente decorative.`,
        url: `${SITE_URL}/gravura-laser-craiova`,
        provider: { '@id': BUSINESS_ID },
        areaServed: SERVICE_AREA,
        offers: {
          '@type': 'Offer',
          name: 'Tăiere și gravură pe plexiglas, calculată pe suprafață',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: ACRYLIC_PRICE_PER_CM2,
            priceCurrency: 'RON',
            unitCode: 'CMK',
            unitText: 'cm²',
          },
        },
      }),
    ],
  }),
})

const product = getProduct('/gravura-laser-craiova')

// Engraved pieces made in the workshop; the first three are in the shop
const engravedPieces = [
  'glob-craciun-lemn-cu-nume',
  'glob-craciun-lemn-cu-nume-si-ren',
  'decor-mama-si-copil',
].map((slug) => linkedShopProduct(slug)!)

const engravedKeychain = {
  image: '/img/products/breloc-gravat-mesaj-personalizat',
  alt: 'Breloc rotund din plexiglas negru gravat laser cu mesajul „you are INDISPENSABLE” și un personaj cu pancarta „THANK YOU”',
  title: 'Breloc gravat cu mesaj',
  description: 'Mesaj și desen gravate laser, cu inel metalic.',
  meta: 'Plexiglas negru',
  position: '50% 45%',
} as const

const cardSizes = '(min-width: 1280px) 290px, (min-width: 1024px) 23vw, calc(50vw - 22px)'

// `id`: the choice in the form (engravingMaterials)
const materials: Array<{ id: string; title: string; body: React.ReactNode }> = [
  {
    id: 'lemn',
    title: 'Lemn și bambus',
    body: 'Cadouri, obiecte personalizate și elemente decorative.',
  },
  {
    id: 'sticla',
    title: 'Sticlă și cristal',
    body: 'Un text, o dată sau un logo, pentru cadouri sau branding.',
  },
  {
    id: 'piele',
    title: 'Piele',
    body: 'Cadouri și obiecte cu inițiale. Pielea naturală sau sintetică se poate și tăia laser.',
  },
  {
    id: 'plexiglas',
    title: 'Plexiglas și plastic',
    body: (
      <>
        Transparent, colorat sau oglindă, pentru trofee, semne și plăcuțe.
        Oferim și{' '}
        <Link to="/taiere-laser-plexiglas" className={textLink}>
          tăiere laser plexiglas la comandă
        </Link>
        .
      </>
    ),
  },
]

const useCases: Array<{ title: string; body: React.ReactNode }> = [
  {
    title: 'Cadouri gravate',
    body: (
      <>
        Un nume, o dată, o monogramă sau un desen gravat transformă un obiect
        obișnuit într-un cadou personal. Mai multe idei găsiți pe pagina de{' '}
        <Link to="/cadouri-personalizate" className={textLink}>
          cadouri personalizate
        </Link>
        .
      </>
    ),
  },
  {
    title: 'Trofee și premii',
    body: 'Trofee din plexiglas gravat, de exemplu pentru competiții sportive, cu numele premiului, logo-ul organizatorului și data evenimentului.',
  },
  {
    title: 'Gravură logo pentru firme',
    body: 'Pentru branding, gravăm logo-ul firmei pe plexiglas, lemn, sticlă sau piele: semne de firmă, plăcuțe și obiecte de prezentare.',
  },
]

const steps = [
  {
    title: 'Trimiteți-ne detaliile',
    description:
      'Materialul dorit, dimensiunile, cantitatea, termenul și, dacă există, fișierele de design.',
  },
  {
    title: 'Primiți oferta gratuită',
    description:
      'Vă ajutăm să alegeți materialul și tehnica potrivite proiectului.',
  },
  {
    title: 'Realizăm gravura',
    description:
      `După confirmarea ofertei trecem la execuție. La nevoie, oferim ${URGENT}.`,
  },
]

function GravuraLaserPage() {
  const [values, setValues] = useRequestValues(engravingDraft)
  const [naming, setNaming] = useState<ShopProduct | null>(null)

  return (
    <>
      <ServiceHero
        crumb="Gravură laser"
        title={
          <>
            <Highlight>Gravură laser</Highlight> în Craiova pe lemn, sticlă, piele și plexiglas
          </>
        }
        lead={`până la ${DPI}`}
        aside={<>de la o singură bucată</>}
        intro={
          <>
            Atelierul LaserCraft din Craiova realizează gravură laser pe lemn și bambus, sticlă și
            cristal, piele, plexiglas și plastic, de la un singur obiect personalizat până la
            producție de serie. Gravăm texte, monograme, logo-uri și modele decorative.
          </>
        }
        stage={<EngravingStage />}
        form={<EngravingForm values={values} onValues={setValues} />}
        whatsappMessage={product.orderMessage}
      />

      <Section>
        <SectionHeader
          title="Gravuri realizate în atelierul din Craiova"
          intro={
            <p>
              Nume, mesaje și desene gravate laser pe plexiglas și lemn. Mai multe proiecte găsiți
              în{' '}
              <Link to="/portofoliu" className={textLink}>
                portofoliul nostru de lucrări
              </Link>{' '}
              și printre{' '}
              <Link to="/globuri-craciun-personalizate" className={textLink}>
                globurile de Crăciun cu nume
              </Link>
              .
            </p>
          }
          className="mb-5! sm:mb-8!"
        />
        <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
          {engravedPieces.map((piece) => (
            <li key={piece.slug}>
              <ShopCard
                product={piece}
                sizes={cardSizes}
                // Synchronous, see NameDialog
                onChooseName={(product) => flushSync(() => setNaming(product))}
              />
            </li>
          ))}
          <li>
            <RequestCard piece={engravedKeychain} sizes={cardSizes} request={product.whatsappMessage} />
          </li>
        </ul>
      </Section>

      <section className="relative overflow-hidden bg-slate-900 py-12 text-white sm:py-16 lg:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
        <Container className="relative grid gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
          <div>
            <SectionHeader
              dark
              title={`Detalii fine, cu rezoluție de până la ${DPI}`}
              intro={
                <p>
                  Textele mici, monogramele, logo-urile și modelele decorative sunt redate clar.
                </p>
              }
              className="mb-7! sm:mb-9!"
            />
            <DpiScale />
          </div>
          <div className="overflow-hidden rounded-2xl">
            <ResponsiveImage
              name="/img/products/glob-craciun-lemn-nume-cristina-ren"
              alt="Detaliu de gravură laser pe lemn baițuit: numele „Cristina” scris caligrafic și un puiuț de ren"
              sizes="(min-width: 1280px) 690px, (min-width: 1024px) 56vw, 94vw"
              style={{ objectPosition: '50% 48%' }}
              className="aspect-[4/3] h-auto w-full object-cover"
            />
          </div>
        </Container>
      </section>

      <Section>
        <SectionHeader title="Materiale pe care le gravăm" className="mb-4! sm:mb-6!" />
        <ul className="border-t border-paper-line">
          {materials.map((material) => (
            <li
              key={material.id}
              className="grid gap-x-8 gap-y-1.5 border-b border-paper-line py-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] sm:items-center sm:py-6"
            >
              <h3 className="font-display text-2xl leading-tight font-bold text-zinc-900 sm:text-3xl">
                {material.title}
              </h3>
              <p className="leading-relaxed text-zinc-600">{material.body}</p>
              <a
                href={`#${ENGRAVING_FORM_ID}`}
                onClick={() => setValues({ material: material.id })}
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-amber-800 hover:text-amber-900 sm:justify-self-end"
              >
                Cereți ofertă
                <span className="sr-only">: {material.title}</span>
                <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
              </a>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="preturi" tone="muted">
        <SectionHeader title="Cât costă gravura laser" className="mb-5! sm:mb-8!" />
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <h3 className="mb-3 text-lg font-semibold text-zinc-900">Gravură pe plexiglas</h3>
            <RateCard
              dark
              label="Preț pe suprafață"
              value={formatAmount(ACRYLIC_PRICE_PER_CM2)}
              unit="lei / cm²"
              note={
                <>
                  <p>Exemplu: {ACRYLIC_EXAMPLE}</p>
                  <p className="mt-1 text-zinc-400">
                    Se aplică pieselor din plexiglas la comandă, tăiate sau gravate, în orice
                    formă.
                  </p>
                  <p className="mt-1">
                    <Link
                      to="/taiere-laser-plexiglas"
                      hash="calculator"
                      className={`inline-flex min-h-11 items-center gap-1.5 ${textLinkDark}`}
                    >
                      Calculați prețul piesei
                      <Icon name="arrowRight" className="h-4 w-4" />
                    </Link>
                  </p>
                </>
              }
            />
          </div>
          <div>
            <h3 className="mb-3 text-lg font-semibold text-zinc-900">
              Lemn, sticlă, piele și alte materiale
            </h3>
            <p className="leading-relaxed text-zinc-700">
              Prețul se stabilește prin ofertă, după material, dimensiuni și cantitate.
            </p>
            <p className="mt-4 border-t border-paper-line pt-4 leading-relaxed text-zinc-600">
              Pentru casă,{' '}
              <Link to="/placute-adresa" className={textLink}>
                plăcuțele de adresă din plexiglas
              </Link>{' '}
              au prețuri fixe pe mărimi standard, de la {formatLei(PLAQUE_MIN_PRICE)}, cu ambele
              straturi de plexiglas, tăierea, gravarea textului și distanțierele incluse.
            </p>
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader
          title="Obiecte gravate personalizate, pentru persoane și firme"
          className="mb-5! sm:mb-8!"
        />
        <div className="grid gap-x-10 border-t border-paper-line lg:grid-cols-3">
          {useCases.map((useCase) => (
            <div key={useCase.title} className="border-b border-paper-line py-5 sm:py-6">
              <h3 className="text-lg font-semibold text-zinc-900 sm:text-xl">{useCase.title}</h3>
              <p className="mt-1.5 leading-relaxed text-zinc-600">{useCase.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 max-w-3xl leading-relaxed text-zinc-600">
          Pregătiți un eveniment? Obiectele gravate se pot completa cu{' '}
          <Link to="/litere-volumetrice" className={textLink}>
            litere volumetrice din plexiglas
          </Link>{' '}
          tăiate laser. Toate variantele de prelucrare le găsiți pe pagina de{' '}
          <Link to="/servicii" className={textLink}>
            servicii și prețuri
          </Link>
          .
        </p>
      </Section>

      <OrderTicket
        title="Cum comandați o gravură laser"
        intro={
          <>
            Cel mai simplu,{' '}
            <a href={`#${ENGRAVING_FORM_ID}`} className={textLinkDark}>
              din formularul de mai sus
            </a>
            : mesajul se scrie singur. Sau{' '}
            <span className="whitespace-nowrap">scrieți-ne</span> direct, pe WhatsApp ori pe email.
          </>
        }
        steps={steps}
        checklistTitle="Ce urmează"
        whatsappMessage={product.orderMessage}
        emailSubject="Cerere ofertă - gravură laser"
        brief
      />

      <Faq
        whatsappMessage={product.orderMessage}
        items={[
          {
            question: 'Pe ce materiale faceți gravură laser în Craiova?',
            answer:
              'Pe lemn și bambus, sticlă și cristal, piele, plexiglas și plastic. Dacă nu știți ce material se potrivește proiectului dumneavoastră, vă ajutăm să alegeți.',
          },
          {
            question: 'Cât costă gravarea laser?',
            answer: (
              <>
                Piesele din plexiglas la comandă, tăiate sau gravate, se
                calculează pe suprafață: {formatLei(ACRYLIC_PRICE_PER_CM2)}/cm².
                Exemplu: {ACRYLIC_EXAMPLE}. Pentru lemn, sticlă, piele și alte
                materiale vă trimitem o ofertă gratuită.
              </>
            ),
          },
          {
            question: 'Puteți grava logo-ul firmei noastre?',
            answer:
              'Da, pe plexiglas, lemn, sticlă sau piele. Trimiteți-ne fișierul cu logo-ul, dacă îl aveți, împreună cu materialul, dimensiunile și cantitatea dorite.',
          },
          {
            question: 'Pot comanda o singură bucată?',
            answer:
              'Da. Lucrăm atât piese unice și prototipuri, cât și producție de serie. Pentru cantități mari oferim reduceri.',
          },
          {
            question: 'În cât timp este gata gravura?',
            answer: `${product.leadTime ? `${product.leadTime} ` : ''}Oferim ${URGENT}. Termenul exact îl stabilim împreună, în funcție de proiect, atunci când vă trimitem oferta.`,
          },
          {
            question: 'Cât de detaliată poate fi gravura?',
            answer: `Gravăm la o rezoluție de până la ${DPI}, potrivită pentru texte, monograme, logo-uri și modele decorative fine, precum omul de zăpadă și căsuța de pe globul din lemn „Nicolas”.`,
          },
          {
            question: 'Faceți și tăiere laser, nu doar gravură?',
            answer: (
              <>
                Da. Tăiem laser plexiglas de până la 25&nbsp;mm grosime, lemn
                masiv de până la 15&nbsp;mm, placaj și MDF de până la 20&nbsp;mm,
                precum și piele, textile, carton și hârtie. Detalii găsiți pe
                pagina{' '}
                <Link to="/taiere-laser-plexiglas" className={textLink}>
                  tăiere laser plexiglas
                </Link>{' '}
                și în{' '}
                <Link to="/servicii" className={textLink}>
                  lista completă de servicii
                </Link>
                .
              </>
            ),
          },
        ]}
      />

      <NameDialog product={naming} onClose={() => setNaming(null)} />
      <ShopToast />
    </>
  )
}
