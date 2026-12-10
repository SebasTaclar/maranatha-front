// Paso de la tabla "Sustento Bíblico — Un Regalo de Salvación"
export interface BiblicalStoryStep {
  step?: number
  charms?: string
  meaning?: string
  bibleText?: string
  bible_text?: string
}

export interface BiblicalStoryPreview {
  title?: string
  steps?: BiblicalStoryStep[]
}

// Estructura de extraData del producto (el backend puede enviar objeto o string JSON)
export type ProductExtraData = {
  type?: string
  aplicaIva?: boolean
  discountPercent?: number
  subcategory?: string
  variants?: string[]
  // URLs de imágenes de los diseños (elegibles visualmente en la tienda,
  // independientes de los colores); solo productos Merchandising no-Manilla
  designImages?: string[]
  // Mapa color → URL de imagen específica de ese color (exclusivo de colores)
  variantImages?: Record<string, string>
  handmade_badge?: boolean | string
  handmadeBadge?: boolean | string
  biblical_story_preview?: BiblicalStoryPreview
  biblicalStoryPreview?: BiblicalStoryPreview
  materiality?: string
  social_impact?: string
  socialImpact?: string
  [key: string]: unknown
}

// Tipo de producto interno del frontend
export type Product = {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  images: string[]
  category: string
  status: 'available' | 'out-of-stock' | 'coming-soon'
  colors?: string[]
  isShowcase?: boolean
  showcaseImage?: string
  sku?: string
  brand?: string
  isAvailable?: boolean
  showPrice?: boolean
  allowQuote?: boolean
  isFeatured?: boolean
  isNew?: boolean
  isOffer?: boolean
  extraData?: ProductExtraData | string
  createdAt: Date
  updatedAt?: Date
}

// Request para crear producto (lo que enviamos al backend)
export interface CreateProductRequest {
  name: string
  description: string
  price: number
  originalPrice?: number
  images: string[]
  categoryId: number
  status?: 'available' | 'out-of-stock' | 'coming-soon'
  colors?: string[]
  isShowcase?: boolean
  showcaseImage?: string
  sku?: string
  brand?: string
  isAvailable?: boolean
  showPrice?: boolean
  allowQuote?: boolean
  isFeatured?: boolean
  isNew?: boolean
  isOffer?: boolean
  extraData?: ProductExtraData | string
}

// Request para actualizar producto (todos los campos opcionales)
export interface UpdateProductRequest {
  name?: string
  description?: string
  price?: number
  originalPrice?: number
  images?: string[]
  categoryId?: number
  status?: 'available' | 'out-of-stock' | 'coming-soon'
  colors?: string[]
  isShowcase?: boolean
  showcaseImage?: string
  sku?: string
  brand?: string
  isAvailable?: boolean
  showPrice?: boolean
  allowQuote?: boolean
  isFeatured?: boolean
  isNew?: boolean
  isOffer?: boolean
  extraData?: ProductExtraData | string
}

// Response del backend al crear/obtener un producto
export interface CreateProductResponse {
  id: number
  name: string
  description: string
  price: number
  originalPrice?: number
  images: string
  categoryId: number
  status: string
  colors?: string
  isShowcase: boolean
  showcaseImage?: string
  sku?: string
  brand?: string
  isAvailable?: boolean
  showPrice?: boolean
  allowQuote?: boolean
  isFeatured?: boolean
  isNew?: boolean
  isOffer?: boolean
  extraData?: ProductExtraData
  createdAt: string
  updatedAt: string
}

// Tipo para la respuesta de getProducts que puede venir en dos formatos:
// 1. Array directo: Product[]
// 2. Objeto con metadata: { count: number, products: Product[] }
export type GetProductsResponse =
  | Array<CreateProductResponse>
  | { count: number; products: Array<CreateProductResponse> }
