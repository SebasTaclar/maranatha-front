<template>
  <div
    v-if="open"
    class="qv-overlay"
    role="dialog"
    aria-modal="true"
    aria-label="Detalle del producto"
    @click="emit('close')"
  >
    <div class="qv-modal" @click.stop>
      <button class="qv-close" type="button" aria-label="Cerrar" @click="emit('close')">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path
            fill="currentColor"
            d="M18.3 5.71a1 1 0 0 0-1.41 0L12 10.59 7.11 5.7A1 1 0 1 0 5.7 7.11L10.59 12l-4.9 4.89a1 1 0 1 0 1.41 1.42L12 13.41l4.89 4.9a1 1 0 0 0 1.42-1.41L13.41 12l4.9-4.89a1 1 0 0 0-.01-1.4z"
          />
        </svg>
      </button>

      <div v-if="product" class="qv-body">
        <!-- ===== Columna izquierda: galería y acción de compra ===== -->
        <div class="qv-media">
          <div class="qv-hero">
            <img :src="activeImage" :alt="product.name" loading="lazy" decoding="async" />
            <span :class="['qv-status-badge', statusClass(product.status)]">{{
              statusText(product.status)
            }}</span>
            <span v-if="discountPercent > 0" class="qv-discount-badge">-{{ discountPercent }}%</span>
          </div>

          <div v-if="product.images?.length > 1" class="qv-thumbs-row" aria-label="Galería">
            <button
              type="button"
              class="qv-thumbs-arrow"
              aria-label="Imagen anterior"
              :disabled="activeImageIndex === 0"
              @click="prevImage"
            >
              ‹
            </button>
            <div class="qv-thumbs">
              <button
                v-for="(img, idx) in product.images"
                :key="img + idx"
                type="button"
                class="qv-thumb"
                :class="{ active: idx === activeImageIndex }"
                @click="selectThumb(idx)"
                :aria-label="`Ver imagen ${idx + 1}`"
              >
                <img :src="img" :alt="`${product.name} - ${idx + 1}`" loading="lazy" decoding="async" />
              </button>
            </div>
            <button
              type="button"
              class="qv-thumbs-arrow"
              aria-label="Imagen siguiente"
              :disabled="activeImageIndex >= (product.images?.length || 0) - 1"
              @click="nextImage"
            >
              ›
            </button>
          </div>

          <div v-if="variants.length" class="qv-variants">
            <p class="qv-variants-label">Selecciona un color:</p>
            <div class="qv-variants-list">
              <button
                v-for="v in variants"
                :key="v"
                type="button"
                class="qv-variant-pill"
                :class="{ active: selectedVariants.includes(v) }"
                :aria-pressed="selectedVariants.includes(v)"
                @click="selectVariant(v)"
              >
                <span class="qv-variant-dot" :style="variantDotStyle(v)" aria-hidden="true"></span>
                {{ v }}
              </button>
            </div>
          </div>

          <div
            v-if="designsVisible && (variants.length === 0 || selectedVariants.length > 0)"
            class="qv-designs"
          >
            <p class="qv-designs-label">
              {{ selectedVariants.length > 0 ? 'Diseño para cada color:' : 'Selecciona un diseño:' }}
            </p>

            <!-- Modo por color: una fila de diseños por cada color elegido -->
            <template v-if="selectedVariants.length > 0">
              <div v-for="color in selectedVariants" :key="color" class="qv-design-row">
                <div class="qv-design-row-head">
                  <p class="qv-design-row-label">{{ color }}</p>
                  <span v-if="designIndexFor(color) >= 0" class="qv-design-selected-hint">
                    Diseño {{ designIndexFor(color) + 1 }} seleccionado
                  </span>
                </div>
                <div class="qv-design-thumbs">
                  <button
                    type="button"
                    class="qv-design-thumb qv-design-none"
                    :class="{ active: designIndexFor(color) === -1 }"
                    :aria-pressed="designIndexFor(color) === -1"
                    :aria-label="`Sin diseño para ${color}`"
                    @click="selectDesignForColor(color, -1)"
                  >
                    Sin diseño
                  </button>
                  <button
                    v-for="(url, idx) in designImages"
                    :key="idx"
                    type="button"
                    class="qv-design-thumb"
                    :class="{ active: designIndexFor(color) === idx }"
                    :aria-pressed="designIndexFor(color) === idx"
                    :aria-label="`Elegir Diseño ${idx + 1} para ${color}`"
                    @mouseenter="hoverDesignUrl = url"
                    @mouseleave="hoverDesignUrl = null"
                    @click="selectDesignForColor(color, idx); hoverDesignUrl = null"
                  >
                    <img :src="url" :alt="`Diseño ${idx + 1}`" loading="lazy" />
                  </button>
                </div>
                <div v-if="designUrlFor(color)" class="qv-selected-preview">
                  <img :src="designUrlFor(color)" :alt="`Diseño seleccionado para ${color}`" loading="lazy" />
                  <span>Diseño seleccionado</span>
                </div>
              </div>
            </template>

            <!-- Modo sin colores (solo diseños) -->
            <div v-else class="qv-design-thumbs">
              <button
                type="button"
                class="qv-design-thumb qv-design-none"
                :class="{ active: selectedDesignIndex === -1 }"
                :aria-pressed="selectedDesignIndex === -1"
                aria-label="Sin diseño"
                @click="clearDesignSelection"
              >
                Sin diseño
              </button>
              <button
                v-for="(url, idx) in designImages"
                :key="idx"
                type="button"
                class="qv-design-thumb"
                :class="{ active: selectedDesignIndex === idx }"
                :aria-pressed="selectedDesignIndex === idx"
                :aria-label="`Elegir Diseño ${idx + 1}`"
                @mouseenter="hoverDesignUrl = url"
                @mouseleave="hoverDesignUrl = null"
                @click="selectDesignImage(idx); hoverDesignUrl = null"
              >
                <img :src="url" :alt="`Diseño ${idx + 1}`" loading="lazy" />
              </button>
            </div>

            <div v-if="selectedDesignIndex >= 0" class="qv-selected-preview">
              <img :src="designImages[selectedDesignIndex]" alt="Diseño seleccionado" loading="lazy" />
              <span>Diseño seleccionado</span>
            </div>

          </div>

          <span v-if="handmadeBadge" class="qv-handmade-badge">
            <svg viewBox="0 0 24 24" width="11" height="11" fill="currentColor" aria-hidden="true">
              <path
                d="M12 21s-7.5-4.9-9.5-9C1 8.5 3 5 6.5 5c2 0 3.5 1 5.5 3 2-2 3.5-3 5.5-3C21 5 23 8.5 21.5 12c-2 4.1-9.5 9-9.5 9z"
              />
            </svg>
            Hecho a mano con amor
          </span>

          <div class="qv-price">
            <span class="qv-price-current">${{ formatPrice(product.price) }} COP</span>
            <span
              v-if="product.originalPrice && product.originalPrice > product.price"
              class="qv-price-original"
              >${{ formatPrice(product.originalPrice) }} COP</span
            >
          </div>
          <p v-if="savings > 0" class="qv-savings">Ahorras ${{ formatPrice(savings) }} COP</p>
          <p v-if="priceNote" class="qv-price-note">{{ priceNote }}</p>

          <div class="qv-actions">
            <p v-if="showSizeWarning" class="qv-warning">
              Selecciona al menos una variante antes de agregar
            </p>
            <div class="qv-buy-row">
              <div class="qv-qty" role="group" aria-label="Cantidad">
                <button
                  type="button"
                  class="qv-qty-btn"
                  aria-label="Disminuir cantidad"
                  :disabled="product.status !== 'available' || quantity <= 1"
                  @click="decreaseQuantity"
                >
                  −
                </button>
                <span class="qv-qty-value" aria-live="polite">{{ quantity }}</span>
                <button
                  type="button"
                  class="qv-qty-btn"
                  aria-label="Aumentar cantidad"
                  :disabled="product.status !== 'available'"
                  @click="increaseQuantity"
                >
                  +
                </button>
              </div>
              <button
                ref="buyButtonRef"
                id="btn-comprar"
                type="button"
                class="qv-add"
                :disabled="product.status !== 'available'"
                @click="addToQuotationFromModal"
              >
                <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
                  <path
                    d="M16 11V7a4 4 0 0 0-8 0v4M5 9h14l1 12H4L5 9z"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                </svg>
                {{ product.status === 'available' ? 'Apoyar y comprar' : statusText(product.status) }}
              </button>
            </div>

            <div class="qv-actions-footer">
              <p class="qv-impact-msg">Tu compra apoya nuestros programas sociales y comunitarios</p>

              <div class="qv-divider" role="separator"></div>

              <div class="qv-meta-row">
                <span v-if="product.sku" class="qv-chip">SKU: {{ product.sku }}</span>
                <span class="qv-chip">Categoría: {{ categoryLabel }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== Columna derecha: información estructurada ===== -->
        <div class="qv-info">
          <h2 class="qv-title">{{ productNameParts.title }}</h2>
          <p v-if="productNameParts.subtitle" class="qv-subtitle">
            {{ productNameParts.subtitle }}
          </p>

          <section v-if="product.description" class="qv-section">
            <h3 class="qv-section-title">Concepto</h3>
            <div class="qv-section-body qv-rich" @click="handleRichClick" v-html="richDescription"></div>
          </section>

          <section v-if="storySteps.length" class="qv-section">
            <h3 class="qv-section-title">Sustento Bíblico — Un Regalo de Salvación</h3>
            <div class="qv-story-table-wrap">
              <table class="qv-story-table">
                <thead>
                  <tr>
                    <th scope="col">N.º</th>
                    <th scope="col">Dijes – Bolas</th>
                    <th scope="col">Significado</th>
                    <th scope="col">Texto Bíblico</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(stepItem, idx) in storySteps" :key="idx">
                    <td class="qv-story-step-num">{{ stepItem.step ?? idx + 1 }}</td>
                    <td>{{ stepItem.charms }}</td>
                    <td>{{ stepItem.meaning }}</td>
                    <td>{{ stepItem.bibleText }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="qv-story-cta">
              <p class="qv-story-cta-text">
                Para conocer más y toda la explicación completa de la Historia de Jesús, te invitamos
                a que adquieras este producto
              </p>
              <button
                type="button"
                class="qv-story-cta-btn"
                :disabled="product.status !== 'available'"
                @click="handleStoryCtaClick"
              >
                Conocer más de la Historia de Jesús →
              </button>
            </div>
          </section>

          <section v-if="materiality" class="qv-section">
            <h3 class="qv-section-title">Materialidad</h3>
            <div class="qv-section-body qv-rich" @click="handleRichClick" v-html="richMateriality"></div>
          </section>

          <section v-if="socialImpact" class="qv-section">
            <h3 class="qv-section-title">Impacto Social</h3>
            <div class="qv-section-body qv-rich" @click="handleRichClick" v-html="richSocialImpact"></div>
          </section>
        </div>
      </div>
    </div>
    <div v-if="hoverDesignUrl" class="qv-design-hover-preview" aria-hidden="true">
      <img :src="hoverDesignUrl" alt="Vista previa del diseño" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import {
  useQuotation,
  getProductPromoFields,
  PRODUCT_TYPE_LITERATURE,
  MERCHANDISE_MIN_QUANTITY,
  isDesignsEligible,
  getProductDesignImages,
  getProductVariantImages,
  type QuotationProduct,
} from '@/composables/useQuotation'
import { useProducts } from '@/composables/useProducts'
import { renderRichText } from '@/utils/richText'
import type { Product } from '@/types/ProductType'

const props = defineProps<{
  open: boolean
  product: Product | null
}>()

const emit = defineEmits<{ close: [] }>()

const { addToQuotation, openDrawer } = useQuotation()
const { categories, loadCategories, getCategoryById } = useProducts()

const activeImageIndex = ref(0)
const selectedVariants = ref<string[]>([])
const quantity = ref(1)
const showSizeWarning = ref(false)
const buyButtonRef = ref<HTMLButtonElement | null>(null)

// El backend puede enviar extraData como objeto o string JSON (a veces doble-encoded)
const extraData = computed<Record<string, unknown> | null>(() => {
  let raw: unknown = props.product?.extraData
  for (let i = 0; i < 2 && typeof raw === 'string'; i++) {
    try {
      raw = JSON.parse(raw)
    } catch {
      raw = null
    }
  }
  return raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : null
})

const asString = (value: unknown): string => {
  if (typeof value === 'string' && value.trim()) return value.trim()
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  return ''
}

const asStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) return value.map(asString).filter(Boolean)
  if (typeof value === 'string') return value.split(',').map((s) => s.trim()).filter(Boolean)
  return []
}

