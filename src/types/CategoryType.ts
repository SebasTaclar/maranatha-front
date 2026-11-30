// Tipos para categorías
export type CategoryExtraData = Record<string, unknown>

export interface Category {
  id: string
  name: string
  description?: string
  imageUrls?: string[]
  extraData?: CategoryExtraData | string
  createdAt: Date
  updatedAt?: Date
}

export interface CreateCategoryRequest {
  name: string
  description?: string
  imageUrls?: string[]
  extraData?: CategoryExtraData
}

export interface CreateCategoryResponse {
  id: number
  name: string
  description: string
  imageUrls?: string[]
  extraData?: CategoryExtraData
  createdAt: string
  updatedAt: string
}

// Tipo para la respuesta de getCategories que puede venir en dos formatos:
// 1. Array directo: Category[]
// 2. Objeto con metadata: { count: number, categories: Category[] }
export type GetCategoriesResponse =
  | Array<Category>
  | { count: number; categories: Array<CreateCategoryResponse> }
