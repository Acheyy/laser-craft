// The works on /portofoliu, by category. A work sold in the shop takes its
// price and page from shop.ts.

import type { ImageName } from '~/components/ResponsiveImage'
import { PLAQUE_MIN_PRICE, SHOW_CHRISTMAS_PROMO, formatLei } from '~/data/business'
import type { ProductPath } from '~/data/products'
import { linkedShopProduct } from '~/data/shop'
import type { PlaqueModel } from '~/utils/plaque-order'

export type Work = {
  // In the page's anchors and element ids
  id: string
  title: string
  material: string
  // Only when it adds a fact the title and material don't already give
  description?: string
  image: ImageName
  alt: string
  // The shop product this piece is (slug in shop.ts)
  shopSlug?: string
  // Or the model of the plaque price list, already chosen in the order form
  plaqueModel?: PlaqueModel['id']
  // A one-off outside the usual offer, not to be ordered again. The rest are
  // asked about on WhatsApp.
  unique?: boolean
  // object-position where the frame crops the photo
  position?: string
  // A studio photo on pure white: multiplied, it takes the frame's colour
  onWhite?: boolean
  // Fitted into its frame instead of cropped: the piece reaches the edges
  whole?: boolean
  // Across two columns
  wide?: boolean
}

export type WorkCategoryId = 'placute' | 'cadouri' | 'decoratiuni' | 'globuri'

export type WorkCategory = {
  id: WorkCategoryId
  // Name in the category bar
  short: string
  title: string
  intro: string
  link: { to: ProductPath; label: string }
  seasonal?: boolean
  works: Work[]
}

