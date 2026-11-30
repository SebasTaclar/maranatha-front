// Tipos para banners
export interface BannerContent {
  url: string
  link?: string
}

export interface Banner {
  id: string
  name: string
  content?: BannerContent
  isActive: boolean
  sortOrder: number
  createdAt: Date
  updatedAt?: Date
}

export interface CreateBannerRequest {
  name: string
  content?: BannerContent
  isActive?: boolean
  sortOrder?: number
}

export interface CreateBannerResponse {
  id: number
  name: string
  content?: BannerContent
  isActive: boolean
  sortOrder: number
  createdAt: string
  updatedAt?: string
}

export type UpdateBannerRequest = CreateBannerRequest

// Tipo para la respuesta de getBanners que puede venir en dos formatos:
// 1. Array directo: Banner[]
// 2. Objeto con metadata: { count: number, banners: Banner[] }
export type GetBannersResponse =
  | Array<Banner>
  | { count: number; banners: Array<CreateBannerResponse> }
