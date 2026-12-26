import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import type * as React from 'react'
import { flushSync } from 'react-dom'
import { ContactActions, ContactFacts, CopyEmail, WhatsAppQr } from '~/components/Contact'
import { Faq } from '~/components/Faq'
import { GiftHero } from '~/components/GiftHero'
import {
  NameKeychain,
  type Occasion,
  OccasionList,
  RequestCard,
  RequestRow,
  ShopRow,
} from '~/components/GiftPieces'
import { GiftRequestForm, REQUEST_ID } from '~/components/GiftRequest'
import { Icon } from '~/components/Icon'
import { ShopPriceTable, shopPriceLabel } from '~/components/ProductCards'
import { ResponsiveImage, type ImageName } from '~/components/ResponsiveImage'
import { NameDialog, ShopCard, ShopToast } from '~/components/Shop'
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
  DPI,
  PHONE_DISPLAY,
  PHONE_HREF,
  SHOW_CHRISTMAS_PROMO,
  URGENT,
  formatLei,
} from '~/data/business'
import images from '~/data/images.gen.json'
import { getProduct } from '~/data/products'
import {
  type ShopProduct,
  linkedShopProduct,
  minPriceIn,
  shopProductsIn,
} from '~/data/shop'
import { type GiftKind, giftDraft, giftKinds } from '~/utils/gift-request'
import {
  BUSINESS_ID,
  SERVICE_AREA,
  SITE_URL,
  absoluteUrl,
  breadcrumbs,
  jsonLd,
  seo,
} from '~/utils/seo'

// fromPrice (products.ts) is the cheapest keychain or decor piece in the
// shop, for the first screen.
const product = getProduct('/cadouri-personalizate')

const schemaImages = [
  '/img/products/breloc-nume-plexiglas-doua-straturi',
  '/img/products/breloc-gravat-mesaj-personalizat',
  '/img/products/decor-mama-si-copil-plexiglas-cu-suport',
  '/img/products/decor-love-pisici-plexiglas-roz',
  '/img/products/glob-craciun-lemn-nume-nicolas',
] as const satisfies ReadonlyArray<ImageName>

const largestVariantUrl = (name: ImageName) =>
  absoluteUrl(`${name}-${images[name].width}.webp`)

// The shop's gift prices: each category from its cheapest piece, plus the
// two pieces the price copy names.
const keychainShop = shopProductsIn('brelocuri')
const decorShop = shopProductsIn('decor')
const nameKeychain = linkedShopProduct('breloc-cu-nume')!
const icon = linkedShopProduct('icoana-decorativa')!
const heart = linkedShopProduct('breloc-inima-geometrica')!
const mother = linkedShopProduct('decor-mama-si-copil')!
const loveCats = linkedShopProduct('decor-love-pisici')!
const bone = linkedShopProduct('breloc-os-caine')!

export const Route = createFileRoute('/cadouri-personalizate')({
  component: CadouriPersonalizatePage,
  head: () => ({
    ...seo({
      title: 'Cadouri personalizate și brelocuri cu nume – Craiova | LaserCraft',
      // Starts with the page's starting price (product.fromPrice: the
      // cheapest keychain), then the pieces the price copy names.
      description: `Brelocuri de la ${formatLei(
        minPriceIn('brelocuri'),
      )}/buc., breloc cu nume ${formatLei(nameKeychain.price)}, decoruri de la ${formatLei(
        minPriceIn('decor'),
      )}/buc. și globuri de Crăciun cu nume, din plexiglas și lemn, realizate în Craiova.`,
      path: '/cadouri-personalizate',
      image: '/img/og/og-cadouri-personalizate.jpg',
      imageAlt:
        'Decor din plexiglas magenta și galben cu siluetele unei mame și ale unui copil cu balon, pe suport, LaserCraft Craiova',
    }),
    // No Product node here: Google shows product rich results only for a
    // page about one product, and each gift's /magazin page carries its own
    // Product and Offer.
    scripts: [
      breadcrumbs([
        { name: 'Servicii', path: '/servicii' },
        { name: 'Cadouri personalizate', path: '/cadouri-personalizate' },
      ]),
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Cadouri personalizate din plexiglas și lemn',
        serviceType: 'Cadouri personalizate tăiate și gravate laser',
        description:
          'Cadouri personalizate din plexiglas și lemn tăiate și gravate laser — brelocuri cu nume sau mesaj, decoruri cu suport, globuri de Crăciun cu nume și forme decorative — realizate în atelierul LaserCraft din Craiova.',
        url: `${SITE_URL}/cadouri-personalizate`,
        provider: { '@id': BUSINESS_ID },
        areaServed: SERVICE_AREA,
        image: schemaImages.map(largestVariantUrl),
      }),
    ],
  }),
})

