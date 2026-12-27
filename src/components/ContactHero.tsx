import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import { CopyEmail, WhatsAppQr } from '~/components/Contact'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { WorkingHours } from '~/components/WorkingHours'
import { Container, buttonClass } from '~/components/ui'
import { PHONE_DISPLAY, PHONE_HREF, RESPONSE_TIME, whatsappHref } from '~/data/business'

// First screen of /contact: a lit wall with the workshop's own plaque, which
// carries the phone number where the house number goes. On a phone the number,
// the three ways to write or call and the hours are all on the first screen.
export function ContactHero({
  title,
  summary,
  emailSubject,
  emailBody,
}: {
  title: string
  summary: React.ReactNode
  emailSubject: string
  emailBody: string
}) {
  const button = 'min-h-14! px-3! sm:px-4!'
  return (
    <section className="contact-wall relative overflow-clip">
      <div aria-hidden="true" className="contact-sun pointer-events-none absolute" />
      <Container className="relative pt-3.5 pb-10 sm:py-10 lg:pt-14 lg:pb-20">
        {/* Phones: title, plaque, buttons, hours, then the summary, which is
            read right after the title. */}
        <div className="flex flex-col side:grid side:grid-cols-2 side:gap-x-6 lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-14 xl:gap-x-20">
          <div className="min-w-0 max-lg:contents">
            <div className="side:col-span-2">
              <nav aria-label="Cale de navigare">
                <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-700">
                  <li>
                    <Link to="/" className="-my-3 inline-block py-3 hover:text-zinc-950 hover:underline">
                      Acasă
                    </Link>
                  </li>
                  <li className="flex items-center gap-2">
                    <span aria-hidden="true">›</span>
                    <span aria-current="page" className="font-medium text-zinc-950">
                      Contact
                    </span>
                  </li>
                </ol>
              </nav>
              <h1 className="mt-2 text-[1.625rem] leading-[1.12] font-extrabold text-zinc-950 text-balance sm:mt-3 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08] xl:text-5xl xl:leading-[1.06]">
                {title}
              </h1>
            </div>
            <p className="max-w-2xl leading-relaxed text-zinc-800 max-lg:order-4 max-lg:mt-7 side:col-span-2 sm:text-lg lg:mt-5">
              {summary}
            </p>
            <div
              data-hero-actions
              data-placement="contact-page"
              className="w-full max-lg:order-2 max-lg:mt-6 side:mt-3.5 lg:mt-7"
            >
              <h2 className="mb-3 font-sans text-lg font-semibold text-zinc-950 max-lg:sr-only">
                Cum ne puteți contacta
              </h2>
              {/* Under each other where the labels don't fit side by side */}
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-2.5 sm:grid-cols-[repeat(auto-fit,minmax(min(100%,15rem),1fr))]">
                <a
                  href={whatsappHref()}
                  target="_blank"
                  rel="noopener"
                  className={buttonClass('primary', 'md', button)}
                >
                  <WhatsAppIcon className="h-5 w-5 shrink-0" />
                  <span>
                    <span className="max-sm:sr-only">Scrieți-ne pe </span>WhatsApp
                  </span>
                </a>
                <a href={PHONE_HREF} className={buttonClass('dark', 'md', button)}>
                  <Icon name="phone" className="h-5 w-5 shrink-0" />
                  <span>
                    Sunați<span className="max-sm:sr-only">: {PHONE_DISPLAY}</span>
                  </span>
                </a>
              </div>
              <div className="mt-2.5">
                <CopyEmail subject={emailSubject} body={emailBody} dark={false} />
              </div>
              <p className="mt-2.5 text-sm font-medium text-zinc-800">{RESPONSE_TIME}</p>
            </div>
          </div>

          <div className="min-w-0 max-lg:contents">
            {/* The same call as the button, for whoever taps the number: left
                out of the Tab order and for screen readers. */}
            <a
              href={PHONE_HREF}
              tabIndex={-1}
              aria-hidden="true"
              data-placement="contact-plaque"
              className="contact-plaque relative block w-full max-lg:order-1 max-lg:mt-3.5 side:self-start"
            >
              <PhonePlaque />
            </a>
            <div className="flex w-full gap-6 max-lg:order-3 max-lg:mt-3.5 side:col-span-2 lg:mt-9 lg:max-xl:flex-col">
              <WorkingHours className="min-w-0 flex-1" />
              <WhatsAppQr plate />
            </div>
          </div>
        </div>
      </Container>
    </section>
  )
}

