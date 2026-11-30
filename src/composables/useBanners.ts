import { ref } from 'vue'
import { bannerService } from '@/services/api/bannerService'
import type { Banner } from '@/types/BannerType'

// Estado global de banners
const banners = ref<Banner[]>([])
const loading = ref(false)
const error = ref<string | null>(null)

// Normaliza cualquier forma entrante al tipo Banner
function normalizeBanner(input: unknown): Banner {
  const anyBanner = (typeof input === 'object' && input !== null ? input : {}) as Record<string, unknown>

  const content =
    typeof anyBanner.content === 'object' && anyBanner.content !== null
      ? (() => {
          const c = anyBanner.content as Record<string, unknown>
          return {
            url: String(c.url || ''),
            link: c.link ? String(c.link) : undefined,
          }
        })()
      : undefined

  return {
    id: String(anyBanner.id ?? crypto.randomUUID()),
    name: String(anyBanner.name || ''),
    content,
    isActive: anyBanner.isActive !== undefined ? Boolean(anyBanner.isActive) : true,
    sortOrder: Number(anyBanner.sortOrder ?? 0),
    createdAt: anyBanner.createdAt ? new Date(String(anyBanner.createdAt)) : new Date(),
    updatedAt: anyBanner.updatedAt ? new Date(String(anyBanner.updatedAt)) : undefined,
  }
}

export function useBanners() {
  const loadBanners = async (params?: { all?: boolean }) => {
    loading.value = true
    error.value = null

    try {
      const result = await bannerService.getBanners(params)

      if (result.success && result.data) {
        const rawData = result.data
        const items = Array.isArray(rawData) ? rawData : rawData.banners || []
        banners.value = items.map(normalizeBanner)
      }

      return { success: true, data: banners.value }
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al cargar banners'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const createBanner = async (bannerData: {
    name: string
    content?: { url: string; link?: string }
    isActive?: boolean
    sortOrder?: number
  }) => {
    loading.value = true
    error.value = null

    try {
      const result = await bannerService.createBanner(bannerData)

      if (result.success && result.data) {
        const normalized = normalizeBanner(result.data)
        banners.value.push(normalized)
        return { success: true, data: normalized, message: 'Banner creado exitosamente' }
      }

      throw new Error(result.message || 'Error al crear banner')
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al crear banner'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const updateBanner = async (
    id: number | string,
    bannerData: Partial<{
      name: string
      content?: { url: string; link?: string }
      isActive?: boolean
      sortOrder?: number
    }>,
  ) => {
    loading.value = true
    error.value = null

    try {
      const result = await bannerService.updateBanner(id, bannerData)

      if (result.success && result.data) {
        const normalized = normalizeBanner(result.data)
        const index = banners.value.findIndex((b) => b.id === String(id))
        if (index !== -1) banners.value[index] = normalized
        return { success: true, data: normalized, message: 'Banner actualizado exitosamente' }
      }

      throw new Error(result.message || 'Error al actualizar banner')
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al actualizar banner'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const deleteBanner = async (id: number | string) => {
    loading.value = true
    error.value = null

    try {
      const result = await bannerService.deleteBanner(id)

      if (result.success) {
        banners.value = banners.value.filter((b) => b.id !== String(id))
        return { success: true, message: 'Banner eliminado exitosamente' }
      }

      throw new Error(result.message || 'Error al eliminar banner')
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Error al eliminar banner'
      error.value = errorMessage
      return { success: false, message: errorMessage }
    } finally {
      loading.value = false
    }
  }

  const toggleBannerActive = async (id: number | string) => {
    const banner = banners.value.find((b) => b.id === String(id))
    if (!banner) {
      return { success: false, message: 'Banner no encontrado' }
    }
    return await updateBanner(id, { isActive: !banner.isActive })
  }

  const clearError = () => {
    error.value = null
  }

  return {
    banners,
    loading,
    error,
    loadBanners,
    createBanner,
    updateBanner,
    deleteBanner,
    toggleBannerActive,
    clearError,
  }
}
