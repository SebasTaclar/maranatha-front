<template>
  <article
    class="card"
    role="button"
    tabindex="0"
    @click="$emit('quickView', product)"
    @keydown.enter.prevent="$emit('quickView', product)"
  >
    <div class="card-media">
      <img
        :src="product.images[0] || placeholderImage"
        :alt="product.name"
        loading="lazy"
        decoding="async"
        @error="handleImageError"
      />
      <span :class="['impact-badge', statusClass(product.status)]">{{ getStatusText(product.status) }}</span>
      <span
        v-if="potentialDiscountPercent > 0 || legacyDiscountPercent > 0"
        class="discount-badge"
      >
        -{{ potentialDiscountPercent > 0 ? potentialDiscountPercent : legacyDiscountPercent }}%
      </span>
      <button
        class="heart-btn"
        :class="{ active: favorites.has(product.id) }"
        type="button"
        @click.stop="toggleFavorite(product.id)"
        :aria-label="favorites.has(product.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          :fill="favorites.has(product.id) ? '#00633d' : 'none'"
          :stroke="favorites.has(product.id) ? '#00633d' : 'white'"
          stroke-width="2"
        >
          <path
            d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
          />
        </svg>
      </button>
    </div>

    <div class="card-info">
      <h3 class="prod-name">{{ splitProductName(product.name).title }}</h3>
      <div v-if="plainPreview(product.description)" class="prod-desc-preview-wrap">
        <p class="prod-desc-preview">{{ plainPreview(product.description) }}</p>
        <button class="see-more" type="button" @click.stop="$emit('quickView', product)">
          Ver más
        </button>
      </div>
      <div class="price-row">
        <span class="price">${{ formatPrice(product.price) }} COP</span>
        <span
          v-if="product.originalPrice && product.originalPrice > product.price"
          class="old-price"
          >${{ formatPrice(product.originalPrice) }}</span
        >
      </div>
      <p v-if="promoText" class="promo-note">
        {{ promoText }}
      </p>
      <button
        v-if="product.status === 'available'"
        class="add-btn"
        type="button"
        @click.stop="handleAddToCart"
      >
        Apoyar y Comprar
      </button>
      <button v-else disabled class="add-btn disabled">
        {{ product.status === 'out-of-stock' ? 'Agotado' : 'Próximamente' }}
      </button>
    </div>
  </article>

  <!-- Modal de selección de variante -->
  <Teleport to="body">
    <Transition
      enter-active-class="featured-modal-fade"
      enter-from-class="featured-modal-hidden"
      leave-active-class="featured-modal-fade"
      leave-to-class="featured-modal-hidden"
    >
      <div v-if="showSizeModal" class="featured-modal-overlay" @click.self="showSizeModal = false">
        <div class="featured-modal" @click.stop>
          <button type="button" class="featured-modal-close" aria-label="Cerrar" @click="resetSizeSelection">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <h4>Escoge tu variante</h4>
          <p class="featured-modal-sub">{{ splitProductName(product.name).title }}</p>
          <div v-if="hasDesignChoices" class="featured-modal-label">Elige el color:</div>
          <div class="featured-modal-options">
            <button
              v-for="color in product.colors"
              :key="color"
              type="button"
              :class="{ 'is-selected': selectedSizes.includes(color) }"
              @click="toggleSize(color)"
            >
              {{ color }}
            </button>
          </div>
          <div v-if="hasDesignChoices" class="featured-design-block">
            <!-- Diseño por color: una fila por cada color elegido -->
            <template v-if="selectedSizes.length > 0">
              <div v-for="color in selectedSizes" :key="color" class="mb-3">
                <div class="featured-modal-row-label">
                  <span class="featured-modal-label">{{ color }}</span>
                  <span v-if="designIndexFor(color) >= 0" class="featured-selected-hint">
                    Diseño {{ designIndexFor(color) + 1 }} seleccionado
                  </span>
                </div>
                <div class="featured-design-thumbs">
                  <button
                    type="button"
                    class="featured-design-none"
                    :class="{ 'is-selected': designIndexFor(color) === -1 }"
                    :aria-pressed="designIndexFor(color) === -1"
                    :aria-label="`Sin diseño para ${color}`"
                    @click="selectedDesignByColor = { ...selectedDesignByColor, [color]: -1 }"
                  >
                    Sin diseño
                  </button>
                  <button
                    v-for="(url, idx) in designImages"
                    :key="idx"
                    type="button"
                    :class="{ 'is-selected': designIndexFor(color) === idx }"
                    :aria-pressed="designIndexFor(color) === idx"
                    :aria-label="`Elegir Diseño ${idx + 1} para ${color}`"
                    @mouseenter="hoverDesignUrl = url"
                    @mouseleave="hoverDesignUrl = null"
                    @click="selectedDesignByColor = { ...selectedDesignByColor, [color]: idx }; hoverDesignUrl = null"
                  >
                    <img :src="url" :alt="`Diseño ${idx + 1}`" loading="lazy" />
                  </button>
                </div>
                <div v-if="designUrlFor(color)" class="featured-selected-preview">
                  <img :src="designUrlFor(color)" :alt="`Diseño seleccionado para ${color}`" loading="lazy" />
                  <span>Diseño seleccionado</span>
                </div>
              </div>
            </template>
            <!-- Producto con solo diseños: un solo selector -->
            <template v-else>
              <div class="featured-modal-label">Selecciona un diseño:</div>
              <div class="featured-design-thumbs">
                <button
                  type="button"
                  class="featured-design-none"
                  :class="{ 'is-selected': selectedDesignIndex === -1 }"
                  :aria-pressed="selectedDesignIndex === -1"
                  aria-label="Sin diseño"
                  @click="selectedDesignIndex = -1"
                >
                  Sin diseño
                </button>
                <button
                  v-for="(url, idx) in designImages"
                  :key="idx"
                  type="button"
                  :class="{ 'is-selected': selectedDesignIndex === idx }"
                  :aria-pressed="selectedDesignIndex === idx"
                  :aria-label="`Elegir Diseño ${idx + 1}`"
                  @mouseenter="hoverDesignUrl = url"
                  @mouseleave="hoverDesignUrl = null"
                  @click="selectedDesignIndex = idx; hoverDesignUrl = null"
                >
                  <img :src="url" :alt="`Diseño ${idx + 1}`" loading="lazy" />
                </button>
              </div>
              <p class="featured-design-count">
                {{
                  selectedDesignIndex === null
                    ? 'Selecciona un diseño'
                    : selectedDesignIndex === -1
                      ? 'Sin diseño'
                      : `Diseño ${selectedDesignIndex + 1} de ${designImages.length}`
                }}
              </p>
              <div v-if="selectedGlobalDesignUrl" class="featured-selected-preview">
                <img :src="selectedGlobalDesignUrl" alt="Diseño seleccionado" loading="lazy" />
                <span>Diseño seleccionado</span>
              </div>
            </template>
          </div>
          <p v-if="selectedSizes.length > 0" class="featured-modal-count">
            {{ selectedSizes.length }} variante(s) seleccionada(s)
          </p>
          <p v-if="!canConfirm" class="featured-modal-hint">
            Selecciona el color y el diseño para continuar
          </p>
          <button
            class="featured-modal-confirm"
            :disabled="!canConfirm"
            @click="confirmAddToCart"
          >
            Apoyar y Comprar
          </button>
          <button class="featured-modal-cancel" @click="resetSizeSelection">Cancelar</button>
        </div>
      </div>
    </Transition>
    <Transition
      enter-active-class="featured-modal-fade"
      enter-from-class="featured-modal-hidden"
      leave-active-class="featured-modal-fade"
      leave-to-class="featured-modal-hidden"
    >
      <div v-if="hoverDesignUrl" class="featured-design-hover-preview">
        <img :src="hoverDesignUrl" alt="Vista previa del diseño" />
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import {
  useQuotation,
  getProductPromoFields,
  getPromotionText,
  isDesignsEligible,
  getProductDesignImages,
  getProductVariantImages,
} from '@/composables/useQuotation'
import { useCategories } from '@/composables/useCategories'
import { plainPreview } from '@/utils/richText'
import type { Product } from '@/types/ProductType'