// Drawn like the workshop's two-layer plaques: the text is cut through the
// black sheet, and the gold one shows behind it, under the shadow of the cut
// edge. Live text, so the number has one source (business.ts), written once so
// that the page's text doesn't repeat it; textLength keeps it inside the plate
// while the font is still loading.
function PhonePlaque() {
  return (
    <>
      <span aria-hidden="true" className="contact-plaque-shadow absolute inset-0" />
      <svg
        viewBox="0 0 1200 440"
        aria-hidden="true"
        className="relative block h-auto w-full overflow-hidden rounded-[0.4vw] lg:rounded"
      >
        <defs>
          <linearGradient id="cp-black" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#2f3440" />
            <stop offset="0.55" stopColor="#1c202a" />
            <stop offset="1" stopColor="#262b36" />
          </linearGradient>
          <linearGradient id="cp-gold" gradientUnits="userSpaceOnUse" x1="120" y1="60" x2="1080" y2="380">
            <stop stopColor="#d9ac58" />
            <stop offset="0.28" stopColor="#f6dda0" />
            <stop offset="0.52" stopColor="#d3a350" />
            <stop offset="0.76" stopColor="#f8e2aa" />
            <stop offset="1" stopColor="#cf9f4b" />
          </linearGradient>
          <linearGradient id="cp-steel" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#ffffff" />
            <stop offset="0.5" stopColor="#a3a9b3" />
            <stop offset="1" stopColor="#eceef1" />
          </linearGradient>
          {/* All of it on the text itself: a <use> doesn't inherit from here */}
          <text
            id="cp-phone"
            x="600"
            y="214"
            fontSize="156"
            textLength="968"
            textAnchor="middle"
            className="font-display font-bold"
          >
            {PHONE_DISPLAY}
          </text>{' '}
          <text
            id="cp-town"
            x="600"
            y="374"
            fontSize="86"
            textAnchor="middle"
            className="font-display font-bold"
          >
            Craiova, jud. Dolj
          </text>
        </defs>
        <rect width="1200" height="440" fill="url(#cp-black)" />
        <CutText id="cp-phone" size={156} />
        <rect x="116" y="275" width="968" height="7" fill="#05060a" />
        <rect x="119" y="278" width="965" height="6" fill="url(#cp-gold)" />
        <CutText id="cp-town" size={86} />
        {[56, 1144].map((x) => (
          <g key={x}>
            <circle cx={x + 5} cy="207" r="25" fill="#000" opacity="0.55" />
            <circle cx={x} cy="200" r="25" fill="url(#cp-steel)" />
            <circle cx={x} cy="200" r="25" fill="none" stroke="#6b7280" strokeOpacity="0.5" />
          </g>
        ))}
        <path className="contact-gloss" d="M330 0h170L340 440H170z" fill="#fff" fillOpacity="0.07" />
      </svg>
    </>
  )
}

// Three layers of the same line, from the top left: the edge of the cut, its
// lit part and the gold behind.
function CutText({ id, size }: { id: string; size: number }) {
  return (
    <>
      <use href={`#${id}`} x={-size * 0.045} y={-size * 0.05} fill="#030408" />
      <use href={`#${id}`} x={-size * 0.02} y={-size * 0.022} fill="#6d4c1e" />
      <use href={`#${id}`} fill="url(#cp-gold)" />
    </>
  )
}