// The two models of the gallery that are made on request
const engravedKeychain = {
  image: '/img/products/breloc-gravat-mesaj-personalizat',
  alt: 'Breloc rotund din plexiglas negru gravat laser cu mesajul „you are INDISPENSABLE” și un personaj cu pancarta „THANK YOU”',
  title: 'Breloc gravat cu mesaj',
  description: 'Mesaj și desen gravate laser, cu inel metalic.',
  meta: 'Plexiglas negru',
  position: '50% 45%',
} as const

const angelCat = {
  image: '/img/products/ornament-pisica-inger-plexiglas-roz',
  alt: 'Pisicuță-înger din plexiglas roz, așezată pe un nor, cu aureolă, aripi și detalii conturate în negru',
  title: 'Pisicuță-înger',
  description: 'Pe un nor, cu aureolă și aripi.',
  meta: 'Plexiglas roz',
  position: '50% 55%',
} as const

const globes = [
  'glob-craciun-cu-nume',
  'glob-craciun-lemn-cu-nume',
  'glob-craciun-lemn-craiova',
].map((slug) => linkedShopProduct(slug)!)
// Their names in the narrow columns of ChristmasBand
const globeLabels = ['Glob cu nume', 'Glob din lemn cu nume', 'Glob din lemn „Craiova”']

const personalizationOptions: React.ReactNode[] = [
  'Numele, inițialele sau un mesaj scurt, tăiate din plexiglas sau gravate laser.',
  <>
    Un desen, un simbol sau un logo, prin{' '}
    <Link to="/gravura-laser-craiova" className={textLinkDark}>
      gravură laser
    </Link>{' '}
    la până la {DPI}.
  </>,
  'Materialul: plexiglas (acril) transparent, colorat sau oglindă, pe unul sau două straturi; sau lemn.',
  'Forma: breloc, decor cu suport, ornament sau conturul dorit, cu margini lustruite.',
]

// Stretched over its row in OccasionList
const rowLink = `${textLink} after:absolute after:inset-0`

const productLink = (product: ShopProduct, text: string) => (
  <Link to="/magazin/$slug" params={{ slug: product.slug }} className={rowLink}>
    {text}
  </Link>
)

// Christmas has its own block (ChristmasBand, ChristmasCards).
const occasionsFor = (onOrnament: () => void): Occasion[] => [
  {
    title: 'Ziua Îndrăgostiților și Dragobete',
    text: productLink(heart, 'Breloc inimă geometrică'),
    image: heart.image,
    position: '50% 56%',
    price: heart.price,
  },
  {
    title: '8 Martie și Ziua Mamei',
    text: <>{productLink(mother, 'Decor cu suport')}, pentru mame sau bunici</>,
    image: mother.image,
    position: '50% 66%',
    price: mother.price,
  },
  {
    title: 'Zile de naștere',
    text: <>{productLink(nameKeychain, 'Breloc cu numele')} sărbătoritului</>,
    image: nameKeychain.image,
    position: '50% 53%',
    price: nameKeychain.price,
  },
  {
    title: 'Botez',
    text: (
      <>
        {productLink(icon, 'Icoană decorativă')} sau, la cerere, un decor cu numele copilului
      </>
    ),
    image: icon.image,
    position: '50% 60%',
    price: icon.price,
  },
  {
    title: 'Nași și fini',
    text: (
      <>
        Un glob „Dragi nași” sau un decor cu numele finilor,{' '}
        <a href={`#${REQUEST_ID}`} onClick={onOrnament} className={rowLink}>
          la cerere
        </a>
      </>
    ),
    image: globes[1].image,
  },
]

