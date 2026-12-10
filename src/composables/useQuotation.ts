import { ref, computed, watch } from 'vue'

export interface QuotationItem {
  id: string
  name: string
  sku: string
  brand: string
  image: string
  quantity: number
  category: string
  categoryName?: string
  observations?: string
  price?: number
  characteristic?: string
  type?: string
  aplicaIva?: boolean
  discountPercent?: number
}

export interface QuotationProduct {
  id: string
  name: string
  sku: string
  brand: string
  price: number
  image: string
  category: string
  categoryName?: string
  description: string
  inStock: boolean
  originalPrice?: number
  type?: string
  aplicaIva?: boolean
  discountPercent?: number
}

// Reglas de descuento (el backend debe aplicar las mismas reglas al cobrar).
// El % de descuento lo define el admin por producto (campo "Descuento (%)", guardado en
// extraData.discountPercent). Los umbrales de cantidad son fijos por tipo:
// Literatura: descuento desde 1 unidad. Merchandising: desde MERCHANDISE_MIN_QUANTITY unidades.
// Valor canónico guardado en extraData.type; normalizeProductType acepta el valor
// legacy 'Merchandise' para que los productos antiguos sigan aplicando descuentos.
export const PRODUCT_TYPE_MERCHANDISE = 'Merchandising'
export const PRODUCT_TYPE_LITERATURE = 'Literatura'

// Normaliza el tipo de producto al valor canónico: acepta el valor legacy
// 'Merchandise' y variantes de capitalización; devuelve '' si no es reconocible
export const normalizeProductType = (type?: string | null): string => {
  const value = String(type ?? '').trim().toLowerCase()
  if (value === 'merchandising' || value === 'merchandise') return PRODUCT_TYPE_MERCHANDISE
  if (value === 'literatura') return PRODUCT_TYPE_LITERATURE
  return ''
}

// Nombre visible del tipo en el admin: 'Ninguno' cuando no está definido
export const getProductTypeLabel = (type?: string): string =>
  normalizeProductType(type) || 'Ninguno'
export const MERCHANDISE_MIN_QUANTITY = 6
export const MAX_DISCOUNT_PERCENT = 90

export const normalizeDiscountPercent = (value: unknown): number => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value <= 0 ? 0 : Math.min(Math.round(value), MAX_DISCOUNT_PERCENT)
  }
  const parsed = parseInt(String(value ?? ''), 10)
  if (!Number.isFinite(parsed) || parsed <= 0) return 0
  return Math.min(parsed, MAX_DISCOUNT_PERCENT)
}

export const getItemDiscountPercent = (
  type?: string,
  quantity: number = 1,
  discountPercent: number = 0,
): number => {
  const percent = normalizeDiscountPercent(discountPercent)
  if (percent <= 0 || quantity <= 0) return 0
  if (type === PRODUCT_TYPE_LITERATURE) return quantity >= 1 ? percent : 0
  if (type === PRODUCT_TYPE_MERCHANDISE && quantity >= MERCHANDISE_MIN_QUANTITY) return percent
  return 0
}

export const getUnitsToReachMerchandiseDiscount = (type?: string, quantity: number = 1): number => {
  if (type !== PRODUCT_TYPE_MERCHANDISE || quantity >= MERCHANDISE_MIN_QUANTITY) return 0
  return MERCHANDISE_MIN_QUANTITY - quantity
}

export const getPromotionText = (type?: string, discountPercent: number = 0): string => {
  const percent = normalizeDiscountPercent(discountPercent)
  if (percent <= 0) return ''
  if (type === PRODUCT_TYPE_LITERATURE)
    return `${percent}% de descuento desde 1 unidad`
  if (type === PRODUCT_TYPE_MERCHANDISE)
    return `${percent}% de descuento llevando ${MERCHANDISE_MIN_QUANTITY} o más unidades`
  return ''
}

export const IVA_RATE = 19

// Total cobrado por línea: precio unitario x cantidad con el descuento del producto aplicado
export const getLineChargedTotal = (
  price: number | undefined,
  quantity: number,
  percent: number,
): number => Math.round((price ?? 0) * quantity * (1 - percent / 100))

// Discriminación de IVA incluido (regla de tres): IVA = cobrado * 19/119
export const getLineIva = (chargedTotal: number, aplicaIva: boolean): number =>
  aplicaIva ? Math.round(chargedTotal * (IVA_RATE / (100 + IVA_RATE))) : 0

export const getLineBase = (chargedTotal: number, iva: number): number => chargedTotal - iva