// Variantes: primero extraData.variants; si no hay, cae a colors legacy
const variants = computed<string[]>(() => {
  const fromExtra = asStringArray(extraData.value?.variants)
  if (fromExtra.length) return fromExtra
  return props.product?.colors || []
})

// Diseños del producto: URLs de imágenes independientes de los colores
// (extraData.designImages), solo Merchandising no-Manilla
const designImages = computed<string[]>(() => getProductDesignImages(props.product))

// Regla de negocio: los diseños aplican solo a Merchandising no-Manilla;
// en Literatura o Manillas se ignoran por completo aunque vengan en extraData
const designsEligible = computed(() =>
  isDesignsEligible(
    props.product,
    getCategoryById(String(props.product?.category || ''))?.name || '',
  ),
)
const designsVisible = computed(() => designsEligible.value && designImages.value.length > 0)

const variantImages = computed<Record<string, string>>(() => getProductVariantImages(props.product))

const variantImageOverride = ref('')

const getVariantImageUrl = (variant: string): string =>
  variant ? variantImages.value[variant] || '' : ''

// Al elegir un color o diseño, salta a su imagen vinculada si existe:
// si está en product.images se va al índice, si no se muestra directo (override)
const syncImageToVariant = (variant: string) => {
  const url = getVariantImageUrl(variant)
  if (!url) return
  const imgs = props.product?.images || []
  const idx = imgs.indexOf(url)
  if (idx > -1) {
    variantImageOverride.value = ''
    activeImageIndex.value = idx
  } else {
    variantImageOverride.value = url
  }
}

