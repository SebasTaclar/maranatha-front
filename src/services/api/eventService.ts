import { apiClient, type ApiResponse } from './apiConfig'
import type {
  CreateEventRequest,
  CreateEventResponse,
  Event,
  GetEventsResponse,
} from '@/types/EventType'

class EventService {
  /**
   * Obtiene los eventos. Por defecto solo los activos (público);
   * con { all: true } devuelve todos (requiere admin).
   */
  async getEvents(params?: { all?: boolean }): Promise<ApiResponse<GetEventsResponse>> {
    try {
      let endpoint = '/events'

      if (params?.all) {
        endpoint += `?all=true`
      }

      return await apiClient.get<GetEventsResponse>(endpoint)
    } catch (error) {
      console.error('❌ [eventService] Error fetching events:', error)
      throw error
    }
  }

  /**
   * Obtiene un evento por ID (admin)
   */
  async getEventById(id: number | string): Promise<ApiResponse<Event>> {
    try {
      return await apiClient.get<Event>(`/events/${id}`)
    } catch (error) {
      console.error('Error fetching event by ID:', error)
      throw error
    }
  }

  /**
   * Crea un nuevo evento (admin)
   */
  async createEvent(eventData: CreateEventRequest): Promise<ApiResponse<CreateEventResponse>> {
    try {
      return await apiClient.post<CreateEventResponse>('/events', eventData)
    } catch (error) {
      console.error('Error creating event:', error)
      throw error
    }
  }

  /**
   * Actualiza un evento existente (admin)
   */
  async updateEvent(
    id: number | string,
    eventData: Partial<CreateEventRequest>,
  ): Promise<ApiResponse<Event>> {
    try {
      return await apiClient.put<Event>(`/events/${id}`, eventData)
    } catch (error) {
      console.error('Error updating event:', error)
      throw error
    }
  }

  /**
   * Elimina un evento (admin)
   */
  async deleteEvent(id: number | string): Promise<ApiResponse<{ message: string }>> {
    try {
      return await apiClient.delete<{ message: string }>(`/events/${id}`)
    } catch (error) {
      console.error('Error deleting event:', error)
      throw error
    }
  }
}

// Instancia singleton del servicio de eventos
export const eventService = new EventService()
