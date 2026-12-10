// Tipos para eventos de evangelización
export interface EventExtraData extends Record<string, unknown> {}

export interface Event {
  id: string
  eventDate: Date
  title: string
  detail?: string
  meetingTime?: string
  meetingPoint: string
  urgent: boolean
  isActive: boolean
  extraData?: EventExtraData | string
  createdAt?: Date
  updatedAt?: Date
}

export interface EventEventTimes {
  startTime?: string
  endTime?: string
}

export interface CreateEventRequest {
  eventDate: string
  title: string
  detail?: string
  meetingTime?: string
  meetingPoint: string
  urgent: boolean
  isActive: boolean
  extraData?: EventEventTimes
}

export interface CreateEventResponse {
  id: number
  eventDate: string
  title: string
  detail?: string
  meetingTime?: string
  meetingPoint: string
  urgent: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
}

// Tipo para la respuesta de getEvents que puede venir en dos formatos:
// 1. Array directo: Event[]
// 2. Objeto con metadata: { count: number, events: Event[] }
export type GetEventsResponse =
  | Array<Event>
  | { count: number; events: Array<CreateEventResponse> }

// Evento normalizado para la UI (JoinUsSection / Calendario)
export interface EventUI {
  id: string
  day: string
  month: string
  title: string
  detail?: string
  time: string
  timeShort: string
  meetingTime?: string
  meetingPoint: string
  urgent?: boolean
}