// Badge artesanal: explícito en extraData; si no está definido, se infiere
// para categorías de productos hechos a mano (manillas, artesanías, dijes, etc.)
const HANDMADE_CATEGORY_HINTS = [
  'manilla',
  'manillas',
  'artesan',
  'dije',
  'dijes',
  'collar',
  'pulsera',
  'accesorio',
  'bisutería',
  'bisuteria',
  'tejido',
  'cerámica',
  'ceramica',
]

const handmadeBadge = computed(() => {
  const raw = extraData.value?.handmade_badge ?? extraData.value?.handmadeBadge
  if (raw !== undefined) return Boolean(raw)
  const categoryName = (
    getCategoryById(String(props.product?.category || ''))?.name || ''
  ).toLowerCase()
  return HANDMADE_CATEGORY_HINTS.some((hint) => categoryName.includes(hint))
})

const materiality = computed(() => asString(extraData.value?.materiality))

const socialImpact = computed(() => asString(extraData.value?.social_impact))

// La descripción del admin puede incluir el listado bíblico y la invitación final
// ("👉 Para conocer más…"); cuando la tabla y el recuadro verde ya lo muestran,
// se limpia la descripción para no duplicar ese contenido.
const cleanDescription = computed(() => {
  const raw = props.product?.description || ''
  if (!raw || !storySteps.value.length) return raw
  let text = raw
  const headingIdx = text.search(/Sustento B[íi]blico/i)
  if (headingIdx > -1) text = text.slice(0, headingIdx)
  text = text
    .split('\n')
    .filter((line) => !(line.includes('Para conocer m') && line.includes('Historia')))
    .join('\n')
  return text.trim()
})

// Descripciones renderizadas con formato enriquecido (negrita, cursiva, imágenes, enlaces)
const richDescription = computed(() => renderRichText(cleanDescription.value))

const richMateriality = computed(() => renderRichText(materiality.value))

const richSocialImpact = computed(() => renderRichText(socialImpact.value))

const storySteps = computed(() => {
  let preview: unknown =
    extraData.value?.biblical_story_preview ?? extraData.value?.biblicalStoryPreview
  if (typeof preview === 'string') {
    try {
      preview = JSON.parse(preview)
    } catch {
      preview = null
    }
  }
  if (!preview || typeof preview !== 'object') return []
  const steps = (preview as { steps?: unknown }).steps
  if (!Array.isArray(steps)) return []
  return steps
    .filter((s) => s && typeof s === 'object')
    .map((raw) => {
      const s = raw as Record<string, unknown>
      const bible = asString(s.bibleText ?? s.bible_text ?? s.texto)
      const stepNum =
        typeof s.step === 'number' && Number.isFinite(s.step)
          ? s.step
          : typeof s.numero === 'number'
            ? s.numero
            : undefined
      return {
        step: stepNum,
        charms: asString(s.charms ?? s.dijes),
        meaning: asString(s.meaning ?? s.significado),
        bibleText: bible,
      }
    })
})