// Only facts published elsewhere on the site
const businessGifts: React.ReactNode[] = [
  'Brelocuri cu mesaj sau logo, în serie',
  <>
    <Link to="/globuri-craciun-personalizate" className={textLink}>
      Globuri de Crăciun
    </Link>{' '}
    cu numele firmei sau cu o urare, pentru colegi și clienți
  </>,
  <>
    Logo-ul firmei, prin{' '}
    <Link to="/gravura-laser-craiova" className={textLink}>
      gravură laser
    </Link>{' '}
    pe plexiglas, lemn, sticlă sau piele
  </>,
  'Reduceri pentru cantități mari',
]

const faqItems = [
  {
    question: 'Cât costă un cadou personalizat?',
    answer: (
      <p>
        În{' '}
        <Link to="/magazin" hash="brelocuri" className={textLink}>
          magazinul online
        </Link>
        , brelocurile costă {shopPriceLabel(keychainShop)}/buc. (brelocul cu
        nume, {formatLei(nameKeychain.price)}, cu numele inclus), iar
        decorurile {shopPriceLabel(decorShop)}/buc. (icoana decorativă,{' '}
        {formatLei(icon.price)}). Pentru alte modele sau dimensiuni vă facem o
        ofertă gratuită; pentru cantități mari oferim reduceri.
      </p>
    ),
  },
  {
    question: 'Pot comanda un singur breloc cu nume?',
    answer: (
      <p>
        Da.{' '}
        <Link
          to="/magazin/$slug"
          params={{ slug: nameKeychain.slug }}
          className={textLink}
        >
          Brelocul cu nume pe două straturi
        </Link>{' '}
        costă {formatLei(nameKeychain.price)}/buc., cu numele inclus, și se
        comandă direct din magazinul online. Lucrăm de la piese unice până la
        producție de serie, așa că puteți comanda un singur breloc sau mai
        multe bucăți, de exemplu pentru colegi ori clienți.
      </p>
    ),
  },
  {
    question: 'Ce se poate grava pe un breloc sau pe un decor?',
    answer: (
      <p>
        Un nume, un mesaj, un desen sau un logo, la o rezoluție de până la{' '}
        {DPI}. Gravăm pe plexiglas, dar și pe lemn, sticlă sau piele.
      </p>
    ),
  },
  {
    question: 'Pot trimite propriul desen sau logo pentru un cadou?',
    answer: (
      <p>
        Da. Trimiteți-ne fișierul împreună cu dimensiunile și cantitatea dorite.
        Dacă nu aveți un fișier, descrieți-ne ideea sau{' '}
        <span className="whitespace-nowrap">trimiteți-ne</span> o poză.
      </p>
    ),
  },
  {
    question: 'În cât timp este gata un cadou personalizat?',
    answer: product.leadTime ? (
      <p>
        {product.leadTime} La nevoie, oferim {URGENT}.
      </p>
    ) : (
      <p>
        Menționați termenul dorit când cereți oferta. Oferim și {URGENT}.
      </p>
    ),
  },
  {
    question: 'Puteți trimite cadoul prin curier?',
    answer: (
      <p>
        Da, livrăm prin curier în toată România. În Craiova puteți ridica
        personal comanda.
      </p>
    ),
  },
]

const cardSizes = '(min-width: 1280px) 290px, (min-width: 1024px) 23vw, calc(50vw - 22px)'

// Decor on the left and pet gifts on the right share a row of cards from lg;
// `subgrid` starts the cards on one line under headings of different heights.
const groupClass = 'lg:row-span-2 lg:grid lg:grid-rows-subgrid'

