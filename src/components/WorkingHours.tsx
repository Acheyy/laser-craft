import type * as React from 'react'
import { useEffect, useState } from 'react'
import { openingHours } from '~/data/business'

const minutesOf = (time: string) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}
const FROM = Math.min(...openingHours.map((row) => minutesOf(row.opens)))
const TO = Math.max(...openingHours.map((row) => minutesOf(row.closes)))
const percent = (minutes: number) => ((minutes - FROM) / (TO - FROM)) * 100

const rows: Array<{
  label: string
  days: readonly string[]
  hours?: { opens: string; closes: string }
}> = [
  ...openingHours.map((row) => ({ label: row.label, days: row.days, hours: row })),
  { label: 'Duminică', days: ['Sunday'] },
]

type Now = { day: string; minutes: number }

// Built from parts because locale formats change between ICU versions
function nowInRomania(): Now {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Bucharest',
    hourCycle: 'h23',
    weekday: 'long',
    hour: 'numeric',
    minute: 'numeric',
  }).formatToParts(new Date())
  const part = (type: string) => parts.find((p) => p.type === type)!.value
  return { day: part('weekday'), minutes: Number(part('hour')) * 60 + Number(part('minute')) }
}

// The hours as slots cut to one time scale through a black sheet, gold behind,
// like the plaque above them. In the browser today's row is marked, and a
// laser line stands on its scale at the present time in Romania: a clock, also
// outside the hours of the day. It never says "open": the hours for public
// holidays are not published.
export function WorkingHours({ className = '' }: { className?: string }) {
  const [now, setNow] = useState<Now | null>(null)
  useEffect(() => {
    const update = () => setNow(nowInRomania())
    update()
    const timer = setInterval(update, 30_000)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  return (
    <div
      className={`hours-plate relative rounded-md px-4 pt-3 pb-3.5 text-white sm:p-6 ${className}`}
      style={{ '--hours': (TO - FROM) / 60 } as React.CSSProperties}
    >
      <h2 className="text-lg leading-tight font-bold sm:text-2xl">Program de lucru</h2>
      <dl className="hours-rows mt-1.5 gap-x-3 text-[0.9375rem] sm:mt-3 sm:gap-x-5 sm:text-base">
        {rows.map((row, index) => {
          const today = !!now && row.days.includes(now.day)
          const { hours } = row
          return (
            <div key={row.label} className="hours-row min-h-7.5 items-center gap-x-3 sm:min-h-11">
              <dt className={today ? 'font-semibold text-amber-300' : ''}>
                {row.label}
                {today && <span className="sr-only"> (azi)</span>}
              </dt>{' '}
              <dd
                className={`order-1 ml-auto whitespace-nowrap tabular-nums ${
                  hours ? 'font-semibold text-[#f6dda0]' : 'text-zinc-300'
                }`}
              >
                {hours ? (
                  <>
                    <time>{hours.opens}</time>–<time>{hours.closes}</time>
                  </>
                ) : (
                  'Închis'
                )}
              </dd>
              <dd aria-hidden="true" className="hours-track relative h-3">
                {hours && (
                  <span
                    className="hours-slot absolute inset-y-0"
                    style={
                      {
                        left: `${percent(minutesOf(hours.opens))}%`,
                        right: `${100 - percent(minutesOf(hours.closes))}%`,
                        '--row': index,
                      } as React.CSSProperties
                    }
                  />
                )}
                {today && now.minutes >= FROM && now.minutes <= TO && (
                  <span
                    className="hours-now absolute -inset-y-1 w-0.5"
                    style={{ left: `${percent(now.minutes)}%` }}
                  />
                )}
              </dd>
            </div>
          )
        })}
      </dl>
    </div>
  )
}