// Selección múltiple de variantes: cada variante elegida se agrega como línea
// separada en la cotización (mismas cantidad y precio por línea)
const selectVariant = (variant: string) => {
  const idx = selectedVariants.value.indexOf(variant)
  if (idx > -1) {
    selectedVariants.value.splice(idx, 1)
    // Al quitar el color se limpia su diseño asignado
    const map = { ...selectedDesignByColor.value }
    delete map[variant]
    selectedDesignByColor.value = map
  } else {
    selectedVariants.value.push(variant)
    // "Sin diseño" por defecto para el color recién elegido
    selectedDesignByColor.value = { ...selectedDesignByColor.value, [variant]: -1 }
    syncImageToVariant(variant)
  }
  showSizeWarning.value = false
}

// Diseño por color (multi-selección): mapa color → índice de diseño (-1 = "Sin diseño").
// Para productos sin colores, un solo diseño global (selectedDesignIndex).
const selectedDesignIndex = ref(-1)
const hoverDesignUrl = ref<string | null>(null)
const selectedDesignByColor = ref<Record<string, number>>({})

const designIndexFor = (color: string): number => {
  const idx = selectedDesignByColor.value[color]
  return typeof idx === 'number' ? idx : -1
}

const designUrlFor = (color: string): string => {
  const idx = designIndexFor(color)
  return idx >= 0 ? designImages.value[idx] || '' : ''
}

const selectDesignImage = (idx: number) => {
  selectedDesignIndex.value = idx
}

// Asigna un diseo a un color concreto (idx -1 = "Sin diseo")
const selectDesignForColor = (color: string, idx: number) => {
  selectedDesignByColor.value = { ...selectedDesignByColor.value, [color]: idx }
}

// Opciñn "Sin diseo" (modo sin colores): sin imagen ni etiqueta en la characteristic
const clearDesignSelection = () => {
  selectedDesignIndex.value = -1
}
// Navegación manual de la galería limpia el override de imagen de variante
const selectThumb = (idx: number) => {
  variantImageOverride.value = ''
  activeImageIndex.value = idx
}

// ===== Galería con flechas =====
const prevImage = () => {
  if (activeImageIndex.value > 0) {
    variantImageOverride.value = ''
    activeImageIndex.value -= 1
  }
}

const nextImage = () => {
  const total = props.product?.images?.length || 0
  if (activeImageIndex.value < total - 1) {
    variantImageOverride.value = ''
    activeImageIndex.value += 1
  }
}

// ===== Punto de color de las variantes =====
const VARIANT_DOT_COLORS: Record<string, string> = {
  morado: '#7c5cad',
  morada: '#7c5cad',
  purpura: '#7c5cad',
  purple: '#7c5cad',
  azul: '#2f6fd0',
  blue: '#2f6fd0',
  azuloscuro: '#1e3a8a',
  azuloscura: '#1e3a8a',
  azulclaro: '#7ea6e0',
  verdeoscuro: '#1f5c3d',
  verdeclaro: '#7fc29b',
  verdemilitar: '#6b7a3f',
  militar: '#6b7a3f',
  beige: '#ded1b8',
  crema: '#f3ead6',
  grisoscuro: '#5c5c5c',
  grisclaro: '#c9c9c9',
  verde: '#3f9d63',
  green: '#3f9d63',
  gris: '#a4a4a4',
  gray: '#a4a4a4',
  grisa: '#a4a4a4',
  negro: '#2b2b2b',
  negra: '#2b2b2b',
  black: '#2b2b2b',
  blanco: '#f2f0ec',
  blanca: '#f2f0ec',
  white: '#f2f0ec',
  rojo: '#c0392b',
  roja: '#c0392b',
  red: '#c0392b',
  amarillo: '#e3b53a',
  amarilla: '#e3b53a',
  yellow: '#e3b53a',
  naranja: '#e07b39',
  orange: '#e07b39',
  rosa: '#e08fa8',
  pink: '#e08fa8',
  café: '#8a5a3b',
  cafe: '#8a5a3b',
  marron: '#8a5a3b',
  brown: '#8a5a3b',
  madera: '#9c6b45',
  dorado: '#c5a059',
  gold: '#c5a059',
  plateada: '#b9bec4',
  plata: '#b9bec4',
  silver: '#b9bec4',
  turquesa: '#3aa8a0',
  multicolor: 'linear-gradient(135deg, #e3b53a 0%, #3f9d63 40%, #2f6fd0 70%, #7c5cad 100%)',
}

const normalizeColorName = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()

// Resuelve el color de una variante como "NEGRA-S", "AZULOSCURO-XL" o "Verde M":
// prueba el nombre completo, luego cada palabra y por ultimo el prefijo compuesto
const colorKeyFor = (variant: string): string => {
  const clean = normalizeColorName(variant)
  if (VARIANT_DOT_COLORS[clean]) return clean
  const tokens = clean.split(/[^a-z]+/).filter(Boolean)
  for (const token of tokens) {
    if (VARIANT_DOT_COLORS[token]) return token
  }
  // Nombres compuestos separados por espacio o guion: "azul oscuro" -> "azuloscuro"
  const joined = tokens.join('')
  if (VARIANT_DOT_COLORS[joined]) return joined
  for (const key of Object.keys(VARIANT_DOT_COLORS)) {
    if (clean.startsWith(key)) return key
  }
  return ''
}

const variantDotStyle = (variant: string): Record<string, string> => {
  const name = normalizeColorName(variant)
  if (name === 'colombia') {
    return {
      background:
        'conic-gradient(from 220deg, #fcd116 0deg 140deg, #003893 140deg 250deg, #ce1126 250deg 360deg)',
    }
  }
  const color = VARIANT_DOT_COLORS[colorKeyFor(variant)]
  if (color) {
    return { background: color }
  }
  return { background: '#d8cfc2' }
}