const props = defineProps<{
  product: Product
}>()

defineEmits<{
  quickView: [product: Product]
}>()

const { addToQuotation, openDrawer } = useQuotation()
const { categories } = useCategories()

const categoryName = computed(() => {
  const cat = categories.value.find((c) => String(c.id) === String(props.product.category))
  return cat?.name || ''
})

const promoFields = computed(() => getProductPromoFields(props.product))
const promoText = computed(() =>
  getPromotionText(promoFields.value.type, promoFields.value.discountPercent),
)

// El nombre puede traer "Título | Subtítulo"; en la tarjeta se muestra solo el título
const splitProductName = (name: string): { title: string; subtitle: string } => {
  const raw = name || ''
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
}
// % potencial definido en el admin (extraData.discountPercent); 0 si no está definido
const potentialDiscountPercent = computed(() => promoFields.value.discountPercent ?? 0)
// Descuento "horneado" legacy (originalPrice > price), para productos no re-guardados
const legacyDiscountPercent = computed(() => {
  const p = props.product
  if (!p.originalPrice || p.originalPrice <= p.price) return 0
  return Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
})

const placeholderImage = 'https://placehold.co/400x300/f5f0e8/003d1f?text=Maranatha+PHES'

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  if (img.src !== placeholderImage) img.src = placeholderImage
}

