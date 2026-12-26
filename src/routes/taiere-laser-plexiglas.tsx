import { Link, createFileRoute } from '@tanstack/react-router'
import { CutBed, CutCalculator } from '~/components/CutCalculator'
import { Faq } from '~/components/Faq'
import { useAnchorChoice, useRequestValues } from '~/components/FormFields'
import { OrderTicket } from '~/components/OrderTicket'
import { Highlight } from '~/components/PageHero'
import { PhotoOutline } from '~/components/PhotoOutline'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { ServiceHero } from '~/components/ServiceHero'
import { type ServiceTile, ServiceTiles } from '~/components/ServiceTiles'
import { ThicknessScale } from '~/components/ThicknessScale'
import { CheckList, Section, SectionHeader, textLink, textLinkDark } from '~/components/ui'
import {
  ACRYLIC_EXAMPLE,
  ACRYLIC_PRICE_PER_CM2,
  DPI,
  PLAQUE_MIN_PRICE,
  PRECISION,
  URGENT,
  formatLei,
} from '~/data/business'
import { numar as floralContours } from '~/data/cut-paths.gen.json'
import images from '~/data/images.gen.json'
import { getProduct } from '~/data/products'
import {
  CALCULATOR_ID,
  cutAnchor,
  cutDraft,
  cutExampleValues,
  cutExamples,
} from '~/utils/service-requests'
import {
  BUSINESS_ID,
  SERVICE_AREA,
  absoluteUrl,
  breadcrumbs,
  jsonLd,
  seo,
} from '~/utils/seo'

const PATH = '/taiere-laser-plexiglas'
const RATE = `${formatLei(ACRYLIC_PRICE_PER_CM2)}/cm²`
const product = getProduct(PATH)

const serviceImage: ImageName = '/img/products/numar-casa-plexiglas-negru-model-floral'
const serviceImageUrl = absoluteUrl(
  `${serviceImage}-${images[serviceImage].width}.webp`,
)