const increaseQuantity = () => {
  quantity.value = Math.min(quantity.value + 1, 99)
}

const decreaseQuantity = () => {
  quantity.value = Math.max(quantity.value - 1, 1)
}

const categoryLabel = computed(() => {
  if (!props.product) return ''
  const id = String(props.product.category || '')
  const name = getCategoryById(id)?.name
  return (name || 'Sin categoría').toUpperCase()
})

// El nombre del producto puede traer "Título | Subtítulo" separados por barra
// vertical; sin separador se muestra el nombre completo y no hay subtítulo
const productNameParts = computed(() => {
  const raw = props.product?.name || ''
  const parts = raw.split('|')
  if (parts.length === 1) {
    return { title: raw.trim(), subtitle: '' }
  }
  return {
    title: (parts[0] || '').trim(),
    subtitle: parts
      .slice(1)
      .join('|')
      .trim(),
  }
})

const activeImage = computed(() => {
  const p = props.product
  if (!p) return ''
  const imgs = p.images || []
  if (variantImageOverride.value) return variantImageOverride.value
  return imgs[activeImageIndex.value] || imgs[0] || '/images/banner1.jpg'
})

// Badge: primero el % potencial del admin (extraData.discountPercent);
// si no hay, cae al descuento "horneado" legacy (originalPrice > price)
const discountPercent = computed(() => {
  const potential = getProductPromoFields(props.product).discountPercent ?? 0
  if (potential > 0) return potential
  const p = props.product
  if (!p?.originalPrice || p.originalPrice <= p.price) return 0
  return Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
})

const savings = computed(() => {
  const p = props.product
  if (!p?.originalPrice || p.originalPrice <= p.price) return 0
  return p.originalPrice - p.price
})

// Nota informativa: "(10% de descuento desde 6 unidades)"
const priceNote = computed(() => {
  const promo = getProductPromoFields(props.product)
  const discount = promo.discountPercent ?? 0
  if (discount <= 0) return ''
  const min =
    promo.type === PRODUCT_TYPE_LITERATURE ? 1 : MERCHANDISE_MIN_QUANTITY
  return `(${discount}% de descuento desde ${min} unidades)`
})

const formatPrice = (value: number): string => {
  try {
    return Number(value || 0).toLocaleString('es-CO')
  } catch {
    return String(value || 0)
  }
}

const statusText = (status: Product['status']): string => {
  switch (status) {
    case 'out-of-stock':
      return 'Agotado'
    case 'coming-soon':
      return 'Próximamente'
    default:
      return 'Disponible'
  }
}

const statusClass = (status: Product['status']): string => {
  switch (status) {
    case 'out-of-stock':
      return 'st-out'
    case 'coming-soon':
      return 'st-soon'
    default:
      return 'st-available'
  }
}

const ensureCategoriesLoaded = async () => {
  if (!categories.value.length) {
    await loadCategories()
  }
}

const addToQuotationFromModal = () => {
  if (!props.product) return
  if (props.product.status !== 'available') return

  if (variants.value.length > 0 && !selectedVariants.value.length) {
    showSizeWarning.value = true
    setTimeout(() => {
      showSizeWarning.value = false
    }, 2500)
    return
  }

  const catName = getCategoryById(String(props.product.category || ''))?.name || ''
  const promo = getProductPromoFields(props.product)

  const mapped: QuotationProduct = {
    id: props.product.id,
    name: props.product.name,
    sku: props.product.sku || 'N/A',
    brand: props.product.brand || 'N/A',
    price: props.product.price,
    image: props.product.images?.[0] || '',
    category: String(props.product.category || ''),
    categoryName: catName,
    description: props.product.description,
    inStock: props.product.status === 'available',
    originalPrice: props.product.originalPrice,
    type: promo.type,
    aplicaIva: promo.aplicaIva,
    discountPercent: promo.discountPercent,
  }

  // Imagen y variante por línea: prioridad imagen del diseño asignado a ese
  // color → imagen del color → images[0]; characteristic = color + "Diseño N"
  // (índice visual) unidos por " | ". Regla de negocio: los diseños solo
  // aplican a Merchandising no-Manilla; en Literatura o Manillas se ignoran
  const line = (color: string, designIdx: number): { characteristic?: string; image: string } => {
    const designImage = designIdx >= 0 ? designImages.value[designIdx] || '' : ''
    const designLabel = designImage ? `Diseño ${designIdx + 1}` : ''
    const parts = [color, designLabel].filter(Boolean)
    return {
      characteristic: parts.length ? parts.join(' | ') : undefined,
      image: designImage || getVariantImageUrl(color) || props.product!.images?.[0] || '',
    }
  }

  if (selectedVariants.value.length > 0) {
    // Una línea por cada color elegido, cada una con SU diseño asignado
    selectedVariants.value.forEach((color) => {
      const { characteristic, image } = line(color, designIndexFor(color))
      addToQuotation(mapped, quantity.value, characteristic, image)
    })
  } else if (selectedDesignIndex.value >= 0) {
    // Producto con solo diseños: una línea con el diseño elegido
    const { characteristic, image } = line('', selectedDesignIndex.value)
    addToQuotation(mapped, quantity.value, characteristic, image)
  } else {
    addToQuotation(mapped, quantity.value)
  }
  emit('close')
  openDrawer()
}

// Clicks delegados dentro del contenido enriquecido (v-html): la tarjeta/botón
// de compra generado por renderRichText usa el ancla #btn-comprar, que apunta
// al botón principal "Apoyar y comprar" (id="btn-comprar").
const handleRichClick = (e: MouseEvent) => {
  const target = e.target as HTMLElement | null
  if (!target) return
  if (target.closest('[data-buy-cta], a[href="#btn-comprar"]')) {
    e.preventDefault()
    handleStoryCtaClick()
  }
}

