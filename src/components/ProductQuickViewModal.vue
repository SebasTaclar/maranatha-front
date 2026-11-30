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
        <div class="qv-media">
          <div class="qv-hero">
            <img :src="activeImage" :alt="product.name" loading="lazy" decoding="async" />
            <span :class="['qv-status-badge', statusClass(product.status)]">{{
              statusText(product.status)
            }}</span>
            <span v-if="discountPercent > 0" class="qv-discount-badge">-{{ discountPercent }}%</span>
          </div>

          <div v-if="product.images?.length > 1" class="qv-thumbs" aria-label="Galería">
            <button
              v-for="(img, idx) in product.images"
              :key="img + idx"
              type="button"
              class="qv-thumb"
              :class="{ active: idx === activeImageIndex }"
              @click="activeImageIndex = idx"
              :aria-label="`Ver imagen ${idx + 1}`"
            >
              <img :src="img" :alt="`${product.name} - ${idx + 1}`" loading="lazy" decoding="async" />
            </button>
          </div>
        </div>

        <div class="qv-info">
          <div class="qv-eyebrow">{{ categoryLabel }}</div>
          <h2 class="qv-title">{{ product.name }}</h2>

          <div v-if="product.sku || product.brand" class="qv-meta-row">
            <span v-if="product.sku" class="qv-chip">SKU: {{ product.sku }}</span>
            <span v-if="product.brand" class="qv-chip">{{ product.brand }}</span>
          </div>

          <div class="qv-price">
            <span class="qv-price-current">${{ formatPrice(product.price) }} COP</span>
            <span
              v-if="product.originalPrice && product.originalPrice > product.price"
              class="qv-price-original"
              >${{ formatPrice(product.originalPrice) }} COP</span
            >
          </div>
          <p v-if="savings > 0" class="qv-savings">Ahorras ${{ formatPrice(savings) }} COP</p>

          <div v-if="product.description" class="qv-description">{{ product.description }}</div>

          <div v-if="product.colors?.length" class="qv-colors">
            <div class="qv-colors-title">Variantes</div>
            <div class="qv-colors-list">
              <button
                v-for="c in product.colors"
                :key="c"
                type="button"
                class="qv-color"
                :class="{ active: selectedColors.includes(c) }"
                @click="toggleColor(c)"
              >
                {{ c }}
              </button>
            </div>
            <p v-if="selectedColors.length > 0" class="qv-colors-count">
              {{ selectedColors.length }} variante(s) seleccionada(s)
            </p>
          </div>

          <div class="qv-actions">
            <p v-if="showSizeWarning" class="qv-warning">
              Selecciona al menos una variante antes de agregar
            </p>
            <p
              v-else-if="
                product.status === 'available' && product.colors?.length && selectedColors.length === 0
              "
              class="qv-hint"
            >
              Escoge tu(s) variante(s)
            </p>
            <button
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
              {{ product.status === 'available' ? 'Apoyar y Comprar' : statusText(product.status) }}
            </button>
            <div class="qv-impact">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                <path
                  d="M12 21s-7.5-4.9-9.5-9C1 8.5 3 5 6.5 5c2 0 3.5 1 5.5 3 2-2 3.5-3 5.5-3C21 5 23 8.5 21.5 12c-2 4.1-9.5 9-9.5 9z"
                />
              </svg>
              <span>Tu compra apoya nuestros programas sociales y comunitarios</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useQuotation, type QuotationProduct } from '@/composables/useQuotation'
import { useProducts } from '@/composables/useProducts'
import type { Product } from '@/types/ProductType'

const props = defineProps<{
  open: boolean
  product: Product | null
}>()

const emit = defineEmits<{ close: [] }>()

const { addToQuotation, openDrawer } = useQuotation()
const { categories, loadCategories, getCategoryById } = useProducts()

const activeImageIndex = ref(0)
const selectedColors = ref<string[]>([])
const observations = ref('')
const showSizeWarning = ref(false)

const toggleColor = (color: string) => {
  const idx = selectedColors.value.indexOf(color)
  if (idx > -1) selectedColors.value.splice(idx, 1)
  else selectedColors.value.push(color)
}

const categoryLabel = computed(() => {
  if (!props.product) return ''
  const id = String(props.product.category || '')
  const name = getCategoryById(id)?.name
  return (name || 'Sin categoría').toUpperCase()
})

const activeImage = computed(() => {
  const p = props.product
  if (!p) return ''
  const imgs = p.images || []
  return imgs[activeImageIndex.value] || imgs[0] || '/images/banner1.jpg'
})

const discountPercent = computed(() => {
  const p = props.product
  if (!p?.originalPrice || p.originalPrice <= p.price) return 0
  return Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100)
})

