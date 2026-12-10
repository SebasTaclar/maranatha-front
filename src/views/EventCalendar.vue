<template>
  <main class="calendar-page">
    <section class="calendar-hero">
      <div class="calendar-hero-overlay"></div>
      <div class="calendar-hero-content">
        <p class="calendar-eyebrow">Únase a</p>
        <h1>Calendario de eventos</h1>
        <p class="calendar-hero-sub">
          Actividades de evangelización de Fundación Maranatha PHES. Te invitamos a ser parte de
          esta gran familia.
        </p>
      </div>
    </section>

    <section class="calendar-body">
      <div v-if="loading" class="calendar-state">
        <span class="animate-pulse">Cargando eventos...</span>
      </div>
      <div v-else-if="error" class="calendar-state">
        <p>{{ error }}</p>
      </div>

      <template v-else>
        <!-- Navegación de mes -->
        <div class="month-nav">
          <button class="month-nav-btn" aria-label="Mes anterior" @click="changeMonth(-1)">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          <h2 class="month-label">{{ monthLabel }}</h2>
          <button class="month-nav-btn" aria-label="Mes siguiente" @click="changeMonth(1)">
            <i class="fa-solid fa-chevron-right"></i>
          </button>
          <button
            v-if="!isCurrentMonth"
            class="month-today-btn"
            @click="goToToday"
          >
            Hoy
          </button>
        </div>

        <!-- Grilla del calendario -->
        <div class="calendar-grid-wrap">
          <div class="calendar-weekdays">
            <span v-for="day in WEEKDAYS" :key="day">{{ day }}</span>
          </div>
          <div class="calendar-grid">
            <div
              v-for="cell in monthCells"
              :key="cell.key"
              class="calendar-cell"
              :class="{
                'is-other-month': !cell.isCurrentMonth,
                'is-today': cell.isToday,
                'is-selected': isSelected(cell.date),
                'has-events': cell.events.length > 0,
              }"
              :role="cell.events.length > 0 ? 'button' : undefined"
              :tabindex="cell.events.length > 0 ? 0 : -1"
              :aria-disabled="cell.events.length === 0 ? 'true' : undefined"
              @click="selectDay(cell)"
              @keydown.enter.prevent="selectDay(cell)"
            >
              <span class="cell-day">{{ cell.dayNumber }}</span>
              <template v-if="cell.events.length > 0">
                <button
                  v-for="ev in cell.events.slice(0, MAX_CHIPS)"
                  :key="ev.id"
                  type="button"
                  class="cell-chip"
                  :class="{ 'is-urgent': ev.urgent }"
                  @click.stop="openEventPopup(ev)"
                >
                  <span class="chip-time">{{ ev.timeShort }}</span>
                  <span class="chip-title">{{ ev.title }}</span>
                </button>
                <button
                  v-if="cell.events.length > MAX_CHIPS"
                  type="button"
                  class="cell-more"
                  @click.stop="openEventPopup(cell.events[MAX_CHIPS])"
                >
                  +{{ cell.events.length - MAX_CHIPS }} más
                </button>
                <span class="cell-dots" aria-hidden="true">
                  <span
                    v-for="i in Math.min(cell.events.length, 3)"
                    :key="`dot-${cell.key}-${i}`"
                    class="cell-dot"
                  ></span>
                </span>
              </template>
              <span v-else class="cell-dots" aria-hidden="true"></span>
            </div>
          </div>
        </div>

        <!-- Eventos del día seleccionado -->
        <div class="day-events">
          <h3 class="day-events-title">
            <i class="fa-regular fa-calendar-check"></i>
            {{ selectedLabel }}
          </h3>

          <p v-if="selectedDayEvents.length === 0" class="calendar-state">
            No hay eventos programados para este día.
          </p>

          <div v-else class="day-events-list">
            <article
              v-for="ev in selectedDayEvents"
              :key="ev.id"
              class="day-event-card"
              :class="{ 'is-urgent': ev.urgent }"
              role="button"
              tabindex="0"
              @click="openEventPopup(ev)"
              @keydown.enter.prevent="openEventPopup(ev)"
            >
              <div class="day-event-date">
                <span class="date-main">{{ ev.day }}</span>
                <span class="date-sub">{{ ev.month }}</span>
              </div>
              <div class="day-event-body">
                <h4>{{ ev.title }}</h4>
                <p v-if="ev.detail" class="calendar-detail">{{ ev.detail }}</p>
                <ul class="calendar-meta">
                  <li><i class="fa-regular fa-clock"></i>{{ ev.time }}</li>
                  <li v-if="ev.meetingTime">
                    <i class="fa-solid fa-flag"></i>
                    <span class="meta-stack">
                      <span class="meta-label">Hora de encuentro</span>
                      <span class="meta-value">{{ ev.meetingTime }}</span>
                    </span>
                  </li>
                  <li><i class="fa-solid fa-location-dot"></i>{{ ev.meetingPoint }}</li>
                </ul>
                <span v-if="ev.urgent" class="calendar-urgent">¡Voluntarios con urgencia!</span>
              </div>
            </article>
          </div>
        </div>

        <!-- Eventos del mes -->
        <div class="day-events">
          <h3 class="day-events-title">
            <i class="fa-regular fa-calendar-check"></i>
            Eventos de {{ monthLabel }}
          </h3>

          <p v-if="monthEvents.length === 0" class="calendar-state">
            No hay eventos programados para {{ monthLabel.toLowerCase() }}.
          </p>

          <div v-else class="day-events-list">
            <article
              v-for="ev in monthEvents"
              :key="ev.id"
              class="day-event-card"
              :class="{ 'is-urgent': ev.urgent }"
              role="button"
              tabindex="0"
              @click="openEventPopup(ev)"
              @keydown.enter.prevent="openEventPopup(ev)"
            >
              <div class="day-event-date">
                <span class="date-main">{{ ev.day }}</span>
                <span class="date-sub">{{ ev.month }}</span>
              </div>
              <div class="day-event-body">
                <h4>{{ ev.title }}</h4>
                <p v-if="ev.detail" class="calendar-detail">{{ ev.detail }}</p>
                <ul class="calendar-meta">
                  <li><i class="fa-regular fa-clock"></i>{{ ev.time }}</li>
                  <li v-if="ev.meetingTime">
                    <i class="fa-solid fa-flag"></i>
                    <span class="meta-stack">
                      <span class="meta-label">Hora de encuentro</span>
                      <span class="meta-value">{{ ev.meetingTime }}</span>
                    </span>
                  </li>
                  <li><i class="fa-solid fa-location-dot"></i>{{ ev.meetingPoint }}</li>
                </ul>
                <span v-if="ev.urgent" class="calendar-urgent">¡Voluntarios con urgencia!</span>
              </div>
            </article>
          </div>
        </div>
      </template>
    </section>

    <!-- Popup con la información del evento -->
    <Teleport to="body">
      <Transition
        enter-active-class="event-modal-fade"
        enter-from-class="event-modal-hidden"
        leave-active-class="event-modal-fade"
        leave-to-class="event-modal-hidden"
      >
        <div
          v-if="selectedEvent"
          class="event-modal-overlay"
          @click="closeEventPopup"
        >
          <div class="event-modal" role="dialog" aria-modal="true" @click.stop>
            <div class="event-modal-header">
              <p class="event-modal-date">
                <i class="fa-regular fa-calendar"></i>
                {{ selectedEventFullDate }}
              </p>
              <button class="event-modal-close" aria-label="Cerrar" @click="closeEventPopup">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div class="event-modal-body">
              <h3 class="event-modal-title" :class="{ 'is-urgent-title': selectedEvent.urgent }">
                {{ selectedEvent.title }}
              </h3>
              <p v-if="selectedEvent.detail" class="event-modal-detail">
                {{ selectedEvent.detail }}
              </p>

              <ul class="event-modal-meta">
                <li>
                  <i class="fa-regular fa-clock"></i>
                  <span>Hora: <strong>{{ selectedEvent.time }}</strong></span>
                </li>
                <li v-if="selectedEvent.meetingTime">
                  <i class="fa-solid fa-flag"></i>
                  <span class="meta-stack">
                    <span class="meta-label">Hora de encuentro</span>
                    <strong class="meta-value">{{ selectedEvent.meetingTime }}</strong>
                  </span>
                </li>
                <li>
                  <i class="fa-solid fa-location-dot"></i>
                  <span><strong>{{ selectedEvent.meetingPoint }}</strong></span>
                </li>
              </ul>

              <span v-if="selectedEvent.urgent" class="event-modal-urgent">
                <i class="fa-solid fa-triangle-exclamation"></i>
                ¡Voluntarios con urgencia!
              </span>
            </div>

            <div class="event-modal-footer">
              <RouterLink to="/contacto" class="event-modal-cta" @click="closeEventPopup">
                Quiero participar
              </RouterLink>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>

    <!-- Popup con todos los eventos del día -->
    <Teleport to="body">
      <Transition
        enter-active-class="event-modal-fade"
        enter-from-class="event-modal-hidden"
        leave-active-class="event-modal-fade"
        leave-to-class="event-modal-hidden"
      >
        <div v-if="dayPopupDate" class="event-modal-overlay" @click="closeDayPopup">
          <div class="event-modal" role="dialog" aria-modal="true" @click.stop>
            <div class="event-modal-header">
              <p class="event-modal-date">
                <i class="fa-regular fa-calendar"></i>
                {{ dayPopupLabel }}
              </p>
              <button class="event-modal-close" aria-label="Cerrar" @click="closeDayPopup">
                <i class="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div class="event-modal-body">
              <p v-if="dayPopupEvents.length === 0" class="event-modal-empty">
                <i class="fa-regular fa-calendar"></i>
                No hay eventos programados para este día.
              </p>

              <div v-else class="event-modal-list">
                <p class="event-modal-count">
                  {{ dayPopupEvents.length }}
                  {{ dayPopupEvents.length === 1 ? 'evento programado' : 'eventos programados' }}
                </p>
                <article
                  v-for="ev in dayPopupEvents"
                  :key="ev.id"
                  class="event-modal-item"
                  :class="{ 'is-urgent': ev.urgent }"
                >
                  <div class="event-modal-item-time">
                    <i class="fa-regular fa-clock"></i>
                    <span>{{ ev.time }}</span>
                  </div>
                  <div class="event-modal-item-body">
                    <h4>{{ ev.title }}</h4>
                    <p v-if="ev.detail" class="calendar-detail">{{ ev.detail }}</p>
                    <ul class="calendar-meta">
                      <li v-if="ev.meetingTime">
                        <i class="fa-solid fa-flag"></i>
                        <span class="meta-stack">
                          <span class="meta-label">Hora de encuentro</span>
                          <span class="meta-value">{{ ev.meetingTime }}</span>
                        </span>
                      </li>
                      <li><i class="fa-solid fa-location-dot"></i>{{ ev.meetingPoint }}</li>
                    </ul>
                    <span v-if="ev.urgent" class="calendar-urgent"
                      >¡Voluntarios con urgencia!</span
                    >
                  </div>
                </article>
              </div>
            </div>

            <div class="event-modal-footer">
              <RouterLink to="/contacto" class="event-modal-cta" @click="closeDayPopup">
                Quiero participar
              </RouterLink>
            </div>
          </div>
        </div>
      </Transition>
    </Teleport>
  </main>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useEvents, mapEventToUI } from '@/composables/useEvents'