// El botón "Conocer más de la Historia de Jesús" agrega al carrito con la misma
// lógica del botón principal; si falta la variante, guía al usuario hasta ella.
const handleStoryCtaClick = () => {
  if (!props.product) return
  if (props.product.status !== 'available') {
    focusBuyButton()
    return
  }
  if (variants.value.length > 0 && !selectedVariants.value.length) {
    showSizeWarning.value = true
    setTimeout(() => {
      showSizeWarning.value = false
    }, 3000)
    focusBuyButton()
    return
  }
  addToQuotationFromModal()
}

// El botón "Conocer más de la Historia de Jesús" enfoca el botón principal de compra
const focusBuyButton = () => {
  const btn = buyButtonRef.value
  if (!btn) return
  btn.scrollIntoView({ behavior: 'smooth', block: 'center' })
  btn.focus({ preventScroll: true })
}

const onKeyDown = (e: KeyboardEvent) => {
  if (!props.open) return
  if (e.key === 'Escape') {
    e.preventDefault()
    emit('close')
  }
}

watch(
  () => props.open,
  async (value) => {
    document.body.style.overflow = value ? 'hidden' : ''
    if (value) {
      window.addEventListener('keydown', onKeyDown)
      await ensureCategoriesLoaded()
    } else {
      window.removeEventListener('keydown', onKeyDown)
    }
  },
  { immediate: true },
)

watch(
  () => props.product?.id,
  () => {
    activeImageIndex.value = 0
    selectedVariants.value = []
    // "Sin diseño" por defecto al abrir el modal (global y por color)
    selectedDesignIndex.value = -1
    selectedDesignByColor.value = {}
    variantImageOverride.value = ''
    quantity.value = 1
    showSizeWarning.value = false
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeyDown)
  document.body.style.overflow = ''
})
</script>