const favorites = ref<Set<string>>(
  new Set(JSON.parse(localStorage.getItem('pikiitos-favorites') || '[]')),
)

const toggleFavorite = (id: string) => {
  if (favorites.value.has(id)) {
    favorites.value.delete(id)
  } else {
    favorites.value.add(id)
  }
  favorites.value = new Set(favorites.value)
  localStorage.setItem('pikiitos-favorites', JSON.stringify([...favorites.value]))
}

const showSizeModal = ref(false)
const selectedSizes = ref<string[]>([])

// ===== Diseños (extraData.designImages): selección visual junto al color =====
const designImages = computed<string[]>(() => getProductDesignImages(props.product))
const designsEligible = computed(() =>
  isDesignsEligible(props.product, categoryName.value),
)
const hasDesignChoices = computed(() => designsEligible.value && designImages.value.length > 0)
const variantImagesMap = computed<Record<string, string>>(() => getProductVariantImages(props.product))
// Diseño por color (multi-selección): mapa color → índice (-1 = "Sin diseño")
const selectedDesignByColor = ref<Record<string, number>>({})
// Diseño global para productos sin colores (solo diseños)
const selectedDesignIndex = ref<number | null>(null)
const hoverDesignUrl = ref<string | null>(null)

const designIndexFor = (color: string): number => {
  const idx = selectedDesignByColor.value[color]
  return typeof idx === 'number' ? idx : -1
}

const designUrlFor = (color: string): string => {
  const idx = designIndexFor(color)
  return idx >= 0 ? designImages.value[idx] || '' : ''
}

const designLabelFor = (color: string): string => {
  const idx = designIndexFor(color)
  return idx >= 0 ? `Diseño ${idx + 1}` : ''
}

const designChosenFor = (color: string): boolean =>
  typeof selectedDesignByColor.value[color] === 'number'

const selectedGlobalDesignUrl = computed(() =>
  selectedDesignIndex.value !== null && selectedDesignIndex.value >= 0
    ? designImages.value[selectedDesignIndex.value] || ''
    : '',
)

const resetSizeSelection = () => {
  showSizeModal.value = false
  selectedSizes.value = []
  selectedDesignByColor.value = {}
  selectedDesignIndex.value = null
}