import type { EventUI } from '@/types/EventType'

const { events, loading, error, loadEvents } = useEvents()

// Popup con la información del evento
const selectedEvent = ref<EventUI | null>(null)

const selectedEventFullDate = computed(() => {
  if (!selectedEvent.value) return ''
  const raw = events.value.find((e) => String(e.id) === selectedEvent.value!.id)
  const date = raw ? new Date(raw.eventDate) : new Date()
  const label = date.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
})

const openEventPopup = (ev: EventUI) => {
  selectedEvent.value = ev
}

const closeEventPopup = () => {
  selectedEvent.value = null
}

// Popup con todos los eventos del día seleccionado
const dayPopupDate = ref<Date | null>(null)

const openDayPopup = (date: Date) => {
  dayPopupDate.value = new Date(date)
}

const closeDayPopup = () => {
  dayPopupDate.value = null
}

const dayPopupEvents = computed<EventUI[]>(() => {
  if (!dayPopupDate.value) return []
  return eventsByDay.value.get(dateKey(dayPopupDate.value)) || []
})

const dayPopupLabel = computed(() => {
  if (!dayPopupDate.value) return ''
  const isToday = dateKey(dayPopupDate.value) === dateKey(now)
  const label = dayPopupDate.value.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const formatted = label.charAt(0).toUpperCase() + label.slice(1)
  return isToday ? `Hoy · ${formatted}` : formatted
})

const onPopupKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape') {
    closeEventPopup()
    closeDayPopup()
  }
}

onMounted(() => {
  window.addEventListener('keydown', onPopupKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onPopupKeydown)
})

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const MAX_CHIPS = 3

const now = new Date()
const viewYear = ref(now.getFullYear())
const viewMonth = ref(now.getMonth()) // 0-11
const selectedDate = ref(new Date(now.getFullYear(), now.getMonth(), now.getDate()))

const monthLabel = computed(() => {
  const label = new Date(viewYear.value, viewMonth.value, 1).toLocaleDateString('es-CO', {
    month: 'long',
    year: 'numeric',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
})

const isCurrentMonth = computed(
  () => viewYear.value === now.getFullYear() && viewMonth.value === now.getMonth(),
)

const dateKey = (date: Date): string => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

// Mapa de eventos activos por día (yyyy-mm-dd)
const eventsByDay = computed(() => {
  const map = new Map<string, EventUI[]>()
  for (const ev of events.value) {
    const ui = mapEventToUI(ev)
    const key = dateKey(new Date(ev.eventDate))
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(ui)
  }
  return map
})

// Eventos del mes visible, ordenados cronológicamente
const monthEvents = computed<EventUI[]>(() => {
  return events.value
    .filter((ev) => {
      const d = new Date(ev.eventDate)
      return d.getFullYear() === viewYear.value && d.getMonth() === viewMonth.value
    })
    .sort(
      (a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
    )
    .map(mapEventToUI)
})

// Celdas del mes: incluye días de relleno del mes anterior y siguiente (semana inicia en lunes)
const monthCells = computed(() => {
  const year = viewYear.value
  const month = viewMonth.value
  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const startOffset = (firstDay.getDay() + 6) % 7
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7

  const cells = []
  for (let i = 0; i < totalCells; i++) {
    const date = new Date(year, month, i - startOffset + 1)
    const key = dateKey(date)
    const isCurrentMonth = date.getMonth() === month
    cells.push({
      key,
      date,
      dayNumber: date.getDate(),
      isCurrentMonth,
      isToday: key === dateKey(now),
      events: eventsByDay.value.get(key) || [],
    })
  }
  return cells
})

const changeMonth = (delta: number) => {
  const date = new Date(viewYear.value, viewMonth.value + delta, 1)
  viewYear.value = date.getFullYear()
  viewMonth.value = date.getMonth()
}

const goToToday = () => {
  viewYear.value = now.getFullYear()
  viewMonth.value = now.getMonth()
  selectedDate.value = new Date(now.getFullYear(), now.getMonth(), now.getDate())
}

const isSelected = (date: Date): boolean => dateKey(date) === dateKey(selectedDate.value)

const selectDay = (cell: {
  date: Date
  isCurrentMonth: boolean
  events: EventUI[]
}) => {
  selectedDate.value = new Date(cell.date)
  if (!cell.isCurrentMonth) {
    viewYear.value = selectedDate.value.getFullYear()
    viewMonth.value = selectedDate.value.getMonth()
  }
  if (cell.events.length > 0) {
    openDayPopup(cell.date)
  }
}

const selectedDayEvents = computed<EventUI[]>(() => {
  return eventsByDay.value.get(dateKey(selectedDate.value)) || []
})

const selectedLabel = computed(() => {
  const isToday = dateKey(selectedDate.value) === dateKey(now)
  const label = selectedDate.value.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
  const formatted = label.charAt(0).toUpperCase() + label.slice(1)
  return isToday ? `Hoy · ${formatted}` : formatted
})

onMounted(async () => {
  await loadEvents()
})

defineOptions({ name: 'EventCalendarView' })
</script>

<style scoped>
.calendar-page {
  min-height: calc(100vh - 5rem);
  background: #f9f4e8;
}

.calendar-hero {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 16rem;
  padding: 3rem 2rem;
  background: #003d1f;
  text-align: center;
}

.calendar-hero-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at 70% 20%, rgba(215, 170, 103, 0.25), transparent 55%);
}

.calendar-hero-content {
  position: relative;
  max-width: 42rem;
}

.calendar-eyebrow {
  color: #d7aa67;
  font-family: 'Callisto MT', 'Roundo', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
}

.calendar-hero h1 {
  margin-top: 0.35rem;
  color: #ffffff;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: clamp(1.9rem, 4vw, 2.6rem);
  font-weight: 700;
  line-height: 1.05;
}

.calendar-hero-sub {
  margin-top: 1rem;
  color: rgba(255, 255, 255, 0.8);
  font-size: 1rem;
  line-height: 1.7;
}

.calendar-body {
  max-width: 76rem;
  margin: 0 auto;
  padding: 3rem 2rem 5rem;
}

.calendar-state {
  padding: 2.5rem 1rem;
  text-align: center;
  color: #6f7775;
  font-size: 1rem;
}

/* ===== NAVEGACIÓN DE MES ===== */
.month-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.month-label {
  min-width: 15rem;
  text-align: center;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 1.5rem;
  font-weight: 800;
  text-transform: capitalize;
}

.month-nav-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.4rem;
  height: 2.4rem;
  border: 1px solid rgba(0, 61, 31, 0.15);
  border-radius: 9999px;
  background: #ffffff;
  color: #003d1f;
  font-size: 0.8rem;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;
}