export const Route = createFileRoute('/taiere-laser-plexiglas')({
  component: TaiereLaserPlexiglasPage,
  head: () => ({
    ...seo({
      title: `Tăiere laser plexiglas Craiova – debitare la ${RATE}`,
      description: `Tăiere laser plexiglas în Craiova: debitare la dimensiune, orice formă, până la 25\u00a0mm, margini lustruite, precizie ${PRECISION}. Preț ${RATE}, ofertă gratuită.`,
      path: PATH,
      image: '/img/og/og-taiere-laser-plexiglas-2.jpg',
      imageAlt:
        'Număr de casă din plexiglas negru cu model floral tăiat laser, LaserCraft Craiova',
    }),
    scripts: [
      breadcrumbs([
        { name: 'Servicii', path: '/servicii' },
        { name: 'Tăiere laser plexiglas', path: PATH },
      ]),
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Tăiere laser plexiglas – LaserCraft Craiova',
        serviceType: 'Tăiere laser plexiglas',
        description:
          'Tăiere și debitare laser plexiglas la dimensiune, în orice formă: plexiglas transparent, colorat sau oglindă până la 25 mm, margini curate și lustruite, toleranțe de ±0,05 mm. Se prelucrează și policarbonat.',
        url: absoluteUrl(PATH),
        image: serviceImageUrl,
        provider: { '@id': BUSINESS_ID },
        areaServed: SERVICE_AREA,
        offers: {
          '@type': 'Offer',
          url: absoluteUrl(PATH),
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

const materials = [
  {
    title: 'Plexiglas transparent',
    text: 'Semnalistică, trofee și piese la care contează claritatea.',
  },
  {
    title: 'Plexiglas colorat',
    text: 'Plăcuțe de adresă, litere și decorațiuni, de exemplu negru lucios sau alb.',
  },
  {
    title: 'Plexiglas oglindă',
    text: 'Elemente decorative și aplicații comerciale.',
  },
  {
    title: 'Grosimi de până la 25\u00a0mm',
    text: 'De la plăci subțiri pentru straturi aplicate la piese groase și rigide.',
  },
  {
    title: 'Policarbonat',
    text: 'Pe lângă plexiglas, prelucrăm și policarbonat.',
  },
]

const precision = [
  `Toleranțe de ${PRECISION}, importante pentru piesele care se îmbină sau se montează în straturi`,
  'Margini curate și lustruite',
  'Contururi complexe, decupaje interioare, litere și detalii fine',
  'Aceleași dimensiuni la fiecare bucată, inclusiv la producția de serie',
]

const applications: ServiceTile[] = [
  {
    title: 'Plăcuțe de adresă din plexiglas',
    text: 'Textul decupat în placa din față, pe 2 straturi, în 4 mărimi.',
    to: '/placute-adresa',
    cue: 'Detalii și prețuri',
    image: '/img/products/placuta-adresa-plexiglas-negru-auriu-2',
    onWhite: true,
  },
  {
    title: 'Litere volumetrice și decor pentru evenimente',
    text: 'Nume și inscripții 3D din plexiglas, pentru evenimente și firme.',
    to: '/litere-volumetrice',
    cue: 'Detalii și modele',
    image: '/img/products/litere-volumetrice-decor-eveniment-2',
    position: '26% 50%',
    // A landscape photo, drawn 1.5 times wider than its portrait frame
    sizes:
      '(min-width: 1280px) 540px, (min-width: 1024px) 38vw, (min-width: 640px) 56vw, 75vw',
  },
  {
    title: 'Cadouri personalizate din plexiglas',
    text: 'Brelocuri cu nume și decor cu suport.',
    to: '/cadouri-personalizate',
    cue: 'Detalii și modele',
    image: '/img/products/decor-mama-si-copil-plexiglas-cu-suport',
    position: '50% 62%',
  },
  {
    title: 'Globuri de Crăciun personalizate',
    text: 'Ornamente din plexiglas cu nume, an sau mesaj.',
    to: '/globuri-craciun-personalizate',
    cue: 'Detalii și modele',
    image: '/img/products/glob-craciun-plexiglas-negru-sat-iarna',
    position: '50% 58%',
  },
]

// Made on request, without a page of their own
const otherApplications = [
  {
    title: 'Semnalistică și aplicații comerciale',
    text: 'Semne, panouri și elemente decorative pentru firme.',
  },
  {
    title: 'Prototipuri și piese la comandă',
    text: 'Orice contur, după fișierul sau dimensiunile dumneavoastră.',
  },
]

const quoteChecklist = [
  'Tipul de plexiglas dorit (transparent, colorat sau oglindă) și grosimea',
  'Dimensiunile pieselor și cantitatea',
  'Fișierele de design, dacă există',
  'Termenul de execuție dorit',
]

const faqItems = [
  {
    question: 'Cât costă tăierea laser a plexiglasului?',
    answer: `Piesele la comandă se calculează pe suprafață, la ${RATE}. Exemplu: ${ACRYLIC_EXAMPLE}. Prețul final vi-l confirmăm în ofertă.`,
  },
  {
    question: 'Ce grosime maximă de plexiglas puteți tăia?',
    answer:
      'Tăiem plexiglas (acril) cu grosimi de până la 25\u00a0mm, transparent, colorat sau oglindă. Prelucrăm și policarbonat.',
  },
  {
    question: 'Cât de precisă este tăierea cu laser?',
    answer: `Lucrăm cu toleranțe de ${PRECISION}, iar marginile pieselor rămân curate și lustruite. Tăiem și forme complexe sau detalii fine, nu doar contururi simple.`,
  },
  {
    question: 'Puteți tăia o singură piesă sau lucrați doar pe serie?',
    answer:
      'Tăiem atât piese unice și prototipuri, cât și producție de serie.',
  },
  {
    question: 'În cât timp sunt gata piesele din plexiglas?',
    answer: `${product.leadTime ? `${product.leadTime} ` : ''}La nevoie, oferim ${URGENT}. Spuneți-ne când aveți nevoie de piese, iar termenul exact vi-l confirmăm în ofertă.`,
  },
  {
    question: 'Am nevoie de un fișier de design pentru a cere o ofertă?',
    answer:
      'Nu. Dacă aveți fișiere de design, trimiteți-le odată cu cererea. Dacă nu, precizați tipul de plexiglas, dimensiunile, cantitatea și termenul, iar noi vă ajutăm să alegeți materialul potrivit.',
  },
]

function TaiereLaserPlexiglasPage() {
  const [values, setValues] = useRequestValues(cutDraft)
  useAnchorChoice(cutExamples, cutAnchor, (item) => setValues(cutExampleValues(item)))

  return (
    <>
      <ServiceHero
        crumb="Tăiere laser plexiglas"
        title={
          <>
            Tăiere laser <Highlight>plexiglas</Highlight> și debitare la dimensiune în Craiova
          </>
        }
        lead={RATE}
        aside={<>precizie {PRECISION}</>}
        intro={
          <>
            În atelierul LaserCraft din Craiova oferim tăiere laser plexiglas și debitare la
            dimensiune, în orice formă și după orice design — de la o piesă unică sau un prototip
            până la producție de serie.
          </>
        }
        stage={<CutBed values={values} />}
        form={<CutCalculator values={values} onValues={setValues} />}
        whatsappMessage={product.orderMessage}
      />

      <Section id="preturi">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <SectionHeader
              title="Preț tăiere plexiglas pe cm²"
              intro={
                <p>
                  Prețul se calculează pe suprafața piesei: dreptunghiul în care încape, indiferent
                  de formă.
                </p>
              }
              className="mb-5! sm:mb-7!"
            />
            <h3 className="mb-3 font-semibold text-zinc-900">Ce influențează prețul</h3>
            <CheckList
              items={[
                <>
                  <strong className="text-zinc-900">Suprafața:</strong> lungime × lățime (cm) ×{' '}
                  <span className="whitespace-nowrap">{formatLei(ACRYLIC_PRICE_PER_CM2)}</span>.
                </>,
                <>
                  <strong className="text-zinc-900">Cantitatea:</strong> pentru cantități mari
                  oferim reduceri.
                </>,
                <>
                  <strong className="text-zinc-900">Plăcuțele de adresă</strong> (plexiglas pe 2
                  straturi) au prețuri fixe pe mărimi standard, de la{' '}
                  <span className="whitespace-nowrap">{formatLei(PLAQUE_MIN_PRICE)}</span>: vedeți{' '}
                  <Link to="/placute-adresa" hash="preturi" className={textLink}>
                    prețurile plăcuțelor de adresă din plexiglas
                  </Link>
                  .
                </>,
              ]}
            />
            <p className="mt-5 text-zinc-600">Prețul final vi-l confirmăm în oferta gratuită.</p>
          </div>

          {/* Scrolls instead of cutting the prices when the text is enlarged */}
          <div className="overflow-x-auto rounded-2xl border border-paper-line">
            <table className="w-full text-left">
              <caption className="bg-paper px-4 pt-4 text-left font-semibold text-zinc-900 sm:px-5">
                Exemple de preț (orientativ)
              </caption>
              <thead className="border-b border-paper-line bg-paper text-sm font-semibold text-zinc-600">
                <tr>
                  <th scope="col" className="px-4 py-2.5 sm:px-5">
                    Dimensiuni
                  </th>
                  <th scope="col" className="px-2 py-2.5 max-[24.35rem]:hidden">
                    Suprafață
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right sm:px-5">
                    Preț
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-paper-line">
                {cutExamples.map((item) => (
                  <tr key={item.label} className="transition-colors has-[a:hover]:bg-amber-50">
                    <th scope="row" className="relative px-4 py-3.5 font-normal sm:px-5">
                      {/* Puts the sizes in the calculator above */}
                      <a
                        href={`#${CALCULATOR_ID}`}
                        onClick={() =>
                          setValues(cutExampleValues(item))
                        }
                        className={`font-semibold whitespace-nowrap after:absolute after:inset-0 ${textLink}`}
                      >
                        {item.width} × {item.height} cm
                      </a>
                      <span className="mt-1 block text-sm text-zinc-600">{item.label}</span>
                    </th>
                    <td className="px-2 py-3.5 whitespace-nowrap text-zinc-600 max-[24.35rem]:hidden">
                      {item.area} cm²
                    </td>
                    <td className="px-4 py-3.5 text-right text-lg font-bold whitespace-nowrap text-zinc-900 sm:px-5">
                      ≈ {formatLei(item.price)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-paper-line bg-paper px-4 py-3 text-sm text-zinc-600 sm:px-5">
              Apăsați pe dimensiuni ca să le puneți în calculator.
            </p>
          </div>
        </div>
      </Section>

      <Section tone="muted">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <SectionHeader
              title="Tipuri de plexiglas și grosimi prelucrate"
              className="mb-5! sm:mb-7!"
            />
            <ul className="divide-y divide-paper-line border-y border-paper-line">
              {materials.map((material) => (
                <li key={material.title} className="py-3.5">
                  <h3 className="font-semibold text-zinc-900 sm:text-lg">{material.title}</h3>
                  <p className="mt-0.5 leading-relaxed text-zinc-600">{material.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-5 leading-relaxed text-zinc-600">
              Lucrăm și cu lemn, MDF, piele sau textile: vedeți{' '}
              <Link to="/servicii" className={textLink}>
                servicii și prețuri pentru tăiere și gravură laser
              </Link>
              .
            </p>
          </div>
          <ThicknessScale />
        </div>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-center lg:gap-16">
          <div className="photo-traced relative aspect-square overflow-clip rounded-2xl bg-[#cfcac6] sm:aspect-[4/3] lg:order-last lg:aspect-[5/5.2]">
            <ResponsiveImage
              name="/img/products/numar-casa-plexiglas-negru-model-floral"
              alt="Număr de casă 32 din plexiglas negru, cu cifre decupate și model floral tăiat laser"
              sizes="(min-width: 1280px) 620px, (min-width: 1024px) 50vw, 94vw"
              className="h-full w-full object-cover"
            />
            <PhotoOutline contours={floralContours} />
          </div>
          <div>
            <SectionHeader
              title={`Precizie de ${PRECISION} și margini lustruite`}
              className="mb-5! sm:mb-7!"
            />
            <CheckList items={precision} />
          </div>
        </div>
      </Section>

      <Section tone="muted">
        <SectionHeader
          title="Aplicații pentru plexiglasul tăiat laser"
          intro={<p>Câteva dintre produsele pe care le tăiem din plexiglas:</p>}
          className="mb-5! sm:mb-8!"
        />
        <ServiceTiles tiles={applications} />
        <ul className="mt-9 grid gap-x-10 border-t border-paper-line sm:mt-12 sm:grid-cols-2">
          {otherApplications.map((item) => (
            <li
              key={item.title}
              className="border-paper-line py-4 max-sm:border-b sm:border-b sm:py-5"
            >
              <h3 className="font-semibold text-zinc-900 sm:text-lg">{item.title}</h3>
              <p className="mt-1 leading-relaxed text-zinc-600">{item.text}</p>
            </li>
          ))}
        </ul>
        <p className="mt-6 leading-relaxed text-zinc-600">
          Mai multe proiecte, inclusiv decorul cu litere montate pe panouri arcuite pentru locația
          Roselle, găsiți în{' '}
          <Link to="/portofoliu" className={textLink}>
            portofoliul nostru de lucrări laser
          </Link>
          .
        </p>
      </Section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="overflow-hidden rounded-2xl bg-slate-900">
            <ResponsiveImage
              name="/img/products/breloc-gravat-mesaj-personalizat"
              alt="Breloc rotund din plexiglas negru gravat laser cu mesajul „you are INDISPENSABLE” și un personaj cu pancarta „THANK YOU”"
              sizes="(min-width: 1280px) 584px, (min-width: 1024px) 46vw, 94vw"
              style={{ objectPosition: '50% 48%' }}
              className="aspect-[4/3] h-auto w-full object-cover"
            />
          </div>
          <div>
            <SectionHeader title="Gravură laser pe plexiglas" className="mb-4! sm:mb-5!" />
            <p className="leading-relaxed text-zinc-600 sm:text-lg">
              Pe lângă tăiere, gravăm plexiglasul la o rezoluție de până la {DPI} (text, logo sau
              modele decorative), direct pe piesa debitată, la același tarif pe suprafață.
            </p>
            <p className="mt-4 leading-relaxed text-zinc-600 sm:text-lg">
              Gravura se potrivește pentru trofee, semne de firmă cu logo și plăcuțe cu text.
              Aflați mai multe despre{' '}
              <Link to="/gravura-laser-craiova" className={textLink}>
                gravura laser pe plexiglas, lemn, sticlă și piele
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>

      <OrderTicket
        title="Ce ne trimiteți pentru ofertă"
        intro={
          <>
            Cel mai simplu este să completați{' '}
            <a href={`#${CALCULATOR_ID}`} className={textLinkDark}>
              calculatorul de preț de mai sus
            </a>
            : mesajul se scrie singur. Sau{' '}
            <span className="whitespace-nowrap">scrieți-ne</span> direct, pe WhatsApp ori pe email.
          </>
        }
        checklist={quoteChecklist}
        checklistTitle="Pentru un preț exact"
        whatsappMessage={product.orderMessage}
        emailSubject="Cerere ofertă - tăiere plexiglas"
        brief
      />

      <Faq items={faqItems} whatsappMessage={product.orderMessage} />
    </>
  )
}
