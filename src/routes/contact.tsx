import { Link, createFileRoute } from '@tanstack/react-router'
import { ContactHero } from '~/components/ContactHero'
import { ContactMessage } from '~/components/ContactMessage'
import { DeliveryMap } from '~/components/DeliveryMap'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { ResponsiveImage, type ImageName, imageMeta } from '~/components/ResponsiveImage'
import { CheckList, Container, Section, SectionHeader, textLink, textLinkDark } from '~/components/ui'
import {
  MAPS_URL,
  PHONE_DISPLAY,
  PICKUP_AREA,
  formatLei,
  whatsappHref,
} from '~/data/business'
import {
  PORTFOLIO_WHATSAPP_MESSAGE,
  SHOP_WHATSAPP_MESSAGE,
  products,
} from '~/data/products'
import { SHOP_MIN_PRICE, linkedShopProduct } from '~/data/shop'
import { BUSINESS_ID, SITE_URL, absoluteUrl, breadcrumbs, jsonLd, seo } from '~/utils/seo'

const PATH = '/contact'
const TITLE = 'Contact LaserCraft Craiova – ofertă de tăiere și gravură laser'
const EMAIL_SUBJECT = 'Cerere ofertă - LaserCraft'
const EMAIL_BODY =
  'Bună ziua,\n\nAș dori o ofertă pentru următorul proiect:\n\n- Material:\n- Dimensiuni / cantitate:\n- Termen dorit:\n- Detalii suplimentare:\n\nVă mulțumesc!'