const categories: WorkCategory[] = [
  {
    id: 'placute',
    short: 'Plăcuțe',
    title: 'Plăcuțe de adresă și numere de casă',
    intro: `La plăcuțele negru cu auriu, textul este decupat în placa neagră, iar auriul din spate se vede prin el. Patru mărimi, de la ${formatLei(PLAQUE_MIN_PRICE)}.`,
    link: { to: '/placute-adresa', label: 'Prețuri plăcuțe de adresă' },
    // Phones: the first across both columns, the rest in pairs. From lg the
    // last one, a tall photo, is the right column.
    works: [
      {
        id: 'strada-gloriei',
        title: 'Plăcuță de adresă, Str. Gloriei 1',
        description: 'Pictogramă de casă și text auriu, montaj cu distanțiere.',
        material: 'Plexiglas negru și auriu',
        image: '/img/products/placuta-adresa-plexiglas-negru-auriu-3',
        alt: 'Plăcuță de adresă din plexiglas negru lucios cu pictogramă de casă și text auriu',
        plaqueModel: 'casa',
      },
      {
        id: 'strada-zorilor',
        title: 'Plăcuță de adresă, Str. Zorilor 35',
        description: 'Cifre aurii, montaj cu distanțiere inox.',
        material: 'Plexiglas negru și auriu',
        image: '/img/products/placuta-adresa-plexiglas-negru-auriu-1',
        alt: 'Plăcuță de adresă din plexiglas negru cu litere și cifre aurii, prinsă cu distanțiere din inox',
        plaqueModel: 'inox',
        onWhite: true,
        whole: true,
      },
      {
        id: 'strada-sadoveanu',
        title: 'Plăcuță de adresă, Str. Mihail Sadoveanu 31G',
        description: 'Proiect unicat, în afara ofertei standard: pictograma casei și textul, decupate laser.',
        material: 'Oțel vopsit mat',
        image: '/img/products/placuta-adresa-metal-decupat',
        alt: 'Plăcuță de adresă din oțel vopsit negru mat, decupată laser, cu siluetă de casă și text personalizat',
        unique: true,
      },
      {
        id: 'strada-caisului',
        title: 'Plăcuță de adresă, Str. Caisului 36',
        description: 'Format orizontal, cu distanțiere aurii.',
        material: 'Plexiglas negru și auriu',
        image: '/img/products/placuta-adresa-plexiglas-negru-auriu-2',
        alt: 'Plăcuță de adresă orizontală din plexiglas negru lucios cu cifre aurii și distanțiere aurii',
        plaqueModel: 'auriu',
        position: '50% 85%',
        onWhite: true,
      },
      {
        id: 'numar-model-floral',
        title: 'Număr de casă cu model floral',
        description: 'Cifrele sunt decupate într-o bandă de plexiglas.',
        material: 'Plexiglas negru',
        image: '/img/products/numar-casa-plexiglas-negru-model-floral',
        alt: 'Număr de casă 32 din plexiglas negru, cu cifre decupate și model floral tăiat laser',
      },
    ],
  },
  {
    id: 'cadouri',
    short: 'Cadouri',
    title: 'Cadouri personalizate',
    intro: 'Brelocuri cu nume, decor cu suport și obiecte gravate, din plexiglas colorat.',
    link: { to: '/cadouri-personalizate', label: 'Brelocuri și cadouri cu nume' },
    works: [
      {
        id: 'breloc-jonut',
        title: 'Breloc cu nume pe 2 straturi, „Jonut”',
        material: 'Plexiglas alb și roz',
        image: '/img/products/breloc-nume-plexiglas-doua-straturi',
        shopSlug: 'breloc-cu-nume',
        alt: 'Breloc cu numele „Jonut” din plexiglas pe două straturi, cu litere albe aplicate pe fundal roz',
        position: '50% 52%',
        wide: true,
      },
      {
        id: 'mama-si-copil',
        title: 'Decor mamă și copil',
        description: 'Pe suport, în două culori, cu trandafiri gravați.',
        material: 'Plexiglas magenta și galben',
        image: '/img/products/decor-mama-si-copil-plexiglas-cu-suport',
        shopSlug: 'decor-mama-si-copil',
        alt: 'Decor din plexiglas magenta și galben cu siluetele unei mame și ale unui copil cu balon, pe suport',
        position: '50% 72%',
      },
      {
        id: 'icoana',
        title: 'Icoană decorativă',
        material: 'Plexiglas negru și alb',
        image: '/img/products/icoana-isus-plexiglas-negru-cu-suport',
        shopSlug: 'icoana-decorativa',
        alt: 'Icoană decorativă cu chipul lui Isus din plexiglas negru decupat laser pe fundal alb, cu suport pentru masă sau raft',
        position: '50% 66%',
      },
      // Sold as a keychain (the owner's price list), so here and not with
      // the Christmas ornaments
      {
        id: 'inima-geometrica',
        title: 'Breloc inimă geometrică',
        material: 'Plexiglas roz',
        image: '/img/products/ornament-craciun-inima-geometrica-roz',
        shopSlug: 'breloc-inima-geometrica',
        alt: 'Breloc inimă geometrică din plexiglas roz tăiat laser, agățat cu o panglică roșie',
        position: '50% 62%',
      },
      {
        id: 'pisicuta-inger',
        title: 'Pisicuță-înger',
        material: 'Plexiglas roz',
        image: '/img/products/ornament-pisica-inger-plexiglas-roz',
        alt: 'Pisicuță-înger din plexiglas roz, așezată pe un nor, cu aureolă, aripi și detalii conturate în negru',
        position: '50% 52%',
      },
      {
        id: 'love-pisici',
        title: 'Decor „LOVE” cu pisici',
        material: 'Plexiglas roz',
        image: '/img/products/decor-love-pisici-plexiglas-roz',
        shopSlug: 'decor-love-pisici',
        alt: 'Decor „LOVE” din plexiglas roz tăiat laser, cu siluete de pisici integrate în litere',
        position: '50% 49%',
        wide: true,
      },
      {
        id: 'os-caine',
        title: 'Os pentru iubitorii de câini',
        material: 'Plexiglas roz',
        image: '/img/products/ornament-os-caine-plexiglas-roz',
        shopSlug: 'breloc-os-caine',
        alt: 'Os din plexiglas roz cu orificiu în formă de inimă, agățat cu o panglică roșie',
        position: '50% 78%',
      },
      {
        id: 'breloc-gravat',
        title: 'Breloc gravat cu mesaj',
        material: 'Plexiglas negru',
        image: '/img/products/breloc-gravat-mesaj-personalizat',
        alt: 'Breloc rotund din plexiglas negru gravat laser cu mesajul „you are INDISPENSABLE” și un personaj zâmbitor',
        position: '50% 40%',
      },
    ],
  },
  {
    id: 'decoratiuni',
    short: 'Litere',
    title: 'Litere volumetrice și decorațiuni',
    intro: 'Nume și inscripții din plexiglas alb, montate pe panouri pentru un eveniment.',
    link: { to: '/litere-volumetrice', label: 'Litere volumetrice pentru evenimente' },
    works: [
      {
        id: 'nunta-de-proba',
        title: 'Litere volumetrice, „Nuntă de probă”',
        material: 'Plexiglas alb',
        image: '/img/products/litere-volumetrice-decor-eveniment-2',
        alt: 'Litere 3D din plexiglas alb „Nuntă de probă” tăiate laser, montate pe panou crem, cu flori albe în prim-plan',
      },
      {
        id: 'roselle',
        title: 'Decor de eveniment, Roselle',
        description: 'Litere montate volumetric pe panouri arcuite.',
        material: 'Plexiglas alb',
        image: '/img/products/litere-volumetrice-decor-eveniment-1',
        alt: 'Panouri arcuite cu litere volumetrice din plexiglas alb „Nuntă de probă” și „Roselle”, lângă un aranjament floral',
      },
    ],
  },
  {
    id: 'globuri',
    short: 'Crăciun',
    title: 'Globuri și ornamente de Crăciun',
    intro: 'Din plexiglas colorat și din lemn. La modelele cu nume, numele este inclus în preț.',
    link: {
      to: '/globuri-craciun-personalizate',
      label: 'Globuri de Crăciun personalizate',
    },
    seasonal: true,
    works: [
      {
        id: 'glob-cristina',
        title: 'Glob cu nume, „Cristina”',
        material: 'Plexiglas roșu',
        image: '/img/products/glob-craciun-cu-nume-personalizat',
        shopSlug: 'glob-craciun-cu-nume',
        alt: 'Glob de Crăciun personalizat din plexiglas roșu cu numele „Cristina”, Moș Crăciun în sanie cu reni și fulgi de nea, tăiat laser',
      },
      {
        id: 'glob-craiova-26',
        title: 'Glob „Craiova 26”',
        material: 'Plexiglas verde',
        image: '/img/products/glob-craciun-personalizat-craiova',
        shopSlug: 'glob-craciun-craiova',
        alt: 'Glob de Crăciun din plexiglas verde personalizat cu textul „Craiova 26”, cu sanie, reni și fulgi de nea decupați laser',
      },
      {
        id: 'glob-lemn-nicolas',
        title: 'Glob din lemn cu nume, „Nicolas”',
        description: 'Numele și desenul, gravate laser.',
        material: 'Lemn baițuit',
        image: '/img/products/glob-craciun-lemn-nume-nicolas',
        shopSlug: 'glob-craciun-lemn-cu-nume',
        alt: 'Glob de Crăciun rotund din lemn baițuit, gravat laser cu numele „Nicolas”, un om de zăpadă cu joben și mătură, o căsuță cu horn și fulgi de nea',
      },
      {
        id: 'glob-lemn-craiova',
        title: 'Glob din lemn, „Craiova”',
        description: 'Brad cu model dantelat, tăiat laser.',
        material: 'Placaj de lemn',
        image: '/img/products/glob-craciun-lemn-craiova-brad',
        shopSlug: 'glob-craciun-lemn-craiova',
        alt: 'Glob de Crăciun din placaj de lemn natur tăiat laser, cu textul „Craiova”, un brad cu model dantelat de fulgi de nea și două stele',
      },
      {
        id: 'glob-lemn-ren',
        title: 'Glob din lemn cu nume, „Cristina”',
        description: 'Numele și puiuțul de ren, gravate laser.',
        material: 'Lemn baițuit',
        image: '/img/products/glob-craciun-lemn-nume-cristina-ren',
        shopSlug: 'glob-craciun-lemn-cu-nume-si-ren',
        alt: 'Glob de Crăciun rotund din lemn baițuit, gravat laser cu numele „Cristina” și un puiuț de ren cu ochi mari, cu o fundă și o floricică în coarne',
      },
      {
        id: 'glob-lemn-straturi',
        title: 'Glob din lemn, „Crăciun Fericit!”',
        description: 'Pe straturi: cer pictat, sanie aplicată în relief.',
        material: 'Lemn baițuit și pictat',
        image: '/img/products/glob-craciun-lemn-straturi-craciun-fericit',
        shopSlug: 'glob-craciun-fericit-lemn-pictat',
        alt: 'Glob de Crăciun din lemn baițuit pe straturi, cu brazi decupați laser peste un cer albastru pictat cu lună și fulgi de nea, sania lui Moș Crăciun cu reni aplicată în relief argintiu și urarea gravată „Crăciun Fericit!”',
      },
      {
        id: 'glob-sat-de-iarna',
        title: 'Glob cu sat de iarnă',
        material: 'Plexiglas negru',
        image: '/img/products/glob-craciun-plexiglas-negru-sat-iarna',
        shopSlug: 'glob-craciun-sat-de-iarna',
        alt: 'Glob de Crăciun din plexiglas negru cu sat de iarnă decupat laser: case, biserică, brazi și stea în vârf',
      },
      {
        id: 'glob-sanie-ren',
        title: 'Glob cu sanie și ren',
        material: 'Plexiglas verde',
        image: '/img/products/glob-craciun-sanie-reni-plexiglas-verde',
        shopSlug: 'glob-craciun-sanie-si-ren',
        alt: 'Glob de Crăciun din plexiglas verde cu Moș Crăciun în sanie trasă de un ren, stele și brazi decupați laser',
      },
      {
        id: 'bastoane',
        title: 'Bastoane de Crăciun',
        material: 'Plexiglas roșu',
        image: '/img/products/ornament-craciun-bastoane-rosii',
        shopSlug: 'bastoane-de-craciun',
        alt: 'Ornament de Crăciun din plexiglas roșu cu două bastoane legate cu fundă și fulgi de nea decupați laser',
      },
      {
        id: 'fulg-de-nea',
        title: 'Fulg de nea',
        material: 'Plexiglas alb',
        image: '/img/products/ornament-craciun-fulg-de-nea-alb',
        shopSlug: 'fulg-de-nea',
        alt: 'Ornament fulg de nea din plexiglas alb tăiat laser, cu orificiu pentru agățare în brad',
      },
      {
        id: 'spiridus',
        title: 'Spiriduș pe lună',
        material: 'Plexiglas verde',
        image: '/img/products/ornament-craciun-spiridus-luna',
        shopSlug: 'spiridus-pe-luna',
        alt: 'Ornament de Crăciun din plexiglas verde cu un spiriduș pe o semilună și stele decupate laser',
      },
      {
        id: 'glob-craciun-fericit',
        title: 'Glob „Crăciun Fericit”',
        material: 'Plexiglas verde',
        image: '/img/products/glob-craciun-fericit-plexiglas-verde',
        shopSlug: 'glob-craciun-fericit',
        alt: 'Ornament rotund de Crăciun din plexiglas verde cu textul „Crăciun Fericit” și fulgi de nea, tăiat laser',
      },
    ],
  },
]

// Christmas ornaments go first while the promo is on and last for the rest of
// the year (same rule as the menu).
export const workCategories: WorkCategory[] = SHOW_CHRISTMAS_PROMO
  ? [...categories.filter((c) => c.seasonal), ...categories.filter((c) => !c.seasonal)]
  : [...categories.filter((c) => !c.seasonal), ...categories.filter((c) => c.seasonal)]

export type WorkEntry = Work & {
  category: WorkCategory
  shop: ReturnType<typeof linkedShopProduct>
}

// All of them in page order, for the photo viewer
export const workEntries: WorkEntry[] = workCategories.flatMap((category) =>
  category.works.map((work) => ({
    ...work,
    category,
    shop: linkedShopProduct(work.shopSlug),
  })),
)

export const worksIn = (id: WorkCategoryId) =>
  workEntries.filter((work) => work.category.id === id)

// Names the work, so the reply can start from it. Quotes inside the title
// become «…», the Romanian quote within a quote.
export function workRequest(work: Work) {
  const title = work.title.replace(/„([^”]*)”/g, '«$1»')
  return `Bună ziua! Am văzut în portofoliu lucrarea „${title}” și aș dori o ofertă pentru una asemănătoare.`
}
