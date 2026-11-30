<script setup>
import { computed, ref } from 'vue'
import { externalEvents } from '../data/events.js'
import { getCalendarMonth } from '../utils/calendar.js'
import { formatTime, londonDateIso } from '../utils/events.js'

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const monthFormatter = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' })
const dateFormatter = new Intl.DateTimeFormat('en-GB', { dateStyle: 'full', timeZone: 'UTC' })
const today = ref(londonDateIso())
const month = ref(firstOfMonth(today.value))
const showExternal = ref(true)
const days = computed(() => getCalendarMonth(month.value, { external: showExternal.value ? externalEvents : [] }))
const firstColumn = computed(() => (days.value[0].weekday + 6) % 7)

function firstOfMonth(date) {
  return new Date(date.slice(0, 7) + '-01T00:00:00Z')
}

function moveMonth(offset) {
  month.value = new Date(Date.UTC(month.value.getUTCFullYear(), month.value.getUTCMonth() + offset, 1))
}

function showToday() {
  today.value = londonDateIso()
  month.value = firstOfMonth(today.value)
}
</script>

<template>
  <section aria-labelledby="calendar-month">
    <div class="calendar-toolbar">
      <h2 id="calendar-month" aria-live="polite" aria-atomic="true">{{ monthFormatter.format(month) }}</h2>
      <div class="calendar-controls" role="group" aria-label="Calendar navigation">
        <button type="button" class="btn btn-outline-dark" aria-label="Previous month" @click="moveMonth(-1)">
          <span aria-hidden="true">‹</span> Previous
        </button>
        <button type="button" class="btn btn-outline-dark" @click="showToday">Today</button>
        <button type="button" class="btn btn-outline-dark" aria-label="Next month" @click="moveMonth(1)">
          Next <span aria-hidden="true">›</span>
        </button>
      </div>
    </div>
    <label class="calendar-filter">
      <input v-model="showExternal" type="checkbox">
      Show external events
    </label>
    <div class="calendar-weekdays" aria-hidden="true">
      <span v-for="name in weekdays" :key="name">{{ name }}</span>
    </div>
    <ol class="calendar-days list-unstyled" :style="{ '--first-column': firstColumn + 1 }">
      <li v-for="day in days" :key="day.date" class="calendar-day" :class="{ 'empty-day': !day.entries.length }">
        <time :datetime="day.date" :aria-current="day.date === today ? 'date' : undefined" class="calendar-date">
          <span class="visually-hidden">{{ dateFormatter.format(new Date(day.date)) }}</span>
          <span class="weekday-short" aria-hidden="true">{{ weekdays[(day.weekday + 6) % 7] }}</span>
          <span class="day-number" aria-hidden="true">{{ day.number }}</span>
        </time>
        <ul v-if="day.entries.length" class="calendar-entries list-unstyled">
          <li v-for="entry in day.entries" :key="entry.id || entry.to" class="calendar-entry"
            :class="[entry.kind, { 'changed-time': entry.changed && !entry.cancelled }]">
            <template v-if="entry.kind === 'external'">
              <small>External event</small>
              <a v-if="entry.url" :href="entry.url">{{ entry.title }}</a>
              <strong v-else>{{ entry.title }}</strong>
              <span v-if="entry.provisional">To be confirmed (TBC)</span>
              <span v-if="entry.venue">{{ entry.venue }}</span>
            </template>
            <router-link v-else :to="entry.to">{{ entry.title }}</router-link>
            <strong v-if="entry.cancelled" class="cancelled">Cancelled</strong>
            <template v-else>
              <strong v-if="entry.changed" class="time-label">Changed time</strong>
              <span v-if="entry.start && entry.end">{{ formatTime(entry.start) }} – {{ formatTime(entry.end) }}</span>
            </template>
            <span v-if="entry.message">{{ entry.message }}</span>
          </li>
        </ul>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.calendar-toolbar, .calendar-controls { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem; }
.calendar-toolbar { justify-content: space-between; gap: 1rem; margin-bottom: 1.5rem; }
.calendar-toolbar h2 { margin: 0; }
.calendar-controls .btn { padding-inline: .85rem; }
.calendar-filter { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; margin-bottom: .75rem; cursor: pointer; }
.calendar-filter input { width: 1.15rem; height: 1.15rem; accent-color: var(--accent); }
.calendar-weekdays, .empty-day { display: none; }
.calendar-days, .calendar-entries { margin: 0; }
.calendar-day:not(.empty-day) { display: grid; grid-template-columns: 3.5rem minmax(0, 1fr); }
.calendar-day { padding: .85rem 0; border-top: 1px solid var(--line); }
.calendar-date { display: flex; flex-direction: column; align-items: flex-start; font-variant-numeric: tabular-nums; }
.weekday-short { font-size: .75rem; color: var(--muted); }
.day-number { font-weight: 650; line-height: 1.75rem; }
.calendar-date[aria-current="date"] .day-number { min-width: 1.75rem; text-align: center; background: var(--ink); color: white; border-radius: 50%; }
.calendar-entries { display: grid; align-content: start; gap: .45rem; }
.calendar-entry { padding: .5rem .65rem; border-left: 3px solid var(--line); background: var(--warm); line-height: 1.4; overflow-wrap: anywhere; }
.calendar-entry.course { border-color: var(--accent); background: var(--accent-soft); }
.calendar-entry.external { border-color: #587257; background: #edf3ec; }
.calendar-entry.external small { display: block; margin-bottom: .2rem; color: #344c33; }
.calendar-entry.changed-time { border-color: #995400; background: #ffe3a3; }
.calendar-entry a { font-weight: 650; color: var(--ink); }
.calendar-entry.course a { color: var(--accent-hover); }
.calendar-entry span, .cancelled, .time-label { display: block; margin-top: .25rem; font-size: .8rem; }
.time-label { color: #633800; }
.cancelled { color: var(--danger-strong); }

@media (min-width: 992px) {
  .calendar-weekdays, .calendar-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
  .calendar-weekdays { background: var(--ink); color: white; padding-block: .45rem; font-size: .8rem; font-weight: 650; }
  .calendar-weekdays span { padding-inline: .6rem; }
  .calendar-days { border: 1px solid var(--line); gap: 1px; background: var(--line); }
  .calendar-day, .calendar-day:not(.empty-day) { display: block; min-height: 6.25rem; padding: .4rem; border: 0; background: var(--paper); }
  .calendar-day:first-child { grid-column-start: var(--first-column); }
  .calendar-date { margin: 0 0 .25rem .2rem; }
  .weekday-short { display: none; }
  .calendar-entry { padding: .4rem .45rem; font-size: .85rem; }
}
</style>
