import { Link } from '@tanstack/react-router'
import type * as React from 'react'
import {
  ContactActions,
  ContactFacts,
  CopyEmail,
  WhatsAppQr,
  defaultOrderChecklist,
} from '~/components/Contact'
import { Icon } from '~/components/Icon'
import { Container, textLinkDark } from '~/components/ui'

// Closing block of the redesigned pages (home, /magazin). Same content, id
// and analytics placement as OrderBlock, but the action leads: heading and
// buttons first, and the checklist as a paper job ticket beside them.
export function OrderTicket({
  title = 'Cereți o ofertă gratuită',
  intro = 'Vă răspundem cu prețul și termenul de execuție.',
  whatsappMessage,
  emailSubject,
}: {
  title?: React.ReactNode
  intro?: React.ReactNode
  whatsappMessage?: string
  emailSubject?: string
}) {
  return (
    <section
      id="comanda"
      data-placement="order-block"
      className="relative overflow-hidden bg-slate-900 py-14 sm:py-20 lg:py-24"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-cutbed" />
      <Container className="relative">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-20">
          <div className="min-w-0">
            <h2 className="text-4xl leading-[1.08] font-bold text-white text-balance sm:text-5xl lg:text-6xl lg:leading-[1.05]">
              {title}
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-zinc-300">
              {intro}
            </p>
            <ContactActions message={whatsappMessage} size="lg" stacked className="mt-7 max-w-md" />
            <div className="mt-3 max-w-md">
              <CopyEmail subject={emailSubject} />
            </div>
            <ContactFacts className="mt-7 max-w-lg" />
            <p className="mt-3">
              <Link to="/contact" className={`inline-block py-3 text-[15px] ${textLinkDark}`}>
                Toate datele de contact
              </Link>
            </p>
          </div>

          <div className="min-w-0 lg:self-center">
            <div className="relative">
              {/* The sheet the ticket was cut from, one kerf away */}
              <div
                aria-hidden="true"
                className="absolute inset-0 translate-x-2 translate-y-2 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 sm:translate-x-3 sm:translate-y-3"
              />
              <div className="relative rounded-2xl bg-paper p-6 text-zinc-900 sm:p-9">
                <h3 className="font-display text-2xl leading-tight font-bold sm:text-3xl">
                  Ce ne trimiteți pentru ofertă
                </h3>
                <ul className="mt-5 divide-y divide-paper-line border-t border-paper-line sm:mt-6">
                  {defaultOrderChecklist.map((item) => (
                    <li key={item} className="flex gap-3 py-4 text-base leading-snug sm:text-lg">
                      <Icon
                        name="check"
                        strokeWidth={2.25}
                        className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <WhatsAppQr className="mt-5 bg-white ring-1 ring-inset ring-paper-line" />
              </div>
            </div>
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
