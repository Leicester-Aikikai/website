import { events } from '../data/events.js'
import { weeklyClass } from '../data/classes.js'
import { classDetailsForDate } from './classes.js'
import { eventDateIso, getEventUrl } from './events.js'

export function getCalendarMonth(month, { courses = events, overrides, external = [] } = {}) {
  const year = month.getUTCFullYear()
  const monthIndex = month.getUTCMonth()
  const dayCount = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate()
  const days = Array.from({ length: dayCount }, (_, index) => {
    const number = index + 1
    const day = new Date(Date.UTC(year, monthIndex, number))
    const date = day.toISOString().slice(0, 10)
    const weekday = day.getUTCDay()
    const entries = []
    if (weekday === weeklyClass.weekday) {
      const session = classDetailsForDate(date, overrides)
      entries.push({ ...session, kind: 'class', title: 'Friday class', to: '/classes' })
    }
    return { date, number, weekday, entries }
  })

  for (const event of courses) {
    const date = eventDateIso(event.date)
    if (date < days[0].date || date > days[dayCount - 1].date) continue
    const { entries } = days[Number(date.slice(-2)) - 1]
    entries.push({ kind: 'course', title: event.title, ...event.time, to: getEventUrl(event) })
  }
  for (const { date, entries } of days) {
    for (const event of external) {
      if (date < event.startDate || date > event.endDate) continue
      entries.push({ ...event, kind: 'external', ...event.dailyTimes?.[date] })
    }
    entries.sort((a, b) => (a.start || '').localeCompare(b.start || ''))
  }
  return days
}