export const Route = createFileRoute('/contact')({
  component: ContactPage,
  head: () => ({
    ...seo({
      title: TITLE,
      description: `Ofertă gratuită pentru tăiere și gravură laser în Craiova: WhatsApp sau telefon ${PHONE_DISPLAY}, ori email. Răspundem în maximum 24 de ore lucrătoare.`,
      path: PATH,
      image: '/img/og/og-contact-2.jpg',
    }),
    scripts: [
      breadcrumbs([{ name: 'Contact', path: PATH }]),
      // The phone, the email, the hours and the area are on the business node
      // itself (__root.tsx).
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'ContactPage',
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

const PICKUP_MESSAGE =
  'Bună ziua! Aș dori să ridic personal o comandă din Craiova. De unde și când o pot ridica?'
const WOOD_MESSAGE =
  'Bună ziua! Aș dori o ofertă pentru tăiere laser lemn sau MDF. Vă trimit materialul, dimensiunile și cantitatea.'

function ContactPage() {
  return (
    <>
      <ContactHero
        title="Contact LaserCraft Craiova"
        summary={
          <>
            LaserCraft este un atelier de tăiere și gravură laser din Craiova, județul Dolj. Cereți
            o ofertă gratuită pe WhatsApp, la telefonul{' '}
            <span className="font-medium whitespace-nowrap">{PHONE_DISPLAY}</span> sau pe email.
            Comanda o puteți ridica personal din Craiova sau o primiți prin curier, oriunde în
            România.
          </>
        }
        emailSubject={EMAIL_SUBJECT}
        emailBody={EMAIL_BODY}
      />

      <Section>
        <div className="grid gap-x-16 gap-y-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
          <div className="min-w-0">
            <SectionHeader
              title="Cereți o ofertă gratuită"
              intro={
                <p className="text-pretty">
                  Completați ce știți deja: produsul, dimensiunile, textul și data. Mesajul se
                  scrie singur, iar poza, schița sau fișierul de design le adăugați apoi direct în
                  chat.
                </p>
              }
              className="mb-0! sm:mb-0!"
            />
            <CheckList
              className="mt-6 max-lg:hidden"
              items={[
                'O poză cu un model ne ajută.',
                'Nu știți încă dimensiunile sau termenul? Lăsați rândul gol.',
                'Mesajul îl puteți modifica în WhatsApp înainte să îl trimiteți.',
              ]}
            />
          </div>
          <ContactMessage />
        </div>
      </Section>

      <Delivery />
      <Offer />
    </>
  )
}

function Delivery() {
  return (
    // clip, not hidden: the map is drawn along the page's scroll
    <section id="livrare" className="relative overflow-clip bg-slate-900 py-12 text-white sm:py-16 lg:py-20">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative">
        <div className="grid items-center gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div className="min-w-0">
            <SectionHeader
              dark
              title="Ridicare din Craiova sau livrare în toată România"
              className="mb-0! sm:mb-0!"
            />
            <ul className="mt-6 divide-y divide-white/15 border-y border-white/15">
              <li className="flex gap-4 py-4 sm:py-5">
                <Icon name="mapPin" className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
                <div className="min-w-0">
                  <h3 className="font-semibold sm:text-lg">
                    Ridicare personală din Craiova{PICKUP_AREA && `, ${PICKUP_AREA}`}
                  </h3>
                  <div className="mt-1 leading-relaxed text-zinc-300">
                    Atelierul este în Craiova, județul Dolj. Scrieți-ne înainte să veniți: vă
                    spunem de unde și când puteți ridica comanda.
                    <span className="flex flex-wrap gap-x-6">
                      <a
                        href={whatsappHref(PICKUP_MESSAGE)}
                        target="_blank"
                        rel="noopener"
                        data-placement="contact-pickup"
                        className={`inline-flex min-h-11 items-center gap-1.5 ${textLinkDark}`}
                      >
                        <WhatsAppIcon className="h-4 w-4 shrink-0" />
                        Întrebați despre ridicare
                      </a>
                      {MAPS_URL && (
                        <a
                          href={MAPS_URL}
                          target="_blank"
                          rel="noopener"
                          className={`inline-flex min-h-11 items-center ${textLinkDark}`}
                        >
                          Deschideți în Google Maps
                        </a>
                      )}
                    </span>
                  </div>
                </div>
              </li>
              <li className="flex gap-4 py-4 sm:py-5">
                <Icon name="truck" className="mt-0.5 h-6 w-6 shrink-0 text-amber-400" />
                <div className="min-w-0">
                  <h3 className="font-semibold sm:text-lg">Livrare prin curier în toată România</h3>
                  <div className="mt-1 leading-relaxed text-zinc-300">
                    Spuneți-ne localitatea când ne scrieți, iar noi vă comunicăm costul livrării.
                  </div>
                </div>
              </li>
            </ul>
          </div>
          <DeliveryMap className="mx-auto w-full max-w-2xl" />
        </div>
      </Container>
    </section>
  )
}

type OfferRow = {
  to: (typeof products)[number]['to'] | '/servicii' | '/magazin' | '/portofoliu'
  hash?: string
  label: string
  hint: string
  image: ImageName
  position?: string
  message: string
  // What the WhatsApp button is about, where the label doesn't say it
  about?: string
}

const wood = linkedShopProduct('glob-craciun-lemn-craiova')!

// Wood cutting has no page of its own: it leads to its section of /servicii.
const offer: OfferRow[] = [
  ...products.map((product) => ({
    to: product.to,
    label: product.label,
    hint: product.hint,
    image: product.menuImage ?? product.image,
    position: product.menuImage ? product.menuImagePosition : product.imagePosition,
    message: product.orderMessage,
  })),
  {
    to: '/servicii',
    hash: 'taiere-laser-lemn',
    label: 'Tăiere laser lemn și MDF',
    hint: 'preț prin ofertă gratuită',
    image: wood.image,
    message: WOOD_MESSAGE,
  },
  {
    to: '/magazin',
    label: 'Magazin online',
    hint: `produse la preț fix, de la ${formatLei(SHOP_MIN_PRICE)}`,
    image: '/img/products/decor-love-pisici-plexiglas-roz',
    message: SHOP_WHATSAPP_MESSAGE,
  },
  {
    to: '/portofoliu',
    label: 'Portofoliu',
    hint: 'lucrări realizate în atelier',
    about: 'un proiect asemănător celor din portofoliu',
    image: '/img/products/decor-mama-si-copil-plexiglas-cu-suport',
    message: PORTFOLIO_WHATSAPP_MESSAGE,
  },
]

function Offer() {
  return (
    <Section tone="muted">
      <SectionHeader
        title="Ce realizăm"
        intro={
          <p className="text-pretty">
            Deschideți pagina care vă interesează sau scrieți-ne direct: mesajul din WhatsApp este
            deja început.
          </p>
        }
      />
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {offer.map((row) => (
          <li
            key={row.label}
            className="offer-row relative flex items-center gap-3 rounded-xl bg-white p-2 ring-1 ring-inset ring-paper-line transition-shadow has-[.offer-link:hover]:ring-amber-400"
          >
            <Link
              to={row.to}
              hash={row.hash}
              className="offer-link group flex min-w-0 flex-1 items-center gap-3 rounded-lg"
            >
              {/* Decorative: the label next to it names the link. */}
              <span className="block size-[64px] shrink-0 overflow-hidden rounded-lg bg-zinc-100 sm:size-[72px]">
                <ResponsiveImage
                  name={row.image}
                  alt=""
                  // The square frame is as high as the photo: a wide one is
                  // drawn wider than the frame
                  sizes={imageMeta(row.image).width > imageMeta(row.image).height ? '108px' : '72px'}
                  style={row.position ? { objectPosition: row.position } : undefined}
                  className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
              </span>
              <span className="min-w-0">
                <span className="block leading-snug font-semibold wrap-break-word text-zinc-900 group-hover:text-amber-800">
                  {row.label}
                </span>{' '}
                <span className="block text-sm font-semibold text-amber-800">{row.hint}</span>
              </span>
            </Link>
            <a
              href={whatsappHref(row.message)}
              target="_blank"
              rel="noopener"
              data-placement="contact-offer"
              aria-label={`Scrieți-ne pe WhatsApp: ${row.about ?? row.label}`}
              className="flex size-[48px] shrink-0 items-center justify-center rounded-lg bg-slate-900 text-amber-400 transition-colors hover:bg-slate-800 hover:text-amber-300"
            >
              <WhatsAppIcon className="h-6 w-6" />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-5">
        <Link
          to="/servicii"
          hash="preturi"
          className={`${textLink} inline-flex min-h-11 items-center gap-1.5`}
        >
          Toate serviciile și prețurile
          <Icon name="arrowRight" className="h-4 w-4 shrink-0" />
        </Link>
      </p>
    </Section>
  )
}