// El backend puede devolver extraData como objeto o string JSON (a veces doble-encoded)
export const getProductPromoFields = (
  product: { extraData?: Record<string, unknown> | string } | null | undefined,
): { type?: string; aplicaIva?: boolean; discountPercent?: number } => {
  let raw: unknown = product?.extraData
  for (let i = 0; i < 2 && typeof raw === 'string'; i++) {
    try {
      raw = JSON.parse(raw)
    } catch {
      raw = {}
    }
  }
  if (!raw || typeof raw !== 'object') return {}
  const data = raw as Record<string, unknown>
  return {
    type: normalizeProductType(typeof data.type === 'string' ? data.type : '') || undefined,
    aplicaIva: Boolean(data.aplicaIva),
    discountPercent: normalizeDiscountPercent(data.discountPercent),
  }
}

// Lee un campo string de extraData (objeto o string JSON)
const getExtraStringField = (extra: unknown, field: string): string => {
  let raw: unknown = extra
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      return ''
    }
  }
  if (!raw || typeof raw !== 'object') return ''
  const value = (raw as Record<string, unknown>)[field]
  return typeof value === 'string' ? value : ''
}

// Elegibilidad de diseños: aplican únicamente a productos de Merchandising
// (con aplicaIva como fallback legacy solo cuando el type no está definido o
// no es reconocible) y excluyendo productos cuya categoría o subcategoría sea
// Manillas (case-insensitive)
export const isDesignsEligible = (
  product: { extraData?: unknown } | null | undefined,
  categoryName?: string,
): boolean => {
  const promo = getProductPromoFields(
    product as { extraData?: Record<string, unknown> | string } | null | undefined,
  )
  const normalizedType = normalizeProductType(promo.type)
  const typeOk =
    normalizedType === PRODUCT_TYPE_MERCHANDISE || (!normalizedType && Boolean(promo.aplicaIva))
  if (!typeOk) return false
  const subcategory = getExtraStringField(product?.extraData, 'subcategory')
  const cat = String(categoryName || '').toLowerCase()
  return !cat.includes('manilla') && !subcategory.toLowerCase().includes('manilla')
}

// Parse defensivo de extraData (objeto o string JSON) a objeto
const parseExtraDataObject = (extra: unknown): Record<string, unknown> => {
  let raw: unknown = extra
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw)
    } catch {
      return {}
    }
  }
  return raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {}
}

// Mapa color → URL de imagen (extraData.variantImages); solo entradas con URL válida
export const getProductVariantImages = (
  product: { extraData?: unknown } | null | undefined,
): Record<string, string> => {
  const source = parseExtraDataObject(product?.extraData).variantImages
  if (!source || typeof source !== 'object') return {}
  const map: Record<string, string> = {}
  for (const [key, value] of Object.entries(source as Record<string, unknown>)) {
    const cleanKey = key.trim()
    const url = typeof value === 'string' ? value.trim() : ''
    if (cleanKey && /^https?:\/\/\S+$/i.test(url)) map[cleanKey] = url
  }
  return map
}

// URLs de imágenes de los diseños (extraData.designImages); solo URLs válidas
export const getProductDesignImages = (
  product: { extraData?: unknown } | null | undefined,
): string[] => {
  const list = parseExtraDataObject(product?.extraData).designImages
  if (!Array.isArray(list)) return []
  return list
    .map((u) => String(u).trim())
    .filter((u) => /^https?:\/\/\S+$/i.test(u))
}

const STORAGE_KEY = 'pikiitos_quotation'

const loadFromStorage = (): QuotationItem[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    const items: QuotationItem[] = stored ? JSON.parse(stored) : []
    // Normaliza el tipo de ítems guardados con el valor legacy 'Merchandise'
    return items.map((item) => ({ ...item, type: normalizeProductType(item.type) || undefined }))
  } catch (error) {
    console.error('Error al cargar cotización desde localStorage:', error)
    return []
  }
}