const toggleSize = (size: string) => {
  const idx = selectedSizes.value.indexOf(size)
  if (idx > -1) selectedSizes.value.splice(idx, 1)
  else selectedSizes.value.push(size)
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'available':
      return 'Disponible'
    case 'coming-soon':
      return 'Próximamente'
    case 'out-of-stock':
      return 'Agotado'
    default:
      return 'No disponible'
  }
}

const statusClass = (status: string) => {
  switch (status) {
    case 'available':
      return 'st-available'
    case 'coming-soon':
      return 'st-soon'
    case 'out-of-stock':
      return 'st-out'
    default:
      return ''
  }
}

const handleAddToCart = () => {
  const promo = getProductPromoFields(props.product)
  if ((props.product.colors && props.product.colors.length > 0) || hasDesignChoices.value) {
    selectedSizes.value = []
    selectedDesignByColor.value = {}
    selectedDesignIndex.value = null
    showSizeModal.value = true
  } else {
    addToQuotation(
      {
        id: props.product.id,
        name: props.product.name,
        sku: props.product.sku || props.product.id,
        brand: props.product.brand || 'Fundación Maranatha PHES',
        price: props.product.price,
        image: props.product.images?.[0] || '',
        category: String(props.product.category || ''),
        categoryName: categoryName.value,
        description: props.product.description || '',
        inStock: props.product.status === 'available',
        originalPrice: props.product.originalPrice,
        type: promo.type,
        aplicaIva: promo.aplicaIva,
        discountPercent: promo.discountPercent,
      },
      1,
    )
    openDrawer()
  }
}

const confirmAddToCart = () => {
  const promo = getProductPromoFields(props.product)
  // Imagen y variante por línea: diseño asignado a ese color → imagen del color
  // → primera imagen; characteristic = color + "Diseño N" unidos por " | "
  const buildProduct = (color: string, designImage: string) => ({
    id: props.product.id,
    name: props.product.name,
    sku: props.product.sku || props.product.id,
    brand: props.product.brand || 'Fundación Maranatha PHES',
    price: props.product.price,
    image: designImage || variantImagesMap.value[color] || props.product.images?.[0] || '',
    category: String(props.product.category || ''),
    categoryName: categoryName.value,
    description: props.product.description || '',
    inStock: props.product.status === 'available',
    originalPrice: props.product.originalPrice,
    type: promo.type,
    aplicaIva: promo.aplicaIva,
    discountPercent: promo.discountPercent,
  })

  if (selectedSizes.value.length > 0) {
    // Una línea por cada color, cada una con SU diseño asignado
    for (const color of selectedSizes.value) {
      const designImage = designUrlFor(color)
      const characteristic = [color, designLabelFor(color)].filter(Boolean).join(' | ')
      addToQuotation(buildProduct(color, designImage), 1, characteristic || undefined)
    }
  } else {
    // Producto con solo diseños: una línea con el diseño global elegido
    const designImage =
      selectedDesignIndex.value !== null && selectedDesignIndex.value >= 0
        ? designImages.value[selectedDesignIndex.value] || ''
        : ''
    const characteristic =
      designImage && selectedDesignIndex.value !== null && selectedDesignIndex.value >= 0
        ? `Diseño ${selectedDesignIndex.value + 1}`
        : undefined
    addToQuotation(buildProduct('', designImage), 1, characteristic)
  }
  showSizeModal.value = false
  selectedSizes.value = []
  selectedDesignByColor.value = {}
  openDrawer()
}

const canConfirm = computed(() => {
  const hasColors = (props.product.colors?.length ?? 0) > 0
  if (hasColors) {
    if (selectedSizes.value.length === 0) return false
    if (hasDesignChoices.value) return selectedSizes.value.every((color) => designChosenFor(color))
    return true
  }
  if (hasDesignChoices.value) return selectedDesignIndex.value !== null
  return true
})

const formatPrice = (price: number) => {
  return price.toLocaleString('es-CO')
}

defineOptions({ name: 'FeaturedProductCard' })
</script>

