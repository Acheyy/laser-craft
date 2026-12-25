import { Link, createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { Faq } from '~/components/Faq'
import { Icon } from '~/components/Icon'
import { OrderExample } from '~/components/OrderExample'
import { OrderTicket } from '~/components/OrderTicket'
import { Highlight } from '~/components/PageHero'
import { shopPriceLabel } from '~/components/ProductCards'
import { NameDialog, ShopCard, ShopToast } from '~/components/Shop'
import { ShopBar } from '~/components/ShopBar'
import { ShopHero } from '~/components/ShopHero'
import { Section, SectionHeader, textLink, textLinkDark } from '~/components/ui'
import {
  SHOW_CHRISTMAS_PROMO,
  URGENT,
  activeChristmasDeadline,
  bucharestTodayIso,
  formatLei,
  type ActiveChristmasDeadline,
} from '~/data/business'
import { SHOP_WHATSAPP_MESSAGE } from '~/data/products'
import {
  type ShopCategory,
  type ShopCategoryId,
  type ShopProduct,
  SHOP_OG_IMAGE,
  linkedShopProduct,
  minPriceIn,
  shopCategories,
  shopProductsIn,
} from '~/data/shop'
import { BUSINESS_ID, SITE_URL, breadcrumbs, jsonLd, seo } from '~/utils/seo'

// For the "other model" block at the end. The FAQ's "no answer found?"
// button sends the shop question (SHOP_WHATSAPP_MESSAGE) instead.
const CUSTOM_PRODUCT_WHATSAPP_MESSAGE =
  'Bună ziua! Aș dori un produs personalizat care nu este în magazinul online.'

// The cheapest globe with a name, for the description: "cu numele inclus"
// must not sit next to the 7-lei keychain, which takes no name. Christmas
// only, so a keychain price change can't slip in.
const namedGlobesFrom = Math.min(
  ...shopProductsIn('craciun')
    .filter((p) => p.personalization?.required)
    .map((p) => p.price),
)

// Every product in page order, for the ItemList and the numbering.
const listedProducts = shopCategories.flatMap((category) => shopProductsIn(category.id))

// Owner-supplied dates like '10 decembrie' must not split across lines.
const keepTogether = (text: string) => text.replace(/ /g, '\u00a0')

// The page leads with the products of the season; the amber words set it
// apart from the made-to-order landing pages.
const SEASON = SHOW_CHRISTMAS_PROMO
  ? {
      title: 'Magazin online: globuri de Crăciun și cadouri | LaserCraft',
      description: `Globuri de Crăciun cu numele inclus, de la ${formatLei(namedGlobesFrom)}; brelocuri de la ${formatLei(minPriceIn('brelocuri'))}; decor de la ${formatLei(minPriceIn('decor'))}. Făcute în Craiova, livrare în toată România.`,
      heading: 'Magazin online: globuri de Crăciun și cadouri',
      imageAlt:
        'Glob de Crăciun roșu cu numele „Cristina”, glob din lemn cu numele „Nicolas” și breloc „Jonut”, din magazinul online LaserCraft Craiova',
    }
  : {
      title: 'Magazin online: brelocuri, decor și globuri | LaserCraft',
      description: `Brelocuri de la ${formatLei(minPriceIn('brelocuri'))}, decor de la ${formatLei(minPriceIn('decor'))} și globuri de Crăciun de la ${formatLei(minPriceIn('craciun'))}, tăiate laser în Craiova. Comandați pe WhatsApp, livrare în toată România.`,
      heading: 'Magazin online: brelocuri, decor și globuri',
      imageAlt:
        'Breloc „Jonut” din plexiglas alb și roz, decor cu mamă și copil pe suport și decor „LOVE” cu pisici, din magazinul online LaserCraft Craiova',
    }

const globes = shopProductsIn('craciun')
const categoryIntros: Record<ShopCategoryId, string> = {
  brelocuri: `Din plexiglas colorat, de la ${formatLei(minPriceIn('brelocuri'))}/buc. Brelocul cu nume, pe două straturi, costă ${formatLei(linkedShopProduct('breloc-cu-nume')!.price)}, cu numele inclus.`,
  decor: `Din plexiglas, de la ${formatLei(minPriceIn('decor'))}/buc. Icoana și decorul cu mamă și copil au suport pentru masă sau raft.`,
  craciun: `Din plexiglas colorat, ${shopPriceLabel(globes.filter((p) => p.material === 'plexiglas'))}/buc., sau din lemn, ${shopPriceLabel(globes.filter((p) => p.material === 'lemn'))}/buc., cu orificiu pentru agățare în brad. La modelele cu nume, numele este inclus.`,
}

export const Route = createFileRoute('/magazin/')({
  component: MagazinPage,
  // Today's date in Romania for the Christmas deadline question, computed
  // once on the server and hydrated.
  loader: () => ({ today: bucharestTodayIso() }),
  head: () => ({
    ...seo({
      title: SEASON.title,
      description: SEASON.description,
      path: '/magazin',
      image: SHOP_OG_IMAGE,
      imageAlt: SEASON.imageAlt,
    }),
    scripts: [
      breadcrumbs([{ name: 'Magazin', path: '/magazin' }]),
      // The list links to the product pages only: Google shows product rich
      // results for single-product pages, so the Product nodes live there.
      jsonLd({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/magazin#webpage`,
        url: `${SITE_URL}/magazin`,
        name: SEASON.title,
        description: SEASON.description,
        inLanguage: 'ro',
        isPartOf: { '@id': `${SITE_URL}/#website` },
        about: { '@id': BUSINESS_ID },
        mainEntity: {
          '@type': 'ItemList',
          name: 'Magazin online LaserCraft',
          numberOfItems: listedProducts.length,
          itemListElement: listedProducts.map((product, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${SITE_URL}/magazin/${product.slug}`,
            name: product.name,
          })),
        },
      }),
    ],
  }),
})

const orderSteps = [
  {
    title: 'Adăugați produsele în coș',
    description: 'La produsele cu nume, scrieți numele dorit.',
  },
  {
    title: 'Trimiteți comanda pe WhatsApp',
    description:
      'Tot coșul pleacă într-un singur mesaj, gata scris; îl puteți trimite și pe email.',
  },
  {
    title: 'Vă confirmăm comanda',
    description: 'Împreună cu costul livrării și modalitatea de plată.',
  },
  {
    title: 'Ridicare sau curier',
    description: 'Din Craiova sau prin curier, oriunde în România.',
  },
]

// Only the order days still ahead: a passed courier day is left out.
function deadlineAnswer({ next, courier, pickup }: ActiveChristmasDeadline) {
  if (!courier) {
    return `Pentru ridicare din Craiova înainte de Crăciun, comandați până la ${keepTogether(next.label)}.`
  }
  return `Pentru livrare prin curier înainte de Crăciun, comandați până la ${keepTogether(courier.label)}${
    pickup ? `; pentru ridicare din Craiova, până la ${keepTogether(pickup.label)}` : ''
  }.`
}

// What the four steps above don't answer. The product pages keep the longer
// "Bine de știut" list.
function faqItems(deadline: ActiveChristmasDeadline | null) {
  return [
    ...(deadline
      ? [
          {
            question: 'Până când pot comanda pentru Crăciun?',
            answer: deadlineAnswer(deadline),
          },
        ]
      : []),
    {
      question: 'Cum comand mai multe globuri sau brelocuri, cu nume diferite?',
      answer:
        'Scrieți primul nume și adăugați produsul în coș, apoi faceți la fel pentru următorul. Fiecare nume apare separat în coș, cu numărul lui de bucăți, iar numele este inclus în prețul afișat.',
    },
    {
      question: 'Cât costă livrarea și cum plătesc comanda?',
      answer:
        'Pe site nu se face nicio plată. Când vă confirmăm comanda pe WhatsApp, vă comunicăm costul livrării prin curier și stabilim împreună modalitatea de plată.',
    },
    {
      question: 'Pot ridica personal comanda din Craiova?',
      answer: `Da. În coș alegeți ridicarea personală din Craiova, iar noi vă confirmăm pe WhatsApp când o puteți ridica. Livrăm și prin curier, în toată România. La nevoie, oferim ${URGENT}.`,
    },
    {
      question: 'Pot alege altă culoare sau alt text?',
      answer:
        'Da. Putem adapta textul, culoarea sau motivul oricărui model. Scrieți ce doriți la observații, în coș, și vă confirmăm pe WhatsApp.',
    },
    {
      question: 'Oferiți reduceri la cantități mari?',
      answer:
        'Da. Pentru cantități mari oferim reduceri. Lucrăm de la piese unice la producție de serie: scrieți-ne numărul de bucăți.',
    },
  ]
}

function MagazinPage() {
  const { today } = Route.useLoaderData()
  const deadline = activeChristmasDeadline(today)
  const [naming, setNaming] = useState<ShopProduct | null>(null)

  return (
    <>
      <ShopHero
        title={
          <>
            {SEASON.heading} <Highlight>{'la\u00a0preț\u00a0fix'}</Highlight>
          </>
        }
        intro="Realizate în atelierul LaserCraft din Craiova. Le adăugați în coș și ne trimiteți toată comanda într-un singur mesaj pe WhatsApp."
      />

      {/* The bar stays pinned for as long as this wrapper, so to the end of
          the last category. */}
      <div>
        <ShopBar />
        {shopCategories.map((category, categoryIndex) => (
          <CategorySection
            key={category.id}
            category={category}
            first={categoryIndex === 0}
            // Dark for the Christmas lights, unless the category comes first,
            // right under the dark hero.
            tone={
              category.seasonal && categoryIndex > 0
                ? 'dark'
                : categoryIndex % 2 === 0
                  ? 'white'
                  : 'muted'
            }
            // Synchronous, see NameDialog
            onChooseName={(product) => flushSync(() => setNaming(product))}
          />
        ))}
      </div>

      <Section tone="muted">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeader title="Cum comandați din magazinul online" className="mb-7! sm:mb-9!" />
            <ol className="relative space-y-7">
              {/* The laser runs from step to step (app.css) */}
              <span
                aria-hidden="true"
                className="steps-beam absolute top-5 bottom-10 left-5 w-0.5 -translate-x-1/2 bg-gradient-to-b from-amber-400 to-orange-500"
              />
              {orderSteps.map((step, index) => (
                <li key={step.title} className="relative flex gap-4 sm:gap-5">
                  <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 font-display text-lg font-bold text-white ring-4 ring-paper"
                  >
                    {index + 1}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="text-lg leading-snug font-semibold text-zinc-900">{step.title}</h3>
                    <p className="mt-1 leading-relaxed text-zinc-600">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <OrderExample className="lg:self-center" />
        </div>
      </Section>

      <Faq items={faqItems(deadline)} tone="white" whatsappMessage={SHOP_WHATSAPP_MESSAGE} />

      <OrderTicket
        title="Vreți alt model sau un produs la comandă?"
        intro="Realizăm și modele după ideea dumneavoastră, de la piese unice la producție de serie. Oferta este gratuită."
        whatsappMessage={CUSTOM_PRODUCT_WHATSAPP_MESSAGE}
        emailSubject="Cerere ofertă - produs la comandă"
      />

      <NameDialog product={naming} onClose={() => setNaming(null)} />
      <ShopToast belowBar />
    </>
  )
}

// Small categories get three large cards per row, the Christmas one four. On
// phones the first of an odd number of products takes the full width, so no
// row is left half empty.
function CategorySection({
  category,
  first,
  tone,
  onChooseName,
}: {
  category: ShopCategory
  first: boolean
  tone: 'white' | 'muted' | 'dark'
  onChooseName: (product: ShopProduct) => void
}) {
  const categoryProducts = shopProductsIn(category.id)
  const dark = tone === 'dark'
  const large = categoryProducts.length <= 3
  const odd = categoryProducts.length % 2 === 1
  const landingWords = category.landingLabel.split(' ')
  return (
    // The pinned bar adds 3rem to the header's height that html's
    // scroll-padding already allows for.
    <Section
      id={category.id}
      tone={tone}
      className={`scroll-mt-8 [&_:is(a,button)]:scroll-mt-14 max-sm:pt-8 max-sm:pb-7 `}
    >
      <SectionHeader
        dark={dark}
        title={category.label}
        intro={categoryIntros[category.id]}
        className="mb-5! sm:mb-9!"
      />
      <ul
        className={`grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-10 ${
          large ? 'lg:gap-x-6' : 'lg:grid-cols-4'
        }`}
      >
        {categoryProducts.map((product, index) => {
          const featured = odd && index === 0
          return (
            <li key={product.slug} className={featured ? 'max-sm:col-span-2' : undefined}>
              <ShopCard
                product={product}
                dark={dark}
                featured={featured}
                eager={first && index === 0}
                sizes={cardSizes(large, featured)}
                onChooseName={onChooseName}
              />
            </li>
          )
        })}
      </ul>
      <p className="mt-6 sm:mt-10">
        <Link
          to={category.landing}
          className={`inline-block py-2.5 leading-snug ${dark ? textLinkDark : textLink}`}
        >
          {/* The arrow stays on the line of the last word. */}
          {landingWords.slice(0, -1).join(' ')}{' '}
          <span className="whitespace-nowrap">
            {landingWords.at(-1)}
            <Icon name="arrowRight" className="ml-1.5 inline h-4 w-4 align-[-2px]" />
          </span>
        </Link>
      </p>
    </Section>
  )
}

function cardSizes(large: boolean, featured: boolean) {
  // The full-width phone card is understated on purpose, as in LaserStage: the
  // 800w file is sharp enough on 3x screens and half the bytes of the 1200w.
  const phone = featured ? '66vw' : 'calc(50vw - 22px)'
  return large
    ? `(min-width: 1280px) 390px, (min-width: 640px) 31vw, ${phone}`
    : `(min-width: 1280px) 290px, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, ${phone}`
}