function CadouriPersonalizatePage() {
  const [kind, setKind] = useState(() => giftDraft.kind)
  const [naming, setNaming] = useState<ShopProduct | null>(null)
  const choose = (id: GiftKind['id']) => setKind(giftKinds.find((item) => item.id === id)!)

  return (
    <>
      <GiftHero
        price={
          product.fromPrice ? `de la ${formatLei(product.fromPrice)}/buc.` : 'preț la cerere'
        }
        intro={
          <p className="leading-relaxed text-zinc-300 sm:text-lg">
            Realizăm cadouri personalizate din plexiglas și lemn în atelierul nostru de tăiere și
            gravură laser din Craiova: brelocuri cu nume sau mesaj, decoruri cu suport și globuri
            de Crăciun cu nume.
          </p>
        }
        actions={<ContactActions message={product.orderMessage} />}
      />

      {SHOW_CHRISTMAS_PROMO && (
        <ChristmasCards onChooseName={(product) => flushSync(() => setNaming(product))} />
      )}

      <Section id="brelocuri" tone="dark" className="overflow-clip max-lg:pt-10">
        <SectionHeader
          dark
          title="Brelocuri personalizate cu nume sau mesaj"
          intro={
            <p>
              Le facem din plexiglas colorat pe două straturi, cu literele aplicate pe fundal, sau{' '}
              <span className="whitespace-nowrap">dintr-o</span> piesă gravată cu textul și desenul
              dorite.
            </p>
          }
          className="mb-5! sm:mb-8!"
        />
        <NameKeychain />
        <ul className="mt-8 grid gap-3 sm:mt-12 sm:gap-5 lg:grid-cols-2">
          <li id="inima">
            <ShopRow product={heart} position="50% 60%" />
          </li>
          <li>
            <RequestRow piece={engravedKeychain} />
          </li>
        </ul>
        <p className="mt-5 leading-relaxed text-zinc-300 sm:mt-7">
          Putem adapta textul, culoarea sau motivul oricărui model: scrieți ce doriți la
          observații, în coș.
        </p>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-5 lg:grid-rows-[auto_auto] lg:gap-x-6 lg:gap-y-0">
          <div id="decor" className={`lg:col-span-2 ${groupClass}`}>
            <SectionHeader
              title="Decor personalizat cu suport"
              intro={
                <p>
                  Un cadou care se așază pe masă sau pe raft: mai multe culori, siluete decupate și
                  detalii gravate laser.
                </p>
              }
              className="mb-5! sm:mb-7! lg:pr-6"
            />
            <ul className="grid grid-cols-2 gap-x-3 sm:gap-x-5 lg:gap-x-6">
              {[mother, icon].map((item) => (
                <li key={item.slug}>
                  <ShopCard product={item} sizes={cardSizes} />
                </li>
              ))}
            </ul>
          </div>
          <div id="animale" className={`lg:col-span-3 ${groupClass}`}>
            <SectionHeader
              title="Cadouri pentru iubitorii de animale"
              intro={
                <p>
                  <Link to="/taiere-laser-plexiglas" className={textLink}>
                    Tăierea laser a plexiglasului
                  </Link>{' '}
                  urmează conturul dorit: pisica sau câinele dumneavoastră pot fi motivul cadoului,
                  eventual cu numele lor.
                </p>
              }
              className="mb-5! sm:mb-7!"
            />
            <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 lg:gap-x-6">
              <li className="max-sm:col-span-2">
                <ShopCard
                  product={loveCats}
                  featured
                  sizes="(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 66vw"
                />
              </li>
              <li>
                <RequestCard piece={angelCat} sizes={cardSizes} />
              </li>
              {/* From lg the headings above the row stay in view */}
              <li id="os" className="lg:scroll-mt-44">
                <ShopCard product={bone} sizes={cardSizes} />
              </li>
            </ul>
          </div>
        </div>

        {!SHOW_CHRISTMAS_PROMO && <ChristmasBand />}
      </Section>

      <Section id="firme" tone="muted">
        <div className="grid items-center gap-8 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div className="overflow-hidden rounded-2xl bg-slate-900">
            <ResponsiveImage
              name={engravedKeychain.image}
              alt=""
              sizes="(min-width: 1280px) 520px, (min-width: 640px) 42vw, 94vw"
              style={{ objectPosition: '50% 48%' }}
              className="aspect-[4/3] h-auto w-full object-cover"
            />
          </div>
          <div>
            <SectionHeader
              title="Cadouri personalizate pentru firme"
              intro={
                <p>
                  Pentru colegi, clienți și parteneri: de la piese unice la producție de serie.
                </p>
              }
              className="mb-5! sm:mb-6!"
            />
            <CheckList items={businessGifts} />
            <a
              href={`#${REQUEST_ID}`}
              onClick={() => choose('firma')}
              className={buttonClass('dark', 'lg', 'mt-6 w-full sm:w-auto')}
            >
              Cereți ofertă pentru firmă
              <Icon name="arrowRight" className="h-5 w-5" />
            </a>
          </div>
        </div>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-16">
          <div>
            <SectionHeader
              title="Idei de ocazii pentru un cadou personalizat"
              className="mb-5! sm:mb-7!"
            />
            <OccasionList occasions={occasionsFor(() => choose('ornament'))} />
          </div>
          <div>
            <SectionHeader
              title="Cât costă un cadou personalizat"
              className="mb-5! sm:mb-7!"
            />
            <Prices />
          </div>
        </div>
      </Section>

      <section
        id="comanda"
        data-placement="order-block"
        className="relative overflow-hidden bg-slate-900 py-12 sm:py-20 lg:py-24"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
        <Container className="relative">
          {/* Phones: heading, form, then what can be made and the contact data */}
          <div className="grid gap-x-16 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:grid-rows-[auto_1fr]">
            <div>
              <h2 className="text-3xl leading-[1.1] font-bold text-white text-balance sm:text-5xl sm:leading-[1.06]">
                Cum comandați un cadou personalizat
              </h2>
              <p className="mt-4 leading-relaxed text-zinc-300 sm:text-lg">
                Modelele cu preț le puneți în coș, de pe această pagină sau din{' '}
                <Link to="/magazin" hash="brelocuri" className={textLinkDark}>
                  magazinul online
                </Link>
                , și ne trimiteți toată comanda într-un singur mesaj pe WhatsApp. Pentru alt model, un design propriu sau cantități mari, descrieți cadoul:
                mesajul se scrie singur.
              </p>
            </div>
            <div className="mt-6 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0">
              <GiftRequestForm kind={kind} onKind={setKind} />
              <WhatsAppQr dark className="mt-8" />
            </div>
            <div className="mt-12 lg:mt-9">
              <h3 className="text-lg font-bold text-white sm:text-xl">Ce puteți personaliza</h3>
              <CheckList dark items={personalizationOptions} className="mt-4" />
              <div className="mt-8 border-t border-white/15 pt-6">
                <p className="text-zinc-300">
                  Preferați să vorbim?{' '}
                  <a
                    href={PHONE_HREF}
                    className={`inline-flex min-h-11 items-center gap-1.5 ${textLinkDark}`}
                  >
                    <Icon name="phone" className="h-4 w-4 shrink-0" />
                    {PHONE_DISPLAY}
                  </a>
                </p>
                {/* On phones the form has the email and the footer the rest */}
                <div className="max-lg:hidden">
                  <div className="mt-3 max-w-md">
                    <CopyEmail subject="Cerere ofertă - cadou personalizat" />
                  </div>
                  <ContactFacts className="mt-5" />
                </div>
                <p className="mt-2">
                  <Link to="/contact" className={`inline-block py-3 text-[15px] ${textLinkDark}`}>
                    Toate datele de contact
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </Container>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
        />
      </section>

      <Faq items={faqItems} whatsappMessage={product.orderMessage} />

      <NameDialog product={naming} onClose={() => setNaming(null)} />
      <ShopToast />
    </>
  )
}

