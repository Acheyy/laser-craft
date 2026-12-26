import { Link, createFileRoute } from '@tanstack/react-router'
import { Faq } from '~/components/Faq'
import { useRequestValues } from '~/components/FormFields'
import { Icon } from '~/components/Icon'
import { LETTERS_FORM_ID, LetterScale, LettersForm, letterHeights } from '~/components/LettersRequest'
import { MaterialSlabs } from '~/components/MaterialSlabs'
import { OrderTicket } from '~/components/OrderTicket'
import { Highlight } from '~/components/PageHero'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { ServiceHero } from '~/components/ServiceHero'
import {
  CheckList,
  Container,
  RateCard,
  Section,
  SectionHeader,
  buttonClass,
  textLink,
  textLinkDark,
} from '~/components/ui'
import {
  ACRYLIC_EXAMPLE,
  ACRYLIC_PRICE_PER_CM2,
  PLAQUE_MIN_PRICE,
  PRECISION,
  RESPONSE_TIME,
  URGENT,
  formatAmount,
  formatLei,
} from '~/data/business'
import images from '~/data/images.gen.json'
import { getProduct } from '~/data/products'
import { formatMeasure, lettersDraft, parseCm } from '~/utils/service-requests'
import {
  BUSINESS_ID,
  SERVICE_AREA,
  SITE_URL,
  absoluteUrl,
  breadcrumbs,
  jsonLd,
  seo,
} from '~/utils/seo'

const PRICE_PER_CM2 = formatLei(ACRYLIC_PRICE_PER_CM2)
const product = getProduct('/litere-volumetrice')

const roselleImages = [
  '/img/products/litere-volumetrice-decor-eveniment-1',
  '/img/products/litere-volumetrice-decor-eveniment-2',
] as const satisfies ReadonlyArray<ImageName>

const roselleAlts = [
  'Panouri arcuite cu litere volumetrice din plexiglas alb „Nuntă de probă” și „Roselle”, lângă un aranjament floral',
  'Litere 3D din plexiglas alb „Nuntă de probă” tăiate laser, montate pe panou crem, cu flori albe în prim-plan',
]

const largestVariantUrl = (name: ImageName) =>
  absoluteUrl(`${name}-${images[name].width}.webp`)

export const Route = createFileRoute('/litere-volumetrice')({
  component: LitereVolumetricePage,
  head: () => ({
    ...seo({
      title: 'Litere volumetrice din plexiglas Craiova – nunți și evenimente',
      description: `Litere volumetrice din plexiglas tăiate laser în Craiova: nume pentru nuntă, decor de eveniment și litere 3D pentru firme. Reper ${PRICE_PER_CM2}/cm², ofertă gratuită.`,
      path: '/litere-volumetrice',
      image: '/img/og/og-litere-volumetrice-2.jpg',
      imageAlt:
        'Litere volumetrice din plexiglas alb pentru decor de eveniment, LaserCraft Craiova',
    }),
    scripts: [
      breadcrumbs([
        { name: 'Servicii', path: '/servicii' },
        { name: 'Litere volumetrice', path: '/litere-volumetrice' },
      ]),
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Litere volumetrice din plexiglas',
        serviceType: 'Tăiere laser litere volumetrice',
        description:
          'Litere volumetrice, nume și forme din plexiglas tăiate laser pentru decor de nuntă, evenimente și semnalistică pentru firme, realizate în atelierul LaserCraft din Craiova.',
        url: `${SITE_URL}/litere-volumetrice`,
        provider: { '@id': BUSINESS_ID },
        areaServed: SERVICE_AREA,
        image: roselleImages.map(largestVariantUrl),
      }),
    ],
  }),
})