.month-nav-btn:hover {
  background: #003d1f;
  border-color: #003d1f;
  color: #ffffff;
}

.month-today-btn {
  padding: 0.45rem 1rem;
  border: none;
  border-radius: 9999px;
  background: #d7aa67;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  font-weight: 800;
  cursor: pointer;
  transition: background 0.2s ease;
}

.month-today-btn:hover {
  background: #c49a55;
}

/* ===== GRILLA ===== */
.calendar-grid-wrap {
  padding: 1.25rem;
  border-radius: 1.1rem;
  background: #ffffff;
  box-shadow: 0 5px 16px rgba(40, 55, 52, 0.06);
}

.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  margin-bottom: 0.5rem;
}

.calendar-weekdays span {
  padding: 0.4rem 0.3rem;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  text-align: center;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.35rem;
}

.calendar-cell {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.25rem;
  min-height: 6.2rem;
  padding: 0.4rem 0.35rem;
  border: 1px solid transparent;
  border-radius: 0.7rem;
  background: #faf7f0;
  text-align: left;
  cursor: default;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.calendar-cell.has-events {
  cursor: pointer;
}

.calendar-cell.has-events:hover {
  background: #fdf6e9;
  box-shadow: 0 4px 12px rgba(40, 55, 52, 0.08);
}

.calendar-cell.is-other-month {
  opacity: 0.42;
  background: transparent;
}

.calendar-cell.is-today {
  border-color: #d7aa67;
}

.calendar-cell.is-selected {
  background: #fdf6e9;
  border-color: #003d1f;
  box-shadow: 0 4px 14px rgba(0, 61, 31, 0.12);
}

.calendar-cell.has-events {
  background: #fdf6e9;
}

.cell-day {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 1.5rem;
  height: 1.5rem;
  border-radius: 9999px;
  color: #283734;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.82rem;
  font-weight: 800;
}

.calendar-cell.is-today .cell-day {
  background: #d7aa67;
  color: #003d1f;
}

.cell-chip {
  display: block;
  width: 100%;
  padding: 0.18rem 0.35rem;
  border: none;
  border-radius: 0.4rem;
  background: #003d1f;
  color: #ffffff;
  font-family: inherit;
  font-size: 0.62rem;
  line-height: 1.25;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  transition:
    transform 0.15s ease,
    filter 0.15s ease;
}

.cell-chip:hover {
  transform: translateY(-1px);
  filter: brightness(1.15);
}

.cell-chip.is-urgent {
  background: #d7aa67;
  color: #003d1f;
}

.chip-time {
  display: block;
  font-weight: 800;
  opacity: 0.85;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.chip-title {
  display: block;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}

.cell-more {
  border: none;
  background: none;
  padding: 0;
  color: #b17c34;
  font-family: inherit;
  font-size: 0.6rem;
  font-weight: 800;
  text-align: left;
  cursor: pointer;
}

.cell-more:hover {
  text-decoration: underline;
}

.cell-dots {
  display: none;
}

/* ===== EVENTOS DEL DÍA ===== */
.day-events {
  margin-top: 2.5rem;
}

.day-events-title {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0 0 1.25rem;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 1.2rem;
  font-weight: 800;
}

.day-events-title i {
  color: #b17c34;
}

.day-events-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.65rem;
}

.day-event-card {
  display: flex;
  gap: 0.9rem;
  padding: 1.1rem 1rem;
  border-left: 4px solid transparent;
  border-radius: 0.9rem;
  background: #ffffff;
  box-shadow: 0 5px 16px rgba(40, 55, 52, 0.06);
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.day-event-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 26px rgba(40, 55, 52, 0.12);
}

.day-event-card.is-urgent {
  border-left-color: #d7aa67;
}

.day-event-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  align-self: flex-start;
  min-width: 3.4rem;
  padding: 0.45rem 0.7rem;
  border-radius: 0.6rem;
  background: #003d1f;
  text-align: center;
  flex-shrink: 0;
}