// By category; the cards above have each piece's own price.
function Prices() {
  return (
    <>
      <ShopPriceTable
        caption="Prețuri cadouri personalizate, pe categorii"
        rows={[
          {
            label: 'Brelocuri',
            detail: `Brelocul cu nume: ${formatLei(nameKeychain.price)}, cu numele inclus`,
            products: keychainShop,
          },
          {
            label: 'Decor și cadouri',
            detail: `Icoana decorativă: ${formatLei(icon.price)}`,
            products: decorShop,
          },
          { label: 'Globuri de Crăciun', products: shopProductsIn('craciun') },
        ]}
      />
      <p className="mt-4 leading-relaxed text-zinc-600">
        <strong className="font-semibold text-zinc-900">Prețuri fixe pe bucată</strong> pentru
        modelele din{' '}
        <Link to="/magazin" hash="brelocuri" className={textLink}>
          magazin
        </Link>
        . Pentru alte modele, dimensiuni sau un design propriu vă facem{' '}
        <a href={`#${REQUEST_ID}`} className={textLink}>
          o ofertă gratuită
        </a>
        . Pentru cantități mari oferim reduceri.
      </p>
    </>
  )
}

const CHRISTMAS_TITLE = 'Cadouri de\u00a0Crăciun personalizate'
const CHRISTMAS_INTRO = 'Globuri din plexiglas sau din lemn, cu numele celui drag ori al orașului'

