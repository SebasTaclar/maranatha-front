import { apiClient, type ApiResponse } from './apiConfig'
import type {
  Banner,
  CreateBannerRequest,
  UpdateBannerRequest,
  GetBannersResponse,
} from '@/types/BannerType'

class BannerService {
  /**
   * Obtiene banners.
   * Por defecto solo devuelve los activos (público).
   * Con all=true devuelve todos (requiere autenticación JWT).
   */
  async getBanners(params?: { all?: boolean }): Promise<ApiResponse<GetBannersResponse>> {
    try {
      let endpoint = '/banners'

      if (params?.all) {
        endpoint += '?all=true'
      }

      // no-store: evita que el navegador reutilice una respuesta cacheada con
      // banners desactualizados cuando el admin cambia las imágenes
      return await apiClient.get<GetBannersResponse>(endpoint, { cache: 'no-store' })
    } catch (error) {
      console.error('❌ [bannerService] Error fetching banners:', error)
      throw error
    }
  }

  /**
   * Obtiene un banner por ID
   */
  async getBannerById(id: number | string): Promise<ApiResponse<Banner>> {
    try {
      return await apiClient.get<Banner>(`/banners/${id}`)
    } catch (error) {
      console.error('Error fetching banner by ID:', error)
      throw error
    }
  }

  /**
   * Crea un nuevo banner
   */
  async createBanner(bannerData: CreateBannerRequest): Promise<ApiResponse<Banner>> {
    try {
      return await apiClient.post<Banner>('/banners', bannerData)
    } catch (error) {
      console.error('Error creating banner:', error)
      throw error
    }
  }

  /**
   * Actualiza un banner existente
   */
  async updateBanner(
    id: number | string,
    bannerData: Partial<UpdateBannerRequest>,
  ): Promise<ApiResponse<Banner>> {
    try {
      return await apiClient.put<Banner>(`/banners/${id}`, bannerData)
    } catch (error) {
      console.error('Error updating banner:', error)
      throw error
    }
  }

  /**
   * Elimina un banner
   */
  async deleteBanner(id: number | string): Promise<ApiResponse<{ message: string }>> {
    try {
      return await apiClient.delete<{ message: string }>(`/banners/${id}`)
    } catch (error) {
      console.error('Error deleting banner:', error)
      throw error
    }
  }
}

// Instancia singleton del servicio de banners
export const bannerService = new BannerService()