const savings = computed(() => {
  const p = props.product
  if (!p?.originalPrice || p.originalPrice <= p.price) return 0
  return p.originalPrice - p.price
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

  if (props.product.colors && props.product.colors.length > 0 && selectedColors.value.length === 0) {
    showSizeWarning.value = true
    setTimeout(() => {
      showSizeWarning.value = false
    }, 2500)
    return
  }

  const catName = getCategoryById(String(props.product.category || ''))?.name || ''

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
  }

  const sizesToAdd = selectedColors.value.length > 0 ? selectedColors.value : [undefined]
  for (const size of sizesToAdd) {
    addToQuotation(mapped, 1, size)
  }
  selectedColors.value = []
  observations.value = ''
  emit('close')
  openDrawer()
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
    selectedColors.value = []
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
  width: min(1100px, calc(100% - 24px));
  max-height: 96vh;
  overflow: auto;
  background: white;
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
  padding: 26px;
  display: grid;
  grid-template-columns: 0.85fr 1fr;
  gap: 28px;
}

/* ===== Media ===== */
.qv-media {
  display: flex;
  flex-direction: column;
}

.qv-hero {
  width: 100%;
  aspect-ratio: 1 / 1;
  overflow: hidden;
  border-radius: 18px;
  background: #fdf6e9;
  border: 1px solid rgba(215, 170, 103, 0.2);
  position: relative;
}

.qv-hero img {
  width: 100%;
  height: 100%;
  object-fit: cover;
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

.qv-thumbs {
  margin-top: 12px;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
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
  border-color: #00633d;
  box-shadow: 0 0 0 2px rgba(0, 99, 61, 0.15);
}

.qv-thumb img {
  width: 100%;
  height: 58px;
  object-fit: cover;
  display: block;
}

/* ===== Info ===== */
.qv-info {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.qv-eyebrow {
  display: inline-block;
  align-self: flex-start;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #00633d;
  background: rgba(0, 99, 61, 0.08);
  border-radius: 999px;
  padding: 0.32rem 0.85rem;
}

.qv-title {
  margin: 10px 0 0;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-size: 1.7rem;
  font-weight: 700;
  color: #003d1f;
  line-height: 1.2;
}

.qv-meta-row {
  margin-top: 10px;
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

.qv-price {
  margin-top: 16px;
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 10px;
  padding: 14px 16px;
  background: #fdf6e9;
  border-radius: 14px;
  border: 1px solid rgba(215, 170, 103, 0.25);
}

.qv-price-current {
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-size: 1.45rem;
  font-weight: 700;
  color: #00633d;
}

.qv-price-original {
  font-size: 0.95rem;
  color: #9b8b7f;
  text-decoration: line-through;
}

.qv-savings {
  margin: 6px 2px 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  color: #00633d;
}

.qv-description {
  margin-top: 16px;
  color: #4b5f55;
  line-height: 1.7;
  font-size: 0.92rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  white-space: pre-line;
}

/* ===== Variantes ===== */
.qv-colors {
  margin-top: 18px;
}

.qv-colors-title {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  color: #003d1f;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.qv-colors-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.qv-color {
  border: 1px solid rgba(215, 170, 103, 0.4);
  background: white;
  color: #003d1f;
  padding: 7px 15px;
  border-radius: 999px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

.qv-color:hover {
  border-color: #00633d;
  background: rgba(0, 99, 61, 0.05);
}

.qv-color.active {
  background: #00633d;
  border-color: #00633d;
  color: white;
  box-shadow: 0 2px 8px rgba(0, 99, 61, 0.25);
}

.qv-colors-count {
  margin: 8px 0 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.75rem;
  color: #6b5b4f;
}

/* ===== Acciones ===== */
.qv-actions {
  margin-top: auto;
  padding-top: 20px;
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

.qv-hint {
  margin: 0 0 10px;
  text-align: center;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  color: #6b5b4f;
}

@keyframes qv-pulse {
  50% {
    opacity: 0.55;
  }
}

.qv-add {
  width: 100%;
  height: 50px;
  border-radius: 14px;
  border: 0;
  background: #00633d;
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
  background: #003d1f;
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(0, 61, 31, 0.3);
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

.qv-impact {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 14px;
  background: rgba(0, 99, 61, 0.06);
  border: 1px dashed rgba(0, 99, 61, 0.35);
  border-radius: 12px;
  color: #00633d;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  font-weight: 600;
  text-align: center;
}

.qv-impact svg {
  flex-shrink: 0;
}

/* ===== Responsive ===== */
@media (max-width: 980px) {
  .qv-body {
    grid-template-columns: 1fr;
    padding: 20px;
    gap: 20px;
  }

  .qv-thumbs {
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }

  .qv-title {
    font-size: 1.4rem;
  }

  .qv-price-current {
    font-size: 1.25rem;
  }
}
</style>