// Out of season: one band that leads to the ornaments' own page
function ChristmasBand() {
  return (
    <div className="relative mt-14 grid overflow-hidden rounded-2xl bg-slate-900 sm:mt-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center">
      <div className="p-5 pb-3 sm:p-8 lg:py-10">
        <h2 className="text-2xl font-bold text-white text-balance sm:text-3xl">
          {CHRISTMAS_TITLE}
        </h2>
        <p className="mt-3 leading-relaxed text-zinc-300">
          {CHRISTMAS_INTRO}, de la {formatLei(minPriceIn('craciun'))}/buc.
        </p>
        <Link
          to="/globuri-craciun-personalizate"
          className={`mt-2 inline-flex min-h-11 items-center gap-1.5 ${textLinkDark}`}
        >
          Vedeți toate modelele
          <Icon name="arrowRight" className="h-4 w-4" />
        </Link>
      </div>
      <div className="flex">
        {globes.map((globe, index) => (
          <Link
            key={globe.slug}
            to="/magazin/$slug"
            params={{ slug: globe.slug }}
            aria-labelledby={`${globe.slug}-nume`}
            className="shop-scene-link group block min-w-0 flex-1 pb-5 text-center"
          >
            <div className="shop-scene-photo [--fade:12%]">
              <ResponsiveImage
                name={globe.image}
                alt={globe.alt}
                sizes="(min-width: 1280px) 230px, (min-width: 1024px) 19vw, 31vw"
                className="aspect-square h-auto w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.05] sm:aspect-[4/5]"
              />
            </div>
            <span id={`${globe.slug}-nume`} className="relative block px-1">
              <span className="block text-xs leading-snug text-zinc-300 sm:text-sm">
                {globeLabels[index]}
              </span>{' '}
              <span className="mt-0.5 block font-display text-lg leading-tight font-bold text-white transition-colors group-hover:text-amber-300">
                {formatLei(globe.price)}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  )
}

// In season: right after the first screen, ordered on the spot
function ChristmasCards({
  onChooseName,
}: {
  onChooseName: (product: ShopProduct) => void
}) {
  return (
    <Section>
      <SectionHeader
        title={CHRISTMAS_TITLE}
        intro={<p>{CHRISTMAS_INTRO}.</p>}
        className="mb-5! sm:mb-7!"
      />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-5 lg:grid-cols-4">
        {globes.map((globe) => (
          <li key={globe.slug}>
            <ShopCard product={globe} sizes={cardSizes} onChooseName={onChooseName} />
          </li>
        ))}
        {/* Fills the 4th slot of both grids */}
        <li>
          <Link
            to="/globuri-craciun-personalizate"
            className="group flex h-full flex-col justify-center rounded-xl bg-amber-50 p-4 ring-1 ring-inset ring-amber-200 transition-colors hover:bg-amber-100 sm:p-6"
          >
            <span className="leading-snug font-semibold sm:text-lg">
              Mai multe globuri de Crăciun
            </span>
            <span className="mt-1.5 text-sm leading-relaxed text-zinc-700">
              Modele din plexiglas și lemn, cu nume, oraș, an sau mesaj.
            </span>
            <span className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-amber-800">
              Vedeți toate modelele
              <Icon
                name="arrowRight"
                className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5"
              />
            </span>
          </Link>
        </li>
      </ul>
    </Section>
  )
}