.day-event-date .date-main {
  color: #ffffff;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 1.1rem;
  font-weight: 900;
  line-height: 1;
}

.day-event-date .date-sub {
  margin-top: 0.2rem;
  color: #d7aa67;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.day-event-body h4 {
  margin: 0;
  color: #283734;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.95rem;
  font-weight: 900;
  line-height: 1.2;
}

.calendar-detail {
  margin: 0.4rem 0;
  color: #6f7775;
  font-size: 0.78rem;
  line-height: 1.45;
}

.calendar-meta {
  display: grid;
  gap: 0.28rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.calendar-meta li {
  display: flex;
  align-items: baseline;
  gap: 0.45rem;
  color: #4b5f55;
  font-size: 0.76rem;
  line-height: 1.4;
}

.calendar-meta i {
  width: 0.9rem;
  color: #b17c34;
  font-size: 0.72rem;
  text-align: center;
  flex-shrink: 0;
}

.calendar-meta .meta-stack {
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
}

.calendar-urgent {
  display: inline-flex;
  margin-top: auto;
  padding: 0.22rem 0.6rem;
  border-radius: 9999px;
  background: #d7aa67;
  color: #003d1f;
  font-size: 0.62rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

/* ===== POPUP DEL EVENTO ===== */
.event-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(0, 32, 16, 0.6);
  backdrop-filter: blur(3px);
}

.event-modal {
  width: 100%;
  max-width: 26rem;
  border-radius: 1.1rem;
  background: #ffffff;
  box-shadow: 0 24px 60px rgba(0, 32, 16, 0.35);
  overflow: hidden;
}

.event-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.9rem 1.25rem;
  background: #003d1f;
}

