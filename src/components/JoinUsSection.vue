<template>
  <section id="voluntariado" class="join-us">
    <div class="join-us-hero">
      <div class="join-us-overlay"></div>
      <div class="join-us-hero-content">
        <h2>
          Hazte voluntario, únete a nosotros para llevar<br />esperanza y salvación a muchas
          familias
        </h2>
        <RouterLink to="/contacto" class="join-us-button">Quiero servir</RouterLink>
      </div>
      <div class="join-us-hero-shape" aria-hidden="true"></div>
    </div>

    <div class="join-us-events">
      <div class="join-us-events-left">
        <div class="join-us-events-intro">
          <p class="join-us-eyebrow">Únase a</p>
          <h3>Nuestros próximos eventos</h3>
          <p>
            Te invitamos a ser parte de esta gran familia. Fundación Maranatha PHES y sus
            participantes se unen a esta obra para que con tu ayuda juntos impactemos muchas vidas
            y familias.
          </p>
        </div>

        <!-- Calendario de evangelización (conectado con GET /api/v1/events) -->
        <div class="join-us-calendar">
          <div class="join-us-calendar-header">
            <p class="join-us-eyebrow">Calendario de eventos</p>
            <h3>Actividades de evangelización</h3>
          </div>

          <p v-if="eventsLoading" class="join-us-calendar-sub">
            <span class="animate-pulse">Cargando eventos...</span>
          </p>
          <p v-else-if="eventsError" class="join-us-calendar-sub">
            {{ eventsError }}
          </p>
          <p v-else-if="evangelizationEvents.length === 0" class="join-us-calendar-sub">
            Por el momento no hay eventos programados. Vuelve a visitarnos pronto.
          </p>

          <ol v-else class="join-us-calendar-list">
            <li
              v-for="ev in evangelizationEvents"
              :key="ev.id"
              class="join-us-calendar-event"
              :class="{ 'is-urgent': ev.urgent }"
            >
              <div class="join-us-calendar-date">
                <span class="date-main">{{ ev.day }}</span>
                <span class="date-sub">{{ ev.month }}</span>
              </div>
              <div class="join-us-calendar-body">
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
            </li>
          </ol>

          <RouterLink to="/calendario" class="join-us-calendar-cta-link">
            Ver calendario completo →
          </RouterLink>
        </div>
      </div>

      <div class="join-us-event-list">
        <article v-for="event in events" :key="event.title" class="join-us-event">
          <p class="join-us-event-type">Bogotá, Colombia</p>
          <RouterLink to="/contacto" class="join-us-event-title">{{ event.title }}</RouterLink>
          <RouterLink to="/contacto" class="join-us-event-link">→ Más información</RouterLink>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { computed, onMounted } from 'vue'
import { useEvents, mapEventToUI } from '@/composables/useEvents'
import type { EventUI } from '@/types/EventType'

const { events: backendEvents, loading: eventsLoading, error: eventsError, loadEvents } = useEvents()

// Eventos vigentes (desde hoy en adelante), máximo los 8 más cercanos
const MAX_UPCOMING_EVENTS = 8
const evangelizationEvents = computed<EventUI[]>(() => {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  return backendEvents.value
    .filter((event) => new Date(event.eventDate) >= start)
    .slice(0, MAX_UPCOMING_EVENTS)
    .map(mapEventToUI)
})

onMounted(async () => {
  await loadEvents()
})

const events = [
  {
    title: 'Manos a la obra: Taller de Bisutería para la comunidad',
  },
  {
    title: 'Unidos en oración: cada viernes en Maranatha PHES',
  },
  {
    title: 'Taller de Marroquinería en Fundación Maranatha PHES',
  },
]

defineOptions({ name: 'JoinUsSection' })
</script>

<style scoped>
.join-us {
  overflow: hidden;
  background: #f9f4e8;
  color: #283734;
}

.join-us-hero {
  position: relative;
  min-height: 22rem;
  display: grid;
  place-items: center;
  background: #003d1f;
  isolation: isolate;
}

.join-us-hero::before {
  position: absolute;
  inset: 0;
  background: url('https://res.cloudinary.com/dlwzazojt/image/upload/v1796774911/NI%C3%91OS_3_zdndd2.jpg')
    center 43% / cover no-repeat;
  content: '';
  mix-blend-mode: luminosity;
  opacity: 0.6;
}

.join-us-hero-shape {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 106px;
  background-image: url('https://oxpinswp.pixydrops.com/wp-content/uploads/2022/09/become-volunteer-shape-1.png');
  background-repeat: no-repeat;
  background-position: bottom center;
  background-size: cover;
  z-index: 2;
}

.join-us-overlay {
  position: absolute;
  inset: 0;
  background: #003d1f;
  opacity: 0.6;
  z-index: -1;
}

.join-us-hero-content {
  position: relative;
  z-index: 1;
  padding: 2rem 1rem 3.5rem;
  color: #ffffff;
  text-align: center;
}

.join-us-hero h2 {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 40px;
  font-weight: 900;
  line-height: 52px;
  letter-spacing: -0.04em;
}