<style scoped>
.qv-overlay {
  position: fixed;
  inset: 0;
  z-index: 2200;
  background: rgba(0, 61, 31, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  backdrop-filter: blur(8px);
  animation: qv-fade 0.2s ease;
}

@keyframes qv-fade {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.qv-modal {
  width: min(1200px, calc(100% - 24px));
  max-height: 96vh;
  overflow: auto;
  background: #faf9f2;
  border: 1px solid rgba(215, 170, 103, 0.25);
  border-radius: 22px;
  position: relative;
  box-shadow:
    0 25px 60px rgba(0, 61, 31, 0.25),
    0 0 0 1px rgba(215, 170, 103, 0.1);
  animation: qv-pop 0.25s ease;
}

@keyframes qv-pop {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.qv-close {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  border: none;
  background: rgba(253, 246, 233, 0.95);
  color: #003d1f;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  z-index: 2;
  backdrop-filter: blur(4px);
  box-shadow: 0 2px 10px rgba(0, 61, 31, 0.15);
}

.qv-close:hover {
  background: #003d1f;
  color: white;
  transform: rotate(90deg);
}

.qv-body {
  padding: 30px;
  display: grid;
  grid-template-columns: 0.95fr 1fr;
  gap: 34px;
}

/* ===== Columna izquierda ===== */
.qv-media {
  display: flex;
  flex-direction: column;
}

.qv-hero {
  width: 100%;
  height: 340px;
  overflow: hidden;
  border-radius: 18px;
  background: #fdf6e9;
  border: 1px solid rgba(215, 170, 103, 0.2);
  position: relative;
}

.qv-hero img {
  width: 100%;
  height: 100%;
  /* contain: imágenes con proporciones distintas se ven completas,
     centradas sobre el fondo crema, sin recortes */
  object-fit: contain;
  display: block;
  transition: transform 0.4s;
}

.qv-hero:hover img {
  transform: scale(1.04);
}

.qv-status-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 0.35rem 0.75rem;
  border-radius: 999px;
  color: white;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.03em;
  box-shadow: 0 2px 8px rgba(0, 61, 31, 0.2);
}

.st-available {
  background: #00633d;
}
.st-out {
  background: #c0564c;
}
.st-soon {
  background: #d7aa67;
  color: #003d1f;
}

.qv-discount-badge {
  position: absolute;
  bottom: 12px;
  left: 12px;
  padding: 0.3rem 0.7rem;
  border-radius: 10px;
  background: #003d1f;
  color: white;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  box-shadow: 0 2px 8px rgba(0, 61, 31, 0.25);
}

/* ===== Galería con flechas ===== */
.qv-thumbs-row {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.qv-thumbs {
  flex: 1;
  min-width: 0;
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  gap: 8px;
}

.qv-thumbs-arrow {
  width: 28px;
  height: 46px;
  border: none;
  background: transparent;
  color: #8a8a80;
  font-size: 1.5rem;
  line-height: 1;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  transition: all 0.2s;
  flex-shrink: 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.qv-thumbs-arrow:hover:not(:disabled) {
  color: #2d4f3e;
  background: rgba(45, 79, 62, 0.07);
}

.qv-thumbs-arrow:disabled {
  color: #d5d0c4;
  cursor: not-allowed;
}

.qv-thumb {
  border: 2px solid transparent;
  background: white;
  border-radius: 10px;
  padding: 0;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}

.qv-thumb:hover {
  border-color: rgba(215, 170, 103, 0.5);
}

.qv-thumb.active {
  border-color: #2d4f3e;
  box-shadow: 0 0 0 2px rgba(45, 79, 62, 0.18);
}

.qv-thumb img {
  width: 100%;
  height: 50px;
  object-fit: contain;
  display: block;
}

/* Badge suave "Hecho a mano con amor" */
.qv-handmade-badge {
  align-self: flex-start;
  margin-top: 10px;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  background: #fdf6e9;
  border: 1px solid rgba(215, 170, 103, 0.45);
  color: #6b5b4f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.4;
}

.qv-handmade-badge svg {
  width: 11px;
  height: 11px;
  color: #b0654f;
}

/* ===== Variantes (píldora con punto de color) ===== */
.qv-variants {
  margin-top: 14px;
}

.qv-variants-label {
  margin: 0 0 6px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  color: #1f2a24;
}

.qv-variants-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qv-variant-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid rgba(0, 0, 0, 0.12);
  background: white;
  color: #3d3d38;
  padding: 6px 14px 6px 10px;
  border-radius: 999px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.8rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.qv-variant-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  flex-shrink: 0;
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.12);
}

.qv-variant-pill:hover {
  border-color: #2d4f3e;
  background: rgba(45, 79, 62, 0.05);
}

.qv-variant-pill.active {
  border-color: #2d4f3e;
  background: white;
  color: #1f2a24;
  box-shadow: 0 0 0 1px #2d4f3e;
  font-weight: 700;
}

.qv-variant-pill:hover {
  border-color: #2d4f3e;
  background: rgba(45, 79, 62, 0.06);
}

.qv-variant-pill.active {
  background: #2d4f3e;
  border-color: #2d4f3e;
  color: white;
  box-shadow: 0 2px 8px rgba(45, 79, 62, 0.3);
}

/* ===== Diseños (miniaturas visuales independientes) ===== */
.qv-designs {
  position: relative;
  margin-top: 14px;
}

.qv-designs-label {
  margin: 0 0 6px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  color: #1f2a24;
}

/* Fila de diseños por color */
.qv-design-row {
  margin-bottom: 10px;
}

.qv-design-row-label {
  margin: 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.72rem;
  font-weight: 700;
  color: #2d4f3e;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.qv-design-row-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 0 0 4px;
}

.qv-design-selected-hint {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.68rem;
  color: #6f7775;
}

.qv-selected-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
}

.qv-selected-preview img {
  display: block;
  width: 88px;
  height: 88px;
  object-fit: cover;
  border: 2px solid #2d4f3e;
  border-radius: 10px;
}

.qv-selected-preview span {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.68rem;
  color: #6f7775;
}

.qv-design-hover-preview {
  position: fixed;
  inset: 0;
  z-index: 2500;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.qv-design-hover-preview img {
  width: 14rem;
  height: 14rem;
  object-fit: contain;
  padding: 0.5rem;
  background: #ffffff;
  border: 2px solid #2d4f3e;
  border-radius: 1rem;
  box-shadow: 0 24px 60px rgba(0, 61, 31, 0.35);
}

.qv-design-thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qv-design-thumb {
  width: 64px;
  height: 64px;
  padding: 0;
  border: 2px solid rgba(0, 0, 0, 0.12);
  border-radius: 10px;
  background: white;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}

.qv-design-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.qv-design-thumb:hover {
  border-color: #2d4f3e;
  transform: scale(1.05);
}

.qv-design-thumb.active {
  border-color: #2d4f3e;
  box-shadow: 0 0 0 2px rgba(45, 79, 62, 0.25);
  transform: scale(1.1);
}

/* Opción "Sin diseño" (caja de texto en vez de imagen) */
.qv-design-none {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.62rem;
  font-weight: 700;
  color: #1f2a24;
  text-align: center;
  line-height: 1.2;
}

/* Popup rápido de vista previa del diseño elegido */
.qv-design-preview {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 6;
  width: min(230px, calc(100% - 8px));
  background: white;
  border: 1px solid rgba(215, 170, 103, 0.55);
  border-radius: 14px;
  padding: 10px;
  box-shadow: 0 14px 34px rgba(0, 61, 31, 0.28);
  animation: qv-pop 0.18s ease;
}

.qv-design-preview img {
  width: 100%;
  height: 190px;
  object-fit: contain;
  background: #fdf6e9;
  border-radius: 10px;
  display: block;
}

.qv-design-preview-label {
  margin: 8px 0 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  font-weight: 700;
  color: #1f2a24;
  text-align: center;
}

.qv-design-preview-close {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 61, 31, 0.08);
  color: #003d1f;
  cursor: pointer;
  font-size: 0.85rem;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1;
}

.qv-design-preview-close:hover {
  background: rgba(0, 61, 31, 0.15);
}

/* ===== Precio ===== */
.qv-price {
  margin-top: 16px;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
}

.qv-price-current {
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-size: 1.5rem;
  font-weight: 700;
  color: #1f3a2c;
  letter-spacing: 0.01em;
  background: #fdf3e3;
  border: 1px solid rgba(215, 170, 103, 0.35);
  border-radius: 12px;
  padding: 8px 16px;
  display: inline-block;
}

.qv-price-original {
  font-size: 0.95rem;
  color: #9b8b7f;
  text-decoration: line-through;
}

.qv-savings {
  margin: 2px 2px 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  color: #2d4f3e;
}

.qv-price-note {
  margin: 4px 2px 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.75rem;
  font-weight: 600;
  color: #a9803f;
  line-height: 1.5;
}

/* ===== Acción de compra ===== */
/* La fila de compra queda arriba (tras el precio, como antes); el footer
   (impacto, divider, SKU/categoría) se ancla al fondo con margin-top:auto */
.qv-actions {
  margin-top: 40px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.qv-actions-footer {
  margin-top: auto;
  padding-top: 14px;
}

.qv-warning {
  margin: 0 0 10px;
  text-align: center;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  font-weight: 600;
  color: #c0564c;
  animation: qv-pulse 1s ease infinite;
}

@keyframes qv-pulse {
  50% {
    opacity: 0.55;
  }
}

.qv-buy-row {
  display: flex;
  align-items: stretch;
  gap: 10px;
}

.qv-qty {
  display: inline-flex;
  align-items: center;
  border: 1px solid rgba(215, 170, 103, 0.45);
  border-radius: 14px;
  background: white;
  overflow: hidden;
  flex-shrink: 0;
}

.qv-qty-btn {
  width: 36px;
  height: 50px;
  border: 0;
  background: transparent;
  color: #2d4f3e;
  font-size: 1.15rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.qv-qty-btn:hover:not(:disabled) {
  background: rgba(45, 79, 62, 0.08);
}

.qv-qty-btn:disabled {
  color: #c9beb2;
  cursor: not-allowed;
}

.qv-qty-value {
  min-width: 28px;
  text-align: center;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 0.95rem;
  color: #003d1f;
}

.qv-add {
  flex: 1;
  height: 50px;
  border-radius: 14px;
  border: 0;
  background: #2d4f3e;
  color: white;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.qv-add:hover:not(:disabled) {
  background: #1f3a2c;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(45, 79, 62, 0.35);
}

.qv-add:active:not(:disabled) {
  transform: scale(0.98);
}

.qv-add:disabled {
  background: #e8e0d1;
  color: #9b8b7f;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.qv-impact-msg {
  margin: 12px 0 0;
  text-align: center;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.75rem;
  color: #8a7a6d;
}

.qv-divider {
  margin: 14px 0;
  height: 1px;
  background: rgba(215, 170, 103, 0.3);
}

.qv-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.qv-chip {
  display: inline-flex;
  align-items: center;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  background: #fdf6e9;
  border: 1px solid rgba(215, 170, 103, 0.35);
  color: #6b5b4f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.72rem;
  font-weight: 600;
}

/* ===== Columna derecha ===== */
.qv-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.qv-title {
  margin: 0;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-size: 1.85rem;
  font-weight: 700;
  color: #1f2a24;
  line-height: 1.25;
}

.qv-subtitle {
  margin: 10px 0 0;
  padding-bottom: 18px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.85rem;
  color: #6b6b62;
  line-height: 1.5;
}

.qv-section {
  margin-top: 22px;
}

.qv-section-title {
  margin: 0 0 8px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.95rem;
  font-weight: 700;
  color: #1f2a24;
  letter-spacing: 0.01em;
}

.qv-section-body {
  color: #4a4a42;
  line-height: 1.75;
  font-size: 0.9rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  white-space: pre-line;
}

/* Contenido enriquecido (v-html seguro desde utils/richText) */
.qv-rich {
  white-space: normal;
  overflow-wrap: break-word;
}

.qv-rich :deep(strong) {
  font-weight: 700;
  color: #1f2a24;
}

.qv-rich :deep(em) {
  font-style: italic;
}

.qv-rich :deep(a) {
  color: #2d4f3e;
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: rgba(197, 160, 89, 0.6);
  text-underline-offset: 2px;
}

.qv-rich :deep(a:hover) {
  color: #1f3a2c;
}

.qv-rich :deep(img) {
  display: block;
  max-width: 100%;
  max-height: 320px;
  width: auto;
  margin: 10px 0;
  border-radius: 12px;
  border: 1px solid rgba(215, 170, 103, 0.3);
  object-fit: cover;
}

/* Botón dentro de la descripción: [Texto](https://enlace) */
.qv-rich :deep(.rich-btn) {
  display: inline-block;
  margin: 8px 6px 8px 0;
  padding: 9px 18px;
  border-radius: 999px;
  background: #2d4f3e;
  color: white !important;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 0.82rem;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s;
}

.qv-rich :deep(.rich-btn:hover) {
  background: #1f3a2c;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(45, 79, 62, 0.35);
}

/* Tabla "Sustento Bíblico" */
.qv-story-table-wrap {
  overflow-x: auto;
  border: 1px solid rgba(0, 0, 0, 0.1);
  border-radius: 10px;
  background: #ffffff;
}

.qv-story-table {
  width: 100%;
  border-collapse: collapse;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.8rem;
  min-width: 420px;
}

.qv-story-table thead th {
  background: #f1efe8;
  color: #4a4a42;
  font-weight: 700;
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.1);
  white-space: nowrap;
}

.qv-story-table tbody td {
  padding: 9px 12px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.07);
  color: #4a4a42;
  vertical-align: top;
  line-height: 1.5;
}

.qv-story-table tbody tr:last-child td {
  border-bottom: 0;
}

.qv-story-step-num {
  color: #6b6b62;
  width: 42px;
}

/* Recuadro destacado Historia de Jesús */
.qv-story-cta {
  margin-top: 12px;
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 16px;
  background: #3b5949;
  border: 1px solid #c5a059;
  border-radius: 16px;
  flex-wrap: wrap;
}

.qv-story-cta-text {
  margin: 0;
  flex: 1;
  min-width: 200px;
  color: rgba(255, 255, 255, 0.92);
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.82rem;
  line-height: 1.55;
}

.qv-story-cta-btn {
  flex-shrink: 0;
  padding: 10px 16px;
  border-radius: 12px;
  border: 1px solid #c5a059;
  background: #fdf6e9;
  color: #2d4f3e;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.qv-story-cta-btn:hover:not(:disabled) {
  background: #c5a059;
  color: #003d1f;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
}

.qv-story-cta-btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* ===== Responsive ===== */
@media (max-width: 980px) {
  .qv-body {
    grid-template-columns: 1fr;
    padding: 20px;
    gap: 20px;
  }

  .qv-thumbs-arrow {
    width: 22px;
  }

  .qv-title {
    font-size: 1.4rem;
  }

  .qv-price-current {
    font-size: 1.25rem;
  }

  .qv-buy-row {
    flex-direction: column;
  }

  .qv-qty {
    justify-content: center;
  }

  .qv-add {
    width: 100%;
  }
}
</style>