const saveToStorage = (items: QuotationItem[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch (error) {
    console.error('Error al guardar cotización en localStorage:', error)
  }
}

const quotationItems = ref<QuotationItem[]>(loadFromStorage())
const isDrawerOpen = ref(false)

watch(
  quotationItems,
  (newItems) => {
    saveToStorage(newItems)
  },
  { deep: true },
)

function buildWhatsAppMessage(items: QuotationItem[]): string {
  const lines: string[] = []
  lines.push('Hola, Fundación Maranatha PHES.')
  lines.push('')
  lines.push('Estoy interesado en recibir una cotización de los siguientes productos:')
  lines.push('')

  items.forEach((item, index) => {
    lines.push('━━━━━━━━━━━━━━━━━━━━━━')
    lines.push('')
    lines.push(`${index + 1}.`)
    lines.push(`${item.name}`)
    lines.push('')
    lines.push(`SKU: ${item.sku}`)
    lines.push(`Marca: ${item.brand}`)
    lines.push(`Cantidad: ${item.quantity}`)
    if (item.observations && item.observations.trim()) {
      lines.push(`Observación: ${item.observations}`)
    }
    lines.push('')
  })

  lines.push('━━━━━━━━━━━━━━━━━━━━━━')
  lines.push('')
  lines.push('Nombre: ')
  lines.push('Empresa: ')
  lines.push('Ciudad: ')
  lines.push('Teléfono: ')
  lines.push('')
  lines.push('Muchas gracias.')

  return lines.join('\n')
}

export function useQuotation() {
  const totalItems = computed(() => {
    return quotationItems.value.reduce((total, item) => total + item.quantity, 0)
  })

  const totalPrice = computed(() => {
    return quotationItems.value.reduce(
      (total, item) => total + (item.price || 0) * item.quantity,
      0,
    )
  })

  // Las variantes (tallas) del mismo producto cuentan juntas para el mínimo de Merchandising
  const merchandiseQtyByProduct = computed(() => {
    const map = new Map<string, number>()
    for (const item of quotationItems.value) {
      if (item.type === PRODUCT_TYPE_MERCHANDISE) {
        map.set(item.id, (map.get(item.id) || 0) + item.quantity)
      }
    }
    return map
  })

  const getItemLineDiscount = (item: QuotationItem): { percent: number; unitsToDiscount: number } => {
    const productPercent = normalizeDiscountPercent(item.discountPercent)
    if (productPercent <= 0) return { percent: 0, unitsToDiscount: 0 }
    if (item.type === PRODUCT_TYPE_LITERATURE) {
      return { percent: productPercent, unitsToDiscount: 0 }
    }
    if (item.type === PRODUCT_TYPE_MERCHANDISE) {
      // Las variantes (tallas) del mismo producto cuentan juntas para el mínimo
      const productQty = merchandiseQtyByProduct.value.get(item.id) || 0
      if (productQty >= MERCHANDISE_MIN_QUANTITY) {
        return { percent: productPercent, unitsToDiscount: 0 }
      }
      return { percent: 0, unitsToDiscount: MERCHANDISE_MIN_QUANTITY - productQty }
    }
    return { percent: 0, unitsToDiscount: 0 }
  }

  // IVA incluido en el precio (informativo): suma del IVA discriminado por línea
  // (IVA = cobrado * 19/119), sobre el valor con descuento aplicado
  const ivaIncludedAmount = computed(() => {
    return quotationItems.value.reduce((total, item) => {
      if (!item.aplicaIva) return total
      const { percent } = getItemLineDiscount(item)
      const charged = getLineChargedTotal(item.price, item.quantity, percent)
      return total + getLineIva(charged, true)
    }, 0)
  })

  const discountDetails = computed(() => {
    return quotationItems.value
      .map((item) => {
        const { percent, unitsToDiscount } = getItemLineDiscount(item)
        const lineTotal = (item.price || 0) * item.quantity
        // Monto entero exacto: lo cobrado redondeado por línea garantiza que
        // Subtotal - Descuentos = Total a pagar peso a peso
        return {
          id: item.id,
          name: item.name,
          type: item.type,
          quantity: item.quantity,
          percent,
          amount: lineTotal - getLineChargedTotal(item.price, item.quantity, percent),
          unitsToDiscount,
        }
      })
      .filter((d) => d.percent > 0 || d.unitsToDiscount > 0)
  })

  // Agrupación por flag de IVA para el desglose tipo factura del checkout.
  // Todos los montos son enteros para que cada bloque cuadre peso a peso.
  const buildIvaGroupTotals = (items: QuotationItem[]) => {
    let subtotal = 0
    let merchandiseDiscount = 0
    let literatureDiscount = 0
    let chargedTotal = 0
    let iva = 0
    for (const item of items) {
      const { percent } = getItemLineDiscount(item)
      const lineTotal = (item.price || 0) * item.quantity
      const charged = getLineChargedTotal(item.price, item.quantity, percent)
      subtotal += lineTotal
      chargedTotal += charged
      const discount = lineTotal - charged
      if (item.type === PRODUCT_TYPE_MERCHANDISE) merchandiseDiscount += discount
      else if (item.type === PRODUCT_TYPE_LITERATURE) literatureDiscount += discount
      iva += getLineIva(charged, Boolean(item.aplicaIva))
    }
    return {
      count: items.length,
      subtotal,
      merchandiseDiscount,
      literatureDiscount,
      base: chargedTotal - iva,
      iva,
      chargedTotal,
    }
  }

  const ivaGroupTotals = computed(() => ({
    withIva: buildIvaGroupTotals(quotationItems.value.filter((i) => i.aplicaIva)),
    withoutIva: buildIvaGroupTotals(quotationItems.value.filter((i) => !i.aplicaIva)),
  }))

  const merchandiseDiscount = computed(() =>
    discountDetails.value
      .filter((d) => d.type === PRODUCT_TYPE_MERCHANDISE)
      .reduce((total, d) => total + d.amount, 0),
  )

  const literatureDiscount = computed(() =>
    discountDetails.value
      .filter((d) => d.type === PRODUCT_TYPE_LITERATURE)
      .reduce((total, d) => total + d.amount, 0),
  )

  const discountTotal = computed(() => merchandiseDiscount.value + literatureDiscount.value)

  const finalTotal = computed(() => totalPrice.value - discountTotal.value)

  const addToQuotation = (
    product: QuotationProduct,
    quantity: number = 1,
    characteristic?: string,
    imageOverride?: string,
  ) => {
    const key = characteristic ? `${product.id}_${characteristic}` : product.id
    const existing = quotationItems.value.find((item) => {
      const itemKey = item.characteristic ? `${item.id}_${item.characteristic}` : item.id
      return itemKey === key
    })

    if (existing) {
      existing.quantity += quantity
    } else {
      quotationItems.value.push({
        id: product.id,
        name: product.name,
        sku: product.sku || 'N/A',
        brand: product.brand || 'N/A',
        // imageOverride: imagen de la variante elegida (color/diseño)
        image: imageOverride || product.image,
        quantity,
        category: product.category,
        categoryName: product.categoryName,
        price: product.price,
        characteristic,
        type: normalizeProductType(product.type) || undefined,
        aplicaIva: product.aplicaIva,
        discountPercent: normalizeDiscountPercent(product.discountPercent),
      })
    }
  }

  // Clave de línea: id + variante (color/talla). Las variantes del mismo producto
  // son líneas separadas pero suman entre sí para el mínimo de Merchandising
  const getItemLineKey = (item: { id: string; characteristic?: string }) =>
    item.characteristic ? `${item.id}_${item.characteristic}` : item.id

  const findItemLine = (productId: string, characteristic?: string): QuotationItem | undefined => {
    if (characteristic) {
      const key = `${productId}_${characteristic}`
      return quotationItems.value.find((item) => getItemLineKey(item) === key)
    }
    // Sin variante: prioriza la línea sin característica; si no existe, cae a la primera con ese id
    return (
      quotationItems.value.find((item) => item.id === productId && !item.characteristic) ||
      quotationItems.value.find((item) => item.id === productId)
    )
  }

  const removeFromQuotation = (productId: string, characteristic?: string) => {
    const index = quotationItems.value.findIndex(
      (item) => item === findItemLine(productId, characteristic),
    )
    if (index > -1) {
      quotationItems.value.splice(index, 1)
    }
  }

  const updateQuantity = (productId: string, quantity: number, characteristic?: string) => {
    const item = findItemLine(productId, characteristic)
    if (item) {
      if (quantity <= 0) {
        removeFromQuotation(productId, characteristic)
      } else {
        item.quantity = quantity
      }
    }
  }

  const updateObservations = (productId: string, observations: string) => {
    const item = quotationItems.value.find((item) => item.id === productId)
    if (item) {
      item.observations = observations
    }
  }

  const clearQuotation = () => {
    quotationItems.value = []
  }

  const getItemQuantity = (productId: string) => {
    const item = quotationItems.value.find((item) => item.id === productId)
    return item ? item.quantity : 0
  }

  const toggleDrawer = () => {
    isDrawerOpen.value = !isDrawerOpen.value
  }

  const openDrawer = () => {
    isDrawerOpen.value = true
  }

  const closeDrawer = () => {
    isDrawerOpen.value = false
  }

  const sendToWhatsApp = () => {
    const message = buildWhatsAppMessage(quotationItems.value)
    const encoded = encodeURIComponent(message)
    window.open(`https://wa.me/573213691619?text=${encoded}`, '_blank')
  }

  return {
    quotationItems: computed(() => quotationItems.value),
    isDrawerOpen: computed(() => isDrawerOpen.value),
    totalItems,
    totalPrice,
    ivaIncludedAmount,
    ivaGroupTotals,
    merchandiseDiscount,
    literatureDiscount,
    discountTotal,
    discountDetails,
    finalTotal,
    addToQuotation,
    removeFromQuotation,
    updateQuantity,
    updateObservations,
    clearQuotation,
    getItemQuantity,
    toggleDrawer,
    openDrawer,
    closeDrawer,
    sendToWhatsApp,
  }
}