.join-us-button {
  display: inline-flex;
  margin-top: 1.25rem;
  padding: 0.65rem 1.5rem;
  border-radius: 9999px;
  background: #d7aa67;
  color: #283734;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  transition:
    background-color 0.15s ease-in-out,
    transform 0.15s ease-in-out;
}

.join-us-button:hover {
  background: #e4bd80;
  transform: translateY(-2px);
}

.join-us-events {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 24rem;
  gap: 1.5rem;
  max-width: 92rem;
  margin: 0 auto;
  padding: 6rem 2rem 6.5rem;
  background: #f9f4e8;
  color: #ffffff;
}

.join-us-events-intro {
  max-width: 32rem;
  padding-top: 0.5rem;
}

.join-us-eyebrow {
  color: #806850;
  font-family: 'Callisto MT', 'Roundo', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
}

.join-us-events h3 {
  margin-top: 0.35rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: clamp(1.75rem, 3vw, 2.3rem);
  font-weight: 700;
  line-height: 1.05;
  color: #283734;
}

.join-us-events-intro > p:last-child {
  margin-top: 1.5rem;
  color: #6f7775;
  font-size: 1rem;
  line-height: 1.7;
}

.join-us-event-list {
  display: grid;
  gap: 1.15rem;
  align-content: start;
  width: 100%;
  justify-self: end;
}

.join-us-event {
  padding: 1.95rem 1.5rem;
  border-radius: 0.9rem;
  background: #ffffff;
  box-shadow: 0 5px 16px rgba(40, 55, 52, 0.06);
}

.join-us-event-type {
  color: #b17c34;
  font-family: 'Callisto MT', 'Roundo', sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
}

.join-us-event-title {
  display: block;
  margin-top: 0.35rem;
  color: #283734;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 1.4rem;
  font-weight: 900;
  line-height: 1.2;
  text-decoration: none;
}

.join-us-event-title:hover {
  color: #00633d;
}

.join-us-event-link {
  display: inline-block;
  margin-top: 0.7rem;
  color: #283734;
  font-size: 0.8rem;
  font-weight: 600;
}

.join-us-event-link:hover {
  color: #00633d;
}

/* ===== CALENDARIO DE EVANGELIZACIÓN ===== */
.join-us-calendar {
  margin-top: 2.5rem;
}

.join-us-calendar-header {
  margin-bottom: 1.5rem;
}

.join-us-calendar-header h3 {
  margin-top: 0.35rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: clamp(1.35rem, 2.2vw, 1.6rem);
  font-weight: 700;
  line-height: 1.1;
  color: #003d1f;
}

.join-us-calendar-sub {
  margin-top: 0.6rem;
  color: #6f7775;
  font-size: 0.9rem;
}

.join-us-calendar-list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.65rem;
  align-items: start;
  margin: 0;
  padding: 0;
  list-style: none;
}

@media (max-width: 1280px) {
  .join-us-calendar-list {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 1024px) {
  .join-us-calendar-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.join-us-calendar-event {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 1.1rem 1rem;
  border-left: 4px solid transparent;
  border-radius: 0.9rem;
  background: #ffffff;
  box-shadow: 0 5px 16px rgba(40, 55, 52, 0.06);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;
}

.join-us-calendar-event:hover {
  transform: translateY(-3px);
  box-shadow: 0 10px 26px rgba(40, 55, 52, 0.12);
}

.join-us-calendar-event.is-urgent {
  border-left-color: #d7aa67;
}

.join-us-calendar-date {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  width: 100%;
  padding: 0.45rem 0.7rem;
  border-radius: 0.6rem;
  background: #003d1f;
  text-align: center;
}

.join-us-calendar-date .date-main {
  color: #ffffff;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 1.1rem;
  font-weight: 900;
  line-height: 1;
}

.join-us-calendar-date .date-sub {
  margin-top: 0.2rem;
  color: #d7aa67;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.58rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.join-us-calendar-body h4 {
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

.join-us-calendar-cta {
  margin-top: 1.5rem;
}

.join-us-calendar-cta-link {
  display: inline-block;
  margin-top: 1.5rem;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.85rem;
  font-weight: 800;
  letter-spacing: 0.02em;
  text-decoration: none;
}

.join-us-calendar-cta-link:hover {
  color: #b17c34;
}

@media (max-width: 700px) {
  .join-us-hero {
    min-height: 17rem;
  }

  .join-us-events {
    grid-template-columns: 1fr;
    gap: 2rem;
    padding: 4rem 1.5rem 4.5rem;
  }

  .join-us-events-intro {
    max-width: none;
  }

  .join-us-event-list {
    max-width: none;
  }

  .join-us-calendar {
    margin-top: 2rem;
  }

  .join-us-calendar-list {
    grid-template-columns: 1fr;
  }

  .join-us-hero h2 {
    max-width: 22rem;
    font-size: 1.55rem;
    line-height: 1.15;
  }

  .join-us-hero h2 br {
    display: none;
  }

  .join-us-hero-content {
    padding: 1.75rem 1rem 4.5rem;
  }
}
</style>
