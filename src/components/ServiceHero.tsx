import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import { Icon, WhatsAppIcon } from '~/components/Icon'
import { Container, textLinkDark } from '~/components/ui'
import { PHONE_DISPLAY, PHONE_HREF, whatsappHref } from '~/data/business'

// First screen of the service pages with their own form (plaques, cutting,
// engraving, letters): what it is and what it costs, a picture that works with
// the form, and the form itself. Phones: title, picture, form, then the
// introduction, so the order starts on the first screen. From lg the form is
// beside the rest.
export function ServiceHero({
  crumb,
  title,
  lead,
  aside,
  intro,
  stage,
  form,
  whatsappMessage,
}: {
  crumb: string
  title: React.ReactNode
  // The price, or what stands in for it
  lead: string
  aside: React.ReactNode
  // Text only: on phones it is drawn after the form, but read before it
  intro: React.ReactNode
  stage: React.ReactNode
  form: React.ReactNode
  whatsappMessage: string
}) {
  return (
    <section className="relative overflow-hidden bg-slate-900">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative pt-3.5 pb-9 sm:py-8 lg:py-10">
        <div className="grid gap-x-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:grid-rows-[auto_auto_1fr] xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] xl:gap-x-14">
          <div className="min-w-0">
            <nav aria-label="Cale de navigare">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-400">
                <li>
                  <Link to="/" className="-my-3 inline-block py-3 hover:text-amber-300">
                    Acasă
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">›</span>
                  <Link to="/servicii" className="-my-3 inline-block py-3 hover:text-amber-300">
                    Servicii
                  </Link>
                </li>
                <li className="flex items-center gap-2">
                  <span aria-hidden="true">›</span>
                  <span aria-current="page" className="text-zinc-200">
                    {crumb}
                  </span>
                </li>
              </ol>
            </nav>
            <h1 className="mt-2.5 text-[1.625rem] leading-[1.12] font-extrabold text-white text-balance sm:mt-3 sm:text-4xl lg:text-[2.75rem] lg:leading-[1.08]">
              {title}
            </h1>
            {/* When the second part goes on a line of its own, its dot falls
                outside the paragraph and is clipped. */}
            <p className="mt-2 overflow-x-clip text-zinc-300 sm:mt-3">
              <span className="-ml-4 flex flex-wrap items-baseline">
                <span className="pl-4 font-display text-2xl leading-tight font-bold text-amber-300 sm:text-3xl">
                  {lead}
                </span>{' '}
                <span className="relative pl-4 text-sm sm:text-base">
                  <span aria-hidden="true" className="absolute left-1.5">
                    ·
                  </span>
                  {aside}
                </span>
              </span>
            </p>
          </div>

          <p className="min-w-0 leading-relaxed text-zinc-300 max-lg:order-1 max-lg:mt-8 lg:mt-3">
            {intro}
          </p>

          <div className="mt-4 min-w-0 sm:mt-6">{stage}</div>

          <div className="mt-5 min-w-0 sm:mt-8 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:mt-0">
            {form}
            <p className="mt-4 flex flex-wrap items-center gap-x-5 text-[15px] text-zinc-300 lg:mt-5">
              Aveți o întrebare?
              <a
                href={whatsappHref(whatsappMessage)}
                target="_blank"
                rel="noopener"
                data-placement="hero"
                className={`inline-flex min-h-11 items-center gap-1.5 ${textLinkDark}`}
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                Scrieți-ne
              </a>
              <a
                href={PHONE_HREF}
                data-placement="hero"
                className={`inline-flex min-h-11 items-center gap-1.5 ${textLinkDark}`}
              >
                <Icon name="phone" className="h-4 w-4 shrink-0" />
                Sunați: {PHONE_DISPLAY}
              </a>
            </p>
          </div>
        </div>
      </Container>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-amber-500/50 to-transparent"
      />
    </section>
  )
}