<style scoped>
.card {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  background: white;
  box-shadow: 0 4px 20px rgba(0, 61, 31, 0.08);
  border: 1px solid rgba(215, 170, 103, 0.1);
  transition: all 0.3s;
  cursor: pointer;
  display: flex;
  flex-direction: column;
}

.card:hover {
  box-shadow: 0 8px 30px rgba(0, 61, 31, 0.18);
  transform: translateY(-3px);
}

.card-media {
  position: relative;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  background: #fdf6e9;
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.6s;
}

.card:hover .card-media img {
  transform: scale(1.06);
}

.impact-badge {
  position: absolute;
  top: 0.7rem;
  left: 0.7rem;
  max-width: calc(100% - 1.4rem);
  padding: 0.3rem 0.65rem;
  color: white;
  font-size: 0.68rem;
  font-weight: 700;
  border-radius: 8px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  line-height: 1.3;
  z-index: 2;
}

.st-available {
  background: #00633d;
}

.st-out {
  background: #c0564c;
}

.st-soon {
  background: #d7aa67;
}

.discount-badge {
  position: absolute;
  bottom: 0.7rem;
  left: 0.7rem;
  padding: 0.25rem 0.6rem;
  background: #00633d;
  color: white;
  font-size: 0.72rem;
  font-weight: 700;
  border-radius: 8px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  z-index: 2;
}

.heart-btn {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s;
  z-index: 2;
}

.heart-btn:hover {
  background: rgba(0, 0, 0, 0.5);
  transform: scale(1.1);
}

.heart-btn.active {
  background: rgba(255, 255, 255, 0.92);
}

.card-info {
  padding: 0.9rem 1rem 1.1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  flex: 1;
}

.prod-name {
  margin: 0;
  font-size: 1rem;
  font-weight: 700;
  color: #003d1f;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  line-height: 1.3;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.prod-desc-preview-wrap {
  position: relative;
  width: 100%;
  margin: 0.35rem 0 0;
}

/* El clamp corta exactamente al completarse la 2ª línea y el botón "Ver más"
   se ancla a su final con fondo difuminado que cubre el "…" del corte */