.event-modal-date {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.3;
}

.event-modal-date i {
  color: #d7aa67;
  flex-shrink: 0;
}

.event-modal-close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border: none;
  border-radius: 9999px;
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  font-size: 0.9rem;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s ease;
}

.event-modal-close:hover {
  background: rgba(255, 255, 255, 0.25);
}

.event-modal-body {
  padding: 1.4rem 1.25rem 0.5rem;
}

.event-modal-title {
  margin: 0;
  color: #283734;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 1.3rem;
  font-weight: 900;
  line-height: 1.2;
}

.event-modal-title.is-urgent-title {
  color: #b17c34;
}

.event-modal-detail {
  margin: 0.6rem 0 0;
  color: #6f7775;
  font-size: 0.85rem;
  line-height: 1.55;
}

.event-modal-meta {
  display: grid;
  gap: 0.65rem;
  margin: 1.1rem 0 0;
  padding: 1rem;
  border-radius: 0.7rem;
  background: #f9f4e8;
  list-style: none;
}

.event-modal-meta li {
  display: flex;
  align-items: baseline;
  gap: 0.5rem;
  color: #4b5f55;
  font-size: 0.85rem;
  line-height: 1.45;
}

.event-modal-meta strong {
  color: #283734;
}

.event-modal-meta i {
  width: 1rem;
  color: #b17c34;
  font-size: 0.8rem;
  text-align: center;
  flex-shrink: 0;
}

