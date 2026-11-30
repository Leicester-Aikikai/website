import test from 'node:test'
import assert from 'node:assert/strict'
import { getCalendarMonth } from '../src/utils/calendar.js'

test('keeps leap day and places weekly classes on the correct Fridays', () => {
  const days = getCalendarMonth(new Date('2028-02-01T00:00Z'), { courses: [], overrides: {} })
  assert.equal(days.length, 29)
  assert.equal(days.at(-1).date, '2028-02-29')
  assert.deepEqual(days.filter(day => day.entries.length).map(day => day.number), [4, 11, 18, 25])
})

test('shows a course and an adjusted Friday class in time order and keeps cancellation notices', () => {
  const courses = [{ date: '04.12.2026', title: 'Winter course', time: { start: '11:00', end: '16:00' } }]
  const overrides = {
    '2026-12-04': { start: '18:00', end: '20:00' },
    '2026-12-11': { cancelled: true, message: 'Venue closed.' }
  }
  const days = getCalendarMonth(new Date('2026-12-01T00:00Z'), { courses, overrides })
  const [course, earlyClass] = days[3].entries
  assert.equal(course.to, '/events/2026-12-04/winter-course')
  assert.equal(earlyClass.changed, true)
  assert.deepEqual([earlyClass.to, earlyClass.start, earlyClass.end], ['/classes', '18:00', '20:00'])
  const [cancelled] = days[10].entries
  assert.equal(cancelled.cancelled, true)
  assert.equal(cancelled.message, 'Venue closed.')
  const [following] = days[17].entries
  assert.equal(following.changed, false)
  assert.deepEqual([following.cancelled, following.start, following.end], [false, '19:00', '21:00'])
})

test('includes external events on each scheduled day across months and preserves Friday classes when hidden', () => {
  const external = [{
    id: 'spring-seminar', title: 'Spring seminar', startDate: '2027-04-30', endDate: '2027-05-02',
    dailyTimes: { '2027-05-02': { start: '10:00', end: '13:00' } }
  }]
  const april = new Date('2027-04-01T00:00Z')
  const may = new Date('2027-05-01T00:00Z')
  const aprilDays = getCalendarMonth(april, { courses: [], external })
  assert.deepEqual(aprilDays[29].entries.map(entry => entry.kind), ['external', 'class'])
  assert.deepEqual(getCalendarMonth(april, { courses: [] })[29].entries.map(entry => entry.kind), ['class'])
  const seminarDays = getCalendarMonth(may, { courses: [], external }).filter(day => day.entries.some(entry => entry.kind === 'external'))
  assert.deepEqual(seminarDays.map(day => day.date), ['2027-05-01', '2027-05-02'])
  assert.equal(seminarDays[0].entries[0].start, undefined)
  assert.equal(seminarDays[1].entries[0].start, '10:00')
})