.prod-desc-preview {
  margin: 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.75rem;
  color: #6b6b62;
  line-height: 1.45;
  text-align: justify;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.see-more {
  position: absolute;
  right: 0;
  bottom: 0;
  padding-left: 1.6rem;
  background: linear-gradient(to right, rgba(255, 255, 255, 0), #ffffff 1.1rem);
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  color: #00633d;
  cursor: pointer;
}

.see-more:hover {
  color: #003d1f;
}

.price-row {
  margin-top: 0.4rem;
  margin-bottom: 0.75rem;
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
}

.price {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 1.2rem;
  color: #00633d;
}

.old-price {
  font-size: 0.75rem;
  text-decoration: line-through;
  color: #9b8b7f;
}

.promo-note {
  margin-top: 0.25rem;
  font-size: 0.72rem;
  font-weight: 700;
  color: #c0564c;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.add-btn {
  margin-top: auto;
  width: 100%;
  height: 38px;
  border-radius: 10px;
  background: #00633d;
  color: white;
  border: 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.add-btn:hover {
  background: #003d1f;
}

.add-btn:active {
  transform: scale(0.97);
}

.add-btn.disabled {
  background: #e5e0d1;
  color: #9b8b7f;
  cursor: not-allowed;
}

/* ===== MODAL DE VARIANTES ===== */
.featured-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  background: rgba(0, 32, 16, 0.55);
  backdrop-filter: blur(3px);
}

.featured-modal {
  position: relative;
  width: 100%;
  max-width: 28rem;
  padding: 1.5rem;
  border-radius: 1.1rem;
  background: #ffffff;
  box-shadow: 0 24px 60px rgba(0, 32, 16, 0.35);
}

.featured-modal h4 {
  margin: 0;
  color: #003d1f;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-size: 1.15rem;
  font-weight: 700;
}

.featured-modal-sub {
  margin: 0.25rem 0 1.25rem;
  color: #6f7775;
  font-size: 0.78rem;
}

.featured-modal-options {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.featured-modal-options button {
  padding: 0.6rem 1rem;
  border: 1px solid rgba(0, 99, 61, 0.25);
  border-radius: 10px;
  background: #ffffff;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease;
}

.featured-modal-options button:hover {
  background: #fdf6e9;
  border-color: #00633d;
}

.featured-modal-options button.is-selected {
  background: #00633d;
  border-color: #00633d;
  color: #ffffff;
}

.featured-modal-count {
  margin-bottom: 0.85rem;
  color: #6f7775;
  font-size: 0.75rem;
  text-align: center;
}

.featured-modal-label {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.75rem;
  font-weight: 700;
  color: #003d1f;
  margin-bottom: 6px;
}

.featured-design-block {
  margin-bottom: 14px;
}

.featured-design-thumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.featured-design-thumbs button {
  width: 52px;
  height: 52px;
  padding: 0;
  border: 2px solid rgba(0, 0, 0, 0.12);
  border-radius: 12px;
  background: white;
  overflow: hidden;
  cursor: pointer;
  transition: all 0.2s;
}

.featured-design-thumbs button img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

.featured-design-thumbs button:hover {
  border-color: #2d4f3e;
  transform: scale(1.05);
}

.featured-design-thumbs button.is-selected {
  border-color: #2d4f3e;
  box-shadow: 0 0 0 2px rgba(45, 79, 62, 0.25);
  transform: scale(1.1);
}

.featured-modal-close {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: #6f7775;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}

.featured-modal-close:hover {
  background: #fdf6e9;
  color: #003d1f;
}

.featured-modal-row-label {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 6px;
}

.featured-modal-row-label .featured-modal-label {
  margin-bottom: 0;
}

.featured-selected-hint {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.65rem;
  color: #6f7775;
}

.featured-selected-preview {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
}

.featured-selected-preview img {
  display: block;
  width: 88px;
  height: 88px;
  object-fit: cover;
  border: 2px solid #2d4f3e;
  border-radius: 12px;
}

.featured-selected-preview span {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.65rem;
  color: #6f7775;
}

.featured-modal-hint {
  margin-bottom: 0.85rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.7rem;
  color: #b3541e;
  text-align: center;
}

.featured-design-hover-preview {
  position: fixed;
  inset: 0;
  z-index: 2400;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.featured-design-hover-preview img {
  width: 14rem;
  height: 14rem;
  object-fit: contain;
  padding: 0.5rem;
  background: #ffffff;
  border: 2px solid #2d4f3e;
  border-radius: 1rem;
  box-shadow: 0 24px 60px rgba(0, 32, 16, 0.35);
}

/* Opción "Sin diseño" (caja de texto en vez de imagen) */
.featured-design-thumbs .featured-design-none {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.62rem;
  font-weight: 700;
  color: #003d1f;
  text-align: center;
  line-height: 1.2;
}

.featured-design-count {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.68rem;
  color: #6b6b62;
  margin-top: 6px;
}

.featured-modal-confirm {
  display: block;
  width: 100%;
  height: 40px;
  margin-bottom: 0.5rem;
  border: 0;
  border-radius: 10px;
  background: #00633d;
  color: white;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;
}

.featured-modal-confirm:hover:not(:disabled) {
  background: #003d1f;
}

.featured-modal-confirm:disabled {
  background: #e5e0d1;
  color: #9b8b7f;
  cursor: not-allowed;
}

.featured-modal-cancel {
  display: block;
  width: 100%;
  height: 40px;
  border: 1px solid rgba(0, 99, 61, 0.25);
  border-radius: 10px;
  background: none;
  color: #6f7775;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.82rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;
}

.featured-modal-cancel:hover {
  background: #f9f4e8;
}

.featured-modal-fade {
  transition: opacity 0.2s ease;
}

.featured-modal-hidden {
  opacity: 0;
}
</style>
