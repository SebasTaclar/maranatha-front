import { ref, computed } from 'vue'
import { eventService } from '@/services/api/eventService'
import type { Event, EventEventTimes, EventUI } from '@/types/EventType'

// Estado global de eventos
const events = ref<Event[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

const MONTH_ABBR = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC']

const formatTime = (date: Date): string => {
  let hours = date.getHours()
  const minutes = date.getMinutes()
  const period = hours >= 12 ? 'pm' : 'am'
  hours = hours % 12 || 12
  const mm = minutes > 0 ? String(minutes).padStart(2, '0') : ''
  return mm ? `${hours}:${mm} ${period}` : `${hours} ${period}`
}

// Convierte una hora "HH:mm" (input type="time") a formato 12h am/pm
const formatTimeHHmm = (value: string): string => {
  const [hStr, mStr] = value.split(':')
  const hours = Number(hStr)
  if (Number.isNaN(hours)) return value
  const period = hours >= 12 ? 'pm' : 'am'
  const h12 = hours % 12 || 12
  const minutes = mStr && mStr !== '00' ? `:${mStr}` : ''
  return `${h12}${minutes} ${period}`
}

// Lee las horas inicio/fin guardadas en extraData (objeto o string JSON)
export const getEventTimes = (event: Pick<Event, 'extraData'>): EventEventTimes => {
  let raw: unknown = event.extraData
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      raw = undefined
    }
  }
  if (typeof raw !== 'object' || raw === null) return {}
  const data = raw as Record<string, unknown>
  return {
    startTime: typeof data.startTime === 'string' ? data.startTime : undefined,
    endTime: typeof data.endTime === 'string' ? data.endTime : undefined,
  }
}

export const formatEventTimeRange = (date: Date, extra: EventEventTimes): string => {
  if (extra.startTime && extra.endTime) {
    return `${formatTimeHHmm(extra.startTime)} – ${formatTimeHHmm(extra.endTime)}`
  }
  if (extra.startTime) return formatTimeHHmm(extra.startTime)
  return formatTime(date)
}

// Normaliza un evento del backend a la forma que consume la UI del calendario
export const mapEventToUI = (item: any): EventUI => {
  const date = item.eventDate ? new Date(item.eventDate) : new Date()
  const extra = getEventTimes(item)
  return {
    id: String(item.id),
    day: String(date.getDate()).padStart(2, '0'),
    month: MONTH_ABBR[date.getMonth()] || '',
    title: item.title || '',
    detail: item.detail || undefined,
    time: formatEventTimeRange(date, extra),
    timeShort: extra.startTime ? formatTimeHHmm(extra.startTime) : formatTime(date),
    meetingTime: item.meetingTime || undefined,
    meetingPoint: item.meetingPoint || '',
    urgent: Boolean(item.urgent),
  }
}

const normalizeEvent = (item: any): Event => {
  return {
    id: String(item.id),
    eventDate: item.eventDate ? new Date(item.eventDate) : new Date(),
    title: item.title || '',
    detail: item.detail || undefined,
    meetingTime: item.meetingTime || undefined,
    meetingPoint: item.meetingPoint || '',
    urgent: Boolean(item.urgent),
    isActive: Boolean(item.isActive),
    extraData: item.extraData ?? undefined,
    createdAt: item.createdAt ? new Date(item.createdAt) : undefined,
    updatedAt: item.updatedAt ? new Date(item.updatedAt) : undefined,
  }
}

const sortEvents = (list: Event[]): Event[] => {
  return [...list].sort(
    (a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime(),
  )
}

export function useEvents() {
  const loadEvents = async (params?: { all?: boolean }) => {
    loading.value = true
    error.value = null

    try {
      const result = await eventService.getEvents(params)

      if (result.success && result.data) {
        const rawData = result.data
        const items = Array.isArray(rawData) ? rawData : rawData.events || []
        events.value = sortEvents(items.map(normalizeEvent))
      }

      return { success: true, data: events.value }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar eventos'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const createEvent = async (eventData: {
    eventDate: string
    title: string
    detail?: string
    meetingTime?: string
    meetingPoint: string
    urgent: boolean
    isActive: boolean
  }) => {
    loading.value = true
    error.value = null

    try {
      const result = await eventService.createEvent(eventData)

      if (result.success && result.data) {
        const newEvent = normalizeEvent({ ...result.data, ...eventData })
        events.value = sortEvents([...events.value, newEvent])
        return { success: true, data: newEvent, message: 'Evento creado exitosamente' }
      }

      return { success: false, message: 'Error al crear evento' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear evento'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const updateEvent = async (
    id: number | string,
    eventData: Partial<{
      eventDate: string
      title: string
      detail?: string
      meetingTime?: string
      meetingPoint: string
      urgent: boolean
      isActive: boolean
    }>,
  ) => {
    loading.value = true
    error.value = null

    try {
      const result = await eventService.updateEvent(id, eventData)

      if (result.success) {
        const index = events.value.findIndex((e) => e.id === String(id))
        if (index !== -1) {
          events.value[index] = {
            ...events.value[index],
            ...eventData,
            eventDate: eventData.eventDate
              ? new Date(eventData.eventDate)
              : events.value[index].eventDate,
            updatedAt: new Date(),
          }
          events.value = sortEvents(events.value)
        }
        return { success: true, data: events.value[index], message: 'Evento actualizado exitosamente' }
      }

      return { success: false, message: 'Error al actualizar evento' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar evento'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const deleteEvent = async (id: number | string) => {
    loading.value = true
    error.value = null

    try {
      const result = await eventService.deleteEvent(id)

      if (result.success) {
        events.value = events.value.filter((e) => e.id !== String(id))
        return { success: true, message: 'Evento eliminado exitosamente' }
      }

      return { success: false, message: 'Error al eliminar evento' }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar evento'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const getEventById = (id: number | string): Event | undefined => {
    return events.value.find((e) => e.id === String(id))
  }

  const clearError = () => {
    error.value = null
  }

  const refreshEvents = async () => {
    return await loadEvents()
  }

  return {
    events,
    loading,
    error,
    eventsCount: computed(() => events.value.length),
    hasEvents: computed(() => events.value.length > 0),
    loadEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventById,
    clearError,
    refreshEvents,
  }
}