const useCases = [
  {
    title: 'Nume și litere pentru nuntă',
    description:
      'Numele mirilor, inițiale sau un mesaj de bun venit, din plexiglas alb, colorat sau oglindă.',
  },
  {
    title: 'Litere 3D pentru decor de eveniment',
    description:
      'Inscripții volumetrice pentru panouri, colțuri foto sau decorul locației.',
  },
  {
    title: 'Litere și semnalistică pentru firme',
    description: 'Numele firmei în litere tăiate laser sau forme după logo.',
  },
  {
    title: 'Litere și forme din lemn sau MDF',
    description:
      'Pentru un aspect natural, litere și forme decorative din lemn masiv, placaj sau MDF.',
  },
]

const priceFactors = [
  'Dimensiunile și numărul literelor (suprafața tăiată)',
  'Materialul: plexiglas sau lemn și MDF',
  'Designul: logo sau design propriu, cu ofertă separată',
  'Cantitatea: reduceri pentru cantități mari',
]

const quoteChecklist = [
  'Tipul materialului dorit (plexiglas, lemn sau MDF) și culoarea',
  'Textul, dimensiunile literelor și cantitatea',
  'Fișierele de design, dacă există',
  'Termenul de execuție dorit sau data evenimentului',
]

const faqItems = [
  {
    question: 'Cât costă literele volumetrice din plexiglas?',
    answer: (
      <p>
        Pentru piesele din plexiglas, reperul este tariful calculat pe
        suprafață, de {PRICE_PER_CM2}/cm². Prețul final depinde de dimensiuni,
        material și design și îl primiți printr-o ofertă.
      </p>
    ),
  },
  {
    question: 'Din ce materiale pot fi realizate literele volumetrice?',
    answer: (
      <p>
        Din plexiglas transparent, colorat sau oglindă, cu grosimi de până la
        25&nbsp;mm. Pentru un aspect natural, le putem tăia și din lemn masiv
        (până la 15&nbsp;mm), placaj sau MDF (până la 20&nbsp;mm).
      </p>
    ),
  },
  {
    question: 'Puteți realiza numele mirilor pentru decorul de nuntă?',
    answer: (
      <p>
        Da. Literele din plexiglas pot fi tăiate laser în orice formă: numele
        mirilor, inițialele sau un mesaj pentru invitați. Trimiteți-ne textul,
        dimensiunile dorite și fișierul de design, dacă îl aveți, și vă
        pregătim oferta.
      </p>
    ),
  },
  {
    question: 'Realizați litere volumetrice și pentru firme?',
    answer: (
      <p>
        Da: numele firmei, forme după logo sau semnalistică din plexiglas, cu
        margini curate și lustruite. Lucrăm atât piese unice, cât și producție
        de serie. Pentru un logo sau un design propriu, vă trimitem o ofertă
        separată.
      </p>
    ),
  },
  {
    question: 'În cât timp sunt gata literele?',
    // Leads with the usual turnaround once the owner gives it.
    answer: (
      <p>
        {product.leadTime ? `${product.leadTime} La nevoie, oferim` : 'Oferim'}{' '}
        {URGENT}. Pentru nunți și evenimente cu dată fixă vă recomandăm să ne
        contactați din timp și să menționați data evenimentului când cereți
        oferta.
      </p>
    ),
  },
  {
    question: 'Ce informații trebuie să trimit pentru o ofertă?',
    answer: (
      <p>
        Tipul materialului dorit, textul, dimensiunile și cantitatea, fișierele
        de design (dacă există) și termenul de execuție dorit sau data
        evenimentului. Oferta este gratuită. {RESPONSE_TIME}
      </p>
    ),
  },
]

