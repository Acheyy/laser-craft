import { Link } from '@tanstack/react-router'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { LaserStage } from '~/components/LaserStage'
import { Highlight } from '~/components/PageHero'
import { Container, buttonClass } from '~/components/ui'
import {
  ACRYLIC_PRICE_PER_CM2,
  PHONE_DISPLAY,
  PHONE_HREF,
  PLAQUE_MIN_PRICE,
  formatLei,
  whatsappHref,
} from '~/data/business'

const trust: Array<{ value: string; label: string }> = [
  { value: '10+\u00a0ani', label: 'de experiență' },
  { value: '2000+', label: 'proiecte realizate' },
  { value: '99%', label: 'clienți mulțumiți' },
  { value: 'de\u00a0la\u00a024\u00a0h', label: 'execuție urgentă' },
]

// The H1 and the intro are never animated: they are the largest text on the
// first screen, and must be readable from the first paint.
export function Hero() {
  return (
    <section className="relative overflow-hidden bg-slate-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />

      <Container className="relative pt-7 pb-8 [@media(max-height:500px)]:pt-6! sm:pt-12 sm:pb-12 lg:pt-14 lg:pb-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,34rem)] lg:items-center lg:gap-12 xl:gap-16">
          <div className="min-w-0">
            {/* Leading 1.04–1.08 keeps the ș/ț commas clear of the next line. */}
            <h1 className="text-[2.125rem] leading-[1.08] font-extrabold text-white text-balance [@media(max-height:500px)]:text-[2.5rem]! sm:text-6xl sm:leading-[1.05] lg:text-[3.5rem] xl:text-[4.5rem] xl:leading-[1.03]">
              Tăiere și gravură <Highlight>laser</Highlight> în Craiova
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-300 sm:mt-6 sm:text-lg">
              Plăcuțe de adresă{' '}
              <strong className="font-semibold text-white">
                de la {formatLei(PLAQUE_MIN_PRICE)}
              </strong>
              , tăiere plexiglas la{' '}
              <strong className="font-semibold text-white">
                {formatLei(ACRYLIC_PRICE_PER_CM2)}/cm²
              </strong>
              {/* Phones: the tiles right below name the rest, and the photo
                  stays on the first screen. */}
              <span className="max-sm:hidden">
                , litere volumetrice, globuri și cadouri personalizate, gravură pe lemn, sticlă și
                piele
              </span>
              . Ofertă gratuită, livrare prin curier în toată România.
            </p>

            {/* Phones: WhatsApp across, then two equal buttons. */}
            <div
              data-placement="hero"
              className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-wrap sm:items-center sm:gap-3"
            >
              <a
                href={whatsappHref()}
                target="_blank"
                rel="noopener"
                className={buttonClass('primary', 'md', 'col-span-2 sm:min-h-14 sm:px-6')}
              >
                <WhatsAppIcon className="w-5 h-5" />
                Scrieți-ne pe WhatsApp
              </a>
              <a href={PHONE_HREF} className={buttonClass('outlineDark', 'md', 'px-3! sm:min-h-14 sm:px-6!')}>
                <Icon name="phone" className="w-5 h-5" />
                <span>
                  Sunați<span className="max-sm:sr-only">: {PHONE_DISPLAY}</span>
                </span>
              </a>
              <Link
                to="/servicii"
                hash="preturi"
                className={buttonClass(
                  'outlineDark',
                  'md',
                  'px-3! max-[339px]:text-sm sm:min-h-11 sm:border-transparent sm:px-0! sm:text-amber-300 sm:hover:border-transparent sm:hover:bg-transparent sm:hover:text-amber-200 sm:max-lg:ml-3',
                )}
              >
                Vedeți prețurile
                <Icon name="arrowRight" className="w-4 h-4 max-sm:hidden" />
              </Link>
            </div>
          </div>

          <LaserStage />
        </div>

        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-5 border-t border-white/10 pt-6 sm:mt-10 sm:grid-cols-4 sm:gap-x-8 sm:pt-8">
          {trust.map((item) => (
            <li key={item.label} className="text-sm text-zinc-400 sm:text-base">
              <strong className="block font-display text-2xl leading-tight font-bold text-white sm:text-3xl">
                {item.value}
              </strong>{' '}
              {item.label}
            </li>
          ))}
        </ul>
      </Container>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
      />
    </section>
  )
}