.event-modal-urgent {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 1rem;
  padding: 0.35rem 0.75rem;
  border-radius: 9999px;
  background: #d7aa67;
  color: #003d1f;
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.event-modal-footer {
  padding: 1rem 1.25rem 1.25rem;
}

.event-modal-cta {
  display: block;
  padding: 0.7rem 1rem;
  border-radius: 9999px;
  background: #003d1f;
  color: #ffffff;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.85rem;
  font-weight: 800;
  text-align: center;
  text-decoration: none;
  transition: background 0.2s ease;
}

.event-modal-cta:hover {
  background: #c49a55;
  color: #003d1f;
}

.event-modal-fade {
  transition: opacity 0.2s ease;
}

.event-modal-hidden {
  opacity: 0;
}

/* Contenido del popup del día */
.event-modal-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  padding: 1.5rem 1rem;
  color: #6f7775;
  font-size: 0.9rem;
  text-align: center;
}

.event-modal-empty i {
  font-size: 1.6rem;
  color: #b17c34;
}

.event-modal-count {
  margin: 0;
  color: #6f7775;
  font-size: 0.78rem;
  font-weight: 600;
}

.event-modal-list {
  display: grid;
  gap: 0.75rem;
}

.event-modal-item {
  display: flex;
  gap: 0.75rem;
  padding: 0.85rem 0.9rem;
  border-left: 4px solid transparent;
  border-radius: 0.7rem;
  background: #f9f4e8;
}

.event-modal-item.is-urgent {
  border-left-color: #d7aa67;
}

.event-modal-item-time {
  display: flex;
  align-items: center;
  gap: 0.35rem;
  align-self: flex-start;
  padding: 0.35rem 0.6rem;
  border-radius: 0.55rem;
  background: #003d1f;
  color: #ffffff;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.72rem;
  font-weight: 800;
  white-space: nowrap;
  flex-shrink: 0;
}

.event-modal-item-time i {
  color: #d7aa67;
}

.event-modal-item-body h4 {
  margin: 0;
  color: #283734;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.9rem;
  font-weight: 900;
  line-height: 1.2;
}

.event-modal-item .calendar-urgent {
  margin-top: 0.6rem;
}

/* ===== RESPONSIVE ===== */
@media (max-width: 1024px) {
  .day-events-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 700px) {
  .calendar-body {
    padding: 2rem 1.25rem 3.5rem;
  }

  .month-label {
    min-width: 0;
    font-size: 1.15rem;
  }

  .calendar-grid-wrap {
    padding: 0.75rem;
  }

  .calendar-cell {
    min-height: 3.4rem;
    padding: 0.25rem;
    border-radius: 0.5rem;
  }

  .cell-day {
    min-width: 1.2rem;
    height: 1.2rem;
    font-size: 0.68rem;
  }

.calendar-cell.is-selected .cell-day {
  background: #003d1f;
  color: #ffffff;
}

  .cell-chip {
    display: none;
  }

  .cell-more {
    display: none;
  }

  .calendar-cell.has-events .cell-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 0.25rem;
    margin-top: auto;
  }

  .cell-dot {
    width: 0.45rem;
    height: 0.45rem;
    border-radius: 9999px;
    background: #00633d;
  }
}
</style>