function LitereVolumetricePage() {
  const [values, setValues] = useRequestValues(lettersDraft)
  const height = parseCm(values.height)

  return (
    <>
      <ServiceHero
        crumb="Litere volumetrice"
        title={
          <>
            <Highlight>Litere volumetrice</Highlight> din plexiglas pentru evenimente și firme, în
            Craiova
          </>
        }
        lead={`${PRICE_PER_CM2}/cm²`}
        aside={<>reper pentru plexiglas</>}
        intro={
          <>
            Realizăm litere volumetrice din plexiglas (acril) în atelierul nostru de tăiere laser
            din Craiova: nume și inscripții pentru nuntă, decor de eveniment și litere 3D pentru
            firme, cu margini curate și lustruite.
          </>
        }
        stage={
          <div className="laser-bed relative p-2 max-lg:max-w-[calc(55svh*16/10+1.5rem)] sm:p-3 lg:p-4">
            <ResponsiveImage
              name={roselleImages[1]}
              alt={roselleAlts[1]}
              sizes="(min-width: 1280px) 650px, (min-width: 1024px) calc(100vw - 560px), (min-width: 640px) calc(100vw - 72px), 92vw"
              priority
              style={{ objectPosition: '0% 60%' }}
              className="aspect-[16/10] h-auto w-full rounded-lg object-cover"
            />
          </div>
        }
        form={<LettersForm values={values} onValues={setValues} />}
        whatsappMessage={product.orderMessage}
      />

      <Section>
        <div className="grid gap-7 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-center lg:gap-14">
          <LetterScale height={values.height} />
          <div>
            <SectionHeader
              title="Cât de mari să fie literele"
              intro={
                <p>
                  Alegeți o înălțime și vedeți cum arată lângă un om. Pentru altă înălțime,
                  scrieți-o în formular.
                </p>
              }
              className="mb-5! sm:mb-6!"
            />
            <div role="group" aria-label="Înălțimea literelor" className="flex flex-wrap gap-2">
              {letterHeights.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={item === height}
                  onClick={() => setValues({ height: String(item) })}
                  className="height-pick inline-flex min-h-11 items-center rounded-full border border-field-line bg-white px-4 text-[15px] font-semibold text-zinc-900 transition-colors hover:border-zinc-600 aria-pressed:border-slate-900 aria-pressed:bg-slate-900 aria-pressed:text-white"
                >
                  {item}&nbsp;cm
                </button>
              ))}
            </div>
            <a
              href={`#${LETTERS_FORM_ID}`}
              className={buttonClass('primary', 'md', 'mt-5 w-full sm:w-auto')}
            >
              Cereți ofertă
              {height && <> pentru {formatMeasure(height)}&nbsp;cm</>}
            </a>
          </div>
        </div>
      </Section>

      <Section tone="muted">
        <div className="grid gap-7 lg:grid-cols-2 lg:items-center lg:gap-16">
          <SectionHeader
            eyebrow="Studiu de caz"
            title="Decor de eveniment pentru locația Roselle"
            intro={
              <p>
                Pentru un eveniment la locația Roselle am tăiat din plexiglas alb inscripțiile
                „Nuntă de probă” și „Roselle”, montate volumetric pe panouri arcuite, în relief
                față de fundalul crem. Mai multe lucrări găsiți în{' '}
                <Link to="/portofoliu" className={textLink}>
                  portofoliul nostru de proiecte laser
                </Link>
                .
              </p>
            }
            className="mb-0!"
          />
          <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl lg:max-w-lg">
            <ResponsiveImage
              name={roselleImages[0]}
              alt={roselleAlts[0]}
              sizes="(min-width: 1024px) 512px, (min-width: 640px) 448px, 94vw"
              className="aspect-[4/5] h-auto w-full object-cover object-top"
            />
          </div>
        </div>
      </Section>

      <Section>
        <SectionHeader
          title="Ce litere volumetrice putem realiza"
          intro={
            <p>
              Literele din plexiglas pot fi tăiate laser în orice formă, după designul
              dumneavoastră, de la o singură piesă la producție de serie.
            </p>
          }
          className="mb-5! sm:mb-8!"
        />
        <ul className="grid gap-x-12 border-t border-paper-line lg:grid-cols-2">
          {useCases.map((item) => (
            <li key={item.title} className="border-b border-paper-line py-5 sm:py-6">
              <h3 className="font-display text-xl leading-tight font-bold text-zinc-900 sm:text-2xl">
                {item.title}
              </h3>
              <p className="mt-1.5 leading-relaxed text-zinc-600">{item.description}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* Its clipping parent has to be overflow-clip (app.css) */}
      <section className="overflow-clip bg-slate-900 py-12 text-white sm:py-16 lg:py-20">
        <Container className="grid gap-9 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-16">
          <div>
            <SectionHeader
              dark
              title="Materiale și finisaje"
              intro={
                <p>
                  Plexiglas transparent, colorat sau oglindă, cu margini curate și lustruite și
                  precizie de {PRECISION}. Pentru un aspect natural, lemn masiv, placaj sau MDF.
                </p>
              }
              className="mb-4!"
            />
            <p className="leading-relaxed text-zinc-300">
              Detalii tehnice găsiți pe pagina despre{' '}
              <Link to="/taiere-laser-plexiglas" className={textLinkDark}>
                tăierea laser a plexiglasului
              </Link>
              . Un logo sau un text fin se poate completa cu{' '}
              <Link to="/gravura-laser-craiova" className={textLinkDark}>
                gravura laser pe plexiglas
              </Link>
              . Pentru casă realizăm și{' '}
              <Link to="/placute-adresa" className={textLinkDark}>
                plăcuțe de adresă din plexiglas
              </Link>
              , cu textul decupat în placa din față, de la {formatLei(PLAQUE_MIN_PRICE)}.
            </p>
          </div>
          <MaterialSlabs />
        </Container>
      </section>

      <Section id="preturi" tone="muted">
        <SectionHeader title="Cât costă literele volumetrice" className="mb-5! sm:mb-8!" />
        {/* Mobile: the rate first; desktop: rate card on the right. */}
        <div className="grid gap-8 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div className="lg:order-last">
            <RateCard
              dark
              label="Preț pe suprafață"
              value={formatAmount(ACRYLIC_PRICE_PER_CM2)}
              unit="lei / cm²"
              note={
                <>
                  <p>Exemplu: {ACRYLIC_EXAMPLE}</p>
                  <p className="mt-1 text-zinc-400">
                    Tarif orientativ pentru tăierea sau gravarea plexiglasului.
                  </p>
                </>
              }
            />
          </div>

          <div>
            <p className="mb-4 leading-relaxed text-zinc-600 sm:text-lg">
              Prețul final pentru un set de litere îl primiți printr-o ofertă gratuită și depinde
              de:
            </p>
            <CheckList items={priceFactors} />
            <p className="mt-5 leading-relaxed text-zinc-600">
              Vedeți toate{' '}
              <Link to="/servicii" className={textLink}>
                serviciile și prețurile de tăiere și gravură laser
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      <OrderTicket
        title="Cum comandați litere volumetrice"
        intro={
          <>
            Cel mai simplu,{' '}
            <a href={`#${LETTERS_FORM_ID}`} className={textLinkDark}>
              din formularul de mai sus
            </a>
            : mesajul se scrie singur. Sau{' '}
            <span className="whitespace-nowrap">scrieți-ne</span> direct, pe WhatsApp ori pe email.
          </>
        }
        checklist={quoteChecklist}
        checklistTitle="Ce ne trimiteți"
        whatsappMessage={product.orderMessage}
        emailSubject="Cerere ofertă - litere volumetrice"
        brief
      >
        <p className="mt-4 flex max-w-lg gap-3 border-t border-white/15 pt-5 leading-relaxed text-zinc-300">
          <Icon name="clock" className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <span>
            <strong className="font-semibold text-white">
              Planificați din timp pentru evenimente.
            </strong>{' '}
            Pentru nunți și evenimente cu dată fixă, scrieți-ne cât mai devreme. La nevoie, oferim{' '}
            {URGENT}.
          </span>
        </p>
      </OrderTicket>

      <Faq items={faqItems} whatsappMessage={product.orderMessage} />
    </>
  )
}
