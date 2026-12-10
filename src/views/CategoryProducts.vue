<template>
  <div class="category-page">
    <!-- HERO -->
    <section class="hero">
      <div class="hero-inner">
        <div class="hero-text">
          <span class="hero-eyebrow">{{ pageTitle }}</span>
          <h1 class="hero-title">Lleva el mensaje puesto.<br />Transforma vidas con cada compra</h1>
          <p class="hero-description">{{ heroDescription }}</p>
          <a href="#productos-grid" class="hero-btn" @click.prevent="scrollToProducts">
            Explorar catálogo
          </a>
        </div>
        <div class="hero-media">
          <div v-if="collageImages.length >= 2" class="hero-collage">
            <img
              v-for="(img, i) in collageImages"
              :key="i"
              :src="img"
              :alt="pageTitle"
              :class="{ 'collage-tall': i === 0 }"
              loading="lazy"
              decoding="async"
              @error="handleImageError"
            />
          </div>
          <div v-else class="hero-single">
            <img
              :src="collageImages[0] || categoryImage || placeholderImage"
              :alt="pageTitle"
              loading="lazy"
              decoding="async"
              @error="handleImageError"
            />
          </div>
        </div>
      </div>
    </section>

    <div class="layout" :class="{ 'layout--filters-closed': !filtersOpen }">
      <main class="content">
        <div class="topbar">
          <div class="topbar-left">
            <button
              class="filters-toggle"
              :class="{ active: filtersOpen }"
              type="button"
              @click="filtersOpen = !filtersOpen"
              :aria-expanded="filtersOpen"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                <path
                  d="M7 3a1 1 0 0 1 1 1v1h11a1 1 0 1 1 0 2H8v1a1 1 0 1 1-2 0V4a1 1 0 0 1 1-1zm10 7a1 1 0 0 1 1 1v1h-4.17a3.001 3.001 0 0 1-5.66 0H4a1 1 0 1 1 0-2h4.17a3.001 3.001 0 0 1 5.66 0H17v-1a1 1 0 0 1 1-1zm-3 8a1 1 0 0 1 1 1v1h5a1 1 0 1 1 0 2h-5v1a1 1 0 1 1-2 0v-4a1 1 0 0 1 1-1z"
                />
              </svg>
              <span>Filtros</span>
              <svg
                class="toggle-chevron"
                viewBox="0 0 24 24"
                width="14"
                height="14"
                fill="currentColor"
              >
                <path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2" fill="none" />
              </svg>
            </button>

            <span class="meta-text">
              <span v-if="loading" class="animate-pulse">Cargando productos...</span>
              <span v-else
                ><strong>{{ filteredProducts.length }}</strong> productos</span
              >
            </span>
          </div>
          <div class="sort">
            <label class="sort-label" for="sort-select">Ordenar:</label>
            <select id="sort-select" v-model="sortBy" class="sort-select">
              <option value="featured">Destacados</option>
              <option value="price-asc">Menor precio</option>
              <option value="price-desc">Mayor precio</option>
              <option value="name">Nombre A-Z</option>
            </select>
          </div>
        </div>

        <div v-if="error" class="error-box">{{ error }}</div>

        <div v-if="loading" id="productos-grid" class="grid">
          <div v-for="i in 8" :key="i" class="card skeleton">
            <div class="skeleton-img"></div>
            <div class="card-info">
              <div class="skeleton-line w60"></div>
              <div class="skeleton-line w40"></div>
              <div class="skeleton-line w100"></div>
            </div>
          </div>
        </div>

        <div v-else-if="filteredProducts.length > 0" id="productos-grid" class="grid">
          <article
            v-for="p in paginatedProducts"
            :key="p.id"
            class="card"
            role="button"
            tabindex="0"
            @click="openQuickView(p)"
            @keydown.enter.prevent="openQuickView(p)"
          >
            <div class="card-media">
              <img
                :src="p.images[0] || placeholderImage"
                :alt="p.name"
                loading="lazy"
                decoding="async"
                @error="handleImageError"
              />
              <span :class="['impact-badge', statusClass(p.status)]">{{
                getStatusText(p.status)
              }}</span>
              <span
                v-if="p.originalPrice && p.originalPrice > p.price"
                class="discount-badge"
              >
                -{{ Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) }}%
              </span>
              <button
                class="heart-btn"
                :class="{ active: favorites.has(p.id) }"
                type="button"
                @click.stop="toggleFavorite(p.id)"
                :aria-label="favorites.has(p.id) ? 'Quitar de favoritos' : 'Agregar a favoritos'"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  :fill="favorites.has(p.id) ? '#00633d' : 'none'"
                  :stroke="favorites.has(p.id) ? '#00633d' : 'white'"
                  stroke-width="2"
                >
                  <path
                    d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"
                  />
                </svg>
              </button>
            </div>
            <div class="card-info">
              <h3 class="prod-name">{{ splitProductName(p.name).title }}</h3>
              <div
                v-if="plainPreview(p.description, 68, false)"
                class="prod-desc-preview-wrap"
              >
                <p class="prod-desc-preview">{{ plainPreview(p.description, 68, false) }}</p>
                <button class="see-more" type="button" @click.stop="openQuickView(p)">
                  Ver más
                </button>
              </div>
              <div class="price-row">
                <span class="price">${{ p.price.toLocaleString('es-CO') }} COP</span>
                <span
                  v-if="p.originalPrice && p.originalPrice > p.price"
                  class="old-price"
                  >${{ p.originalPrice.toLocaleString('es-CO') }}</span
                >
              </div>
              <p v-if="getPromotionText(getProductPromoFields(p).type, getProductPromoFields(p).discountPercent)" class="promo-note">
                {{ getPromotionText(getProductPromoFields(p).type, getProductPromoFields(p).discountPercent) }}
              </p>
              <button
                v-if="p.status === 'available'"
                class="add-btn"
                type="button"
                @click.stop="addProductToCart(p)"
              >
                Apoyar y Comprar
              </button>
              <button v-else disabled class="add-btn disabled">
                {{ p.status === 'out-of-stock' ? 'Agotado' : 'Próximamente' }}
              </button>
            </div>
          </article>
        </div>

        <div v-else class="empty">
          <p>No hay productos para mostrar.</p>
          <button class="clear-btn" @click="clearFilters">Limpiar filtros</button>
        </div>

        <div v-if="totalPages > 1" class="pagination">
          <button class="page-btn" :disabled="currentPage <= 1" @click="currentPage--">
            &lsaquo;
          </button>
          <button
            v-for="pg in visiblePages"
            :key="pg"
            :class="['page-btn', { active: pg === currentPage }]"
            @click="currentPage = pg"
          >
            {{ pg }}
          </button>
          <button class="page-btn" :disabled="currentPage >= totalPages" @click="currentPage++">
            &rsaquo;
          </button>
        </div>
      </main>

      <!-- FILTERS (right side, collapsible) -->
      <aside class="sidebar" v-show="filtersOpen">
        <div class="sidebar-head">
          <h3 class="sidebar-title">Filtros</h3>
          <button
            class="sidebar-close"
            type="button"
            @click="filtersOpen = false"
            aria-label="Cerrar filtros"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
              <path
                d="M6.4 5L5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4 17.6 5 12 10.6z"
              />
            </svg>
          </button>
        </div>

        <div class="search-box">
          <svg class="search-icon" viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path
              d="M10 2a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm8.707 17.293-4.387-4.387a9 9 0 1 0-1.414 1.414l4.387 4.387a1 1 0 0 0 1.414-1.414z"
            />
          </svg>
          <input v-model="searchTerm" class="search-input" type="search" placeholder="Buscar..." />
        </div>

        <h4 class="filter-label">Rango de Precio</h4>
        <div class="radio-list" role="radiogroup" aria-label="Rango de precio">
          <label class="radio-item" v-for="opt in priceOptions" :key="opt.value">
            <input type="radio" name="price" :value="opt.value" v-model="selectedPriceRange" />
            <span>{{ opt.label }}</span>
          </label>
        </div>

        <h4 class="filter-label" style="margin-top: 1.1rem">Estado</h4>
        <div class="radio-list" role="radiogroup" aria-label="Estado del producto">
          <label class="radio-item">
            <input type="radio" name="status" value="all" v-model="selectedStatus" />
            <span>Todos</span>
          </label>
          <label class="radio-item">
            <input type="radio" name="status" value="available" v-model="selectedStatus" />
            <span>Disponible</span>
          </label>
          <label class="radio-item">
            <input type="radio" name="status" value="coming-soon" v-model="selectedStatus" />
            <span>Próximamente</span>
          </label>
        </div>

        <label class="checkbox-item" style="margin-top: 1.1rem">
          <input type="checkbox" v-model="showOnlyFavorites" />
          <span>Mis favoritos</span>
          <span v-if="favorites.size > 0" class="fav-count">{{ favorites.size }}</span>
        </label>

        <button class="clear-btn" type="button" @click="clearFilters">Limpiar Filtros</button>
      </aside>
    </div>

    <Transition
      enter-active-class="transition-opacity duration-200"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-150"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="filtersOpen" class="filters-backdrop" @click="filtersOpen = false"></div>
    </Transition>
  </div>

  <!-- Size selection modal -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition-all duration-200"
      leave-active-class="transition-all duration-150"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="showSizeModal"
        class="fixed inset-0 z-[2300] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4"
        @click.self="resetSizeSelection"
      >
        <div class="relative bg-white rounded-2xl p-6 w-full max-w-md shadow-xl" @click.stop>
          <button
            type="button"
            @click="resetSizeSelection"
            aria-label="Cerrar"
            class="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-[#4b5f55] hover:bg-[#fdf6e9] hover:text-[#003d1f] transition-all"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
          <h4 class="font-callisto font-bold text-lg text-[#003d1f] mb-1">Escoge tu variante</h4>
          <p class="font-roundo text-xs text-[#5d6f66] mb-4">
            {{ selectedProduct ? splitProductName(selectedProduct.name).title : '' }}
          </p>
          <div v-if="hasDesignChoices" class="font-roundo text-xs font-bold text-[#003d1f] mb-2">
            Elige el color:
          </div>
          <div class="flex flex-wrap gap-2 mb-5">
            <button
              v-for="color in selectedProduct?.colors"
              :key="color"
              type="button"
              @click="toggleSize(color)"
              :class="[
                'px-4 py-2.5 rounded-xl border font-roundo text-sm font-semibold transition-all',
                selectedSizes.includes(color)
                  ? 'bg-[#003d1f] text-white border-[#003d1f]'
                  : 'bg-white text-[#003d1f] border-[#e5e0d1] hover:bg-[#003d1f] hover:text-white hover:border-[#003d1f]',
              ]"
            >
              {{ color }}
            </button>
          </div>
          <!-- Diseño por color: una fila por cada color elegido -->
          <div v-if="hasDesignChoices" class="mb-5">
            <template v-if="selectedSizes.length > 0">
              <div v-for="color in selectedSizes" :key="color" class="mb-3">
                <div class="flex items-center justify-between mb-1">
                  <div
                    class="font-roundo text-[10px] font-bold text-[#2d4f3e] uppercase tracking-wide"
                  >
                    {{ color }}
                  </div>
                  <span
                    v-if="designIndexFor(color) >= 0"
                    class="font-roundo text-[10px] text-[#5d6f66]"
                  >
                    Diseño {{ designIndexFor(color) + 1 }} seleccionado
                  </span>
                </div>
                <div class="flex flex-wrap gap-2">
                  <button
                    type="button"
                    @click="selectDesignForColor(color, -1)"
                    :aria-pressed="designIndexFor(color) === -1"
                    :class="[
                      'w-12 h-12 rounded-xl border-2 overflow-hidden p-1 transition-all font-roundo text-[9px] font-bold text-[#003d1f] flex items-center justify-center text-center leading-tight',
                      designIndexFor(color) === -1
                        ? 'border-[#2d4f3e] ring-1 ring-[#2d4f3e]'
                        : 'border-[#e5e0d1] hover:border-[#2d4f3e]',
                    ]"
                  >
                    Sin diseño
                  </button>
                  <button
                    v-for="(url, idx) in selectedDesignImages"
                    :key="idx"
                    type="button"
                    @mouseenter="hoverDesignUrl = url"
                    @mouseleave="hoverDesignUrl = null"
                    @click="selectDesignForColor(color, idx); hoverDesignUrl = null"
                    :aria-pressed="designIndexFor(color) === idx"
                    :class="[
                      'w-12 h-12 rounded-xl border-2 overflow-hidden p-0 transition-all',
                      designIndexFor(color) === idx
                        ? 'border-[#2d4f3e] ring-2 ring-[#2d4f3e] scale-110'
                        : 'border-[#e5e0d1] hover:border-[#2d4f3e] hover:scale-105',
                    ]"
                  >
                    <img
                      :src="url"
                      :alt="`Dise�o ${idx + 1}`"
                      class="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </button>
                </div>
                <div v-if="designUrlForSelected(color)" class="mt-2 flex items-center gap-2">
                  <img
                    :src="designUrlForSelected(color)"
                    :alt="`Dise�o seleccionado para ${color}`"
                    class="w-20 h-20 rounded-xl border-2 border-[#2d4f3e] object-cover shadow-sm"
                    loading="lazy"
                  />
                  <span class="font-roundo text-[10px] text-[#5d6f66]">Dise�o seleccionado</span>
                </div>
              </div>
            </template>
            <!-- Producto con solo diseños: un solo selector -->
            <template v-else>
              <div class="font-roundo text-xs font-bold text-[#003d1f] mb-2">
                Selecciona un diseño:
              </div>
              <div class="flex flex-wrap gap-2">
                <button
                  type="button"
                  @click="selectedDesignIndex = -1"
                  :aria-pressed="selectedDesignIndex === -1"
                  :class="[
                    'w-12 h-12 rounded-xl border-2 overflow-hidden p-1 transition-all font-roundo text-[9px] font-bold text-[#003d1f] flex items-center justify-center text-center leading-tight',
                    selectedDesignIndex === -1
                      ? 'border-[#2d4f3e] ring-1 ring-[#2d4f3e]'
                      : 'border-[#e5e0d1] hover:border-[#2d4f3e]',
                  ]"
                >
                  Sin diseño
                </button>
                <button
                  v-for="(url, idx) in selectedDesignImages"
                  :key="idx"
                  type="button"
                  @mouseenter="hoverDesignUrl = url"
                  @mouseleave="hoverDesignUrl = null"
                  @click="selectedDesignIndex = idx; hoverDesignUrl = null"
                  :aria-pressed="selectedDesignIndex === idx"
                  :class="[
                    'w-12 h-12 rounded-xl border-2 overflow-hidden p-0 transition-all',
                    selectedDesignIndex === idx
                      ? 'border-[#2d4f3e] ring-2 ring-[#2d4f3e] scale-110'
                      : 'border-[#e5e0d1] hover:border-[#2d4f3e] hover:scale-105',
                  ]"
                >
                  <img
                    :src="url"
                    :alt="`Dise�o ${idx + 1}`"
                    class="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              </div>
              <p class="font-roundo text-[10px] text-[#5d6f66] mt-1">
                {{
                  selectedDesignIndex === null
                    ? 'Selecciona un diseño'
                    : selectedDesignIndex === -1
                      ? 'Sin diseño'
                      : `Diseño ${selectedDesignIndex + 1} de ${selectedDesignImages.length}`
                }}
              </p>
              <div v-if="selectedGlobalDesignUrl" class="mt-3 flex items-center gap-2">
                <img
                  :src="selectedGlobalDesignUrl"
                  alt="Diseño seleccionado"
                  class="w-24 h-24 rounded-xl border-2 border-[#2d4f3e] object-cover shadow-sm"
                  loading="lazy"
                />
                <span class="font-roundo text-[10px] text-[#5d6f66]">Diseño seleccionado</span>
              </div>
            </template>
          </div>
          <p
            v-if="selectedSizes.length > 0"
            class="font-roundo text-xs text-[#5d6f66] mb-3 text-center"
          >
            {{ selectedSizes.length }} variante(s) seleccionada(s)
          </p>
          <p
            v-if="!canConfirmSize"
            class="font-roundo text-[11px] text-[#b3541e] mb-2 text-center"
          >
            Selecciona el color y el diseño para continuar
          </p>
          <button
            @click="confirmAddToCart"
            :disabled="!canConfirmSize"
            :class="[
              'w-full py-2.5 rounded-xl font-roundo text-sm font-medium transition-all mb-2',
              canConfirmSize
                ? 'bg-[#003d1f] text-white hover:bg-[#d7aa67] hover:text-[#003d1f]'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed',
            ]"
          >
            Agregar al carrito
          </button>
          <button
            @click="resetSizeSelection"
            class="w-full py-2.5 rounded-xl border border-[#e5e0d1] text-[#4b5f55] font-roundo text-sm font-medium hover:bg-[#fdf6e9] transition-all"
          >
            Cancelar
          </button>
        </div>
      </div>
    </Transition>
      <Transition
        enter-active-class="transition-all duration-150"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition-all duration-100"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="hoverDesignUrl"
          class="fixed inset-0 z-[2400] pointer-events-none flex items-center justify-center"
        >
          <img
            :src="hoverDesignUrl"
            alt="Vista previa del diseño"
            class="w-56 h-56 rounded-2xl bg-white object-contain border-2 border-[#2d4f3e] shadow-2xl p-2"
          />
        </div>
      </Transition>

  </Teleport>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProducts } from '@/composables/useProducts'
import {
  useQuotation,
  getProductPromoFields,
  getPromotionText,
  isDesignsEligible,
  getProductDesignImages,
  getProductVariantImages,
} from '@/composables/useQuotation'
import { useProductQuickView } from '@/composables/useProductQuickView'
import { plainPreview } from '@/utils/richText'
import type { Product } from '@/types/ProductType'

const props = defineProps<{ slug: string; title?: string }>()

const route = useRoute()
const { products, categories, loadProducts, loadCategories } = useProducts()
const { addToQuotation, openDrawer } = useQuotation()
const quickView = useProductQuickView()

const loading = ref(false)
const error = ref<string | null>(null)
const searchTerm = ref('')
const sortBy = ref<'featured' | 'price-asc' | 'price-desc' | 'name'>('featured')
const selectedPriceRange = ref<'all' | 'lt100' | '100-300' | '300-500' | 'gt500'>('all')
const selectedStatus = ref<'all' | 'available' | 'coming-soon'>('all')
const showOnlyFavorites = ref(false)
const currentPage = ref(1)
const perPage = 12
const favorites = ref<Set<string>>(
  new Set(JSON.parse(localStorage.getItem('pikiitos-favorites') || '[]')),
)
const showSizeModal = ref(false)
const selectedProduct = ref<Product | null>(null)
const selectedSizes = ref<string[]>([])
const filtersOpen = ref(true)

const mobileQuery = window.matchMedia('(max-width: 1024px)')
const handleMediaChange = () => {
  filtersOpen.value = !mobileQuery.matches
}
handleMediaChange()
mobileQuery.addEventListener('change', handleMediaChange)
onUnmounted(() => mobileQuery.removeEventListener('change', handleMediaChange))

const resetSizeSelection = () => {
  showSizeModal.value = false
  selectedSizes.value = []
  selectedDesignByColor.value = {}
  selectedDesignIndex.value = null
}

const placeholderImage = 'https://placehold.co/400x300/f5f0e8/003d1f?text=Maranatha+PHES'

const priceOptions = [
  { value: 'all' as const, label: 'Todos' },
  { value: 'lt100' as const, label: 'Menos de $100.000' },
  { value: '100-300' as const, label: '$100.000 - $300.000' },
  { value: '300-500' as const, label: '$300.000 - $500.000' },
  { value: 'gt500' as const, label: 'Mas de $500.000' },
]

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

const isShowAll = computed(() => props.slug === 'todos' || props.slug === 'all')
const isOfertas = computed(() => props.slug === 'ofertas')

const currentCategoryId = computed(() => {
  if (isShowAll.value) return null
  const slug = props.slug
  const direct = categories.value.find((c) => slugify(c.name) === slug)
  if (direct) return direct.id
  const relaxed = categories.value.find((c) => {
    const s = slugify(c.name)
    return s.includes(slug) || slug.includes(s)
  })
  return relaxed?.id ?? null
})

const currentCategory = computed(() => {
  if (!currentCategoryId.value) return null
  return categories.value.find((c) => c.id === currentCategoryId.value) || null
})

const pageTitle = computed(() => {
  if (props.title) return props.title
  if (isShowAll.value) return 'Tienda solidaria'
  if (isOfertas.value) return 'Ofertas'
  return currentCategory.value?.name || 'Tienda'
})

const heroDescription = computed(() => {
  if (currentCategory.value?.description) return currentCategory.value.description
  return 'Adquiere nuestras manillas, gorras y artículos oficiales. Todo lo recaudado apoya nuestros programas sociales y comunitarios.'
})

const categoryImage = computed(() => {
  if (currentCategory.value?.imageUrls && currentCategory.value.imageUrls.length > 0) {
    return currentCategory.value.imageUrls[0]
  }
  if (isShowAll.value) {
    return 'https://res.cloudinary.com/dlwzazojt/image/upload/v1795826272/Gemini_Generated_Image_q7yuvaq7yuvaq7yu_xefrgk.jpg'
  }
  if (isOfertas.value) {
    return 'https://res.cloudinary.com/dlwzazojt/image/upload/v1795826272/Gemini_Generated_Image_w16qzbw16qzbw16q_cltaah.jpg'
  }
  return null
})

const collageImages = computed(() => {
  // Si la categoría (o vista) tiene imagen de portada, se muestra solo esa
  if (categoryImage.value) {
    return [categoryImage.value]
  }
  const imgs: string[] = []
  for (const p of allProductsForView.value) {
    const im = p.images?.[0]
    if (im && !imgs.includes(im)) imgs.push(im)
    if (imgs.length >= 4) break
  }
  const fallback = categoryImage.value
  if (fallback && !imgs.includes(fallback)) imgs.push(fallback)
  return imgs
})

const allProductsForView = computed(() => {
  // El producto de donación (SKU DONACION, precio $1) es interno del flujo
  // de donaciones y no debe aparecer en la tienda pública
  const list = products.value.filter(
    (p) => p.status !== 'out-of-stock' && p.sku?.toUpperCase() !== 'DONACION',
  )
  if (isOfertas.value) {
    return list.filter((p) => p.originalPrice && p.originalPrice > p.price)
  }
  if (isShowAll.value) return list
  const id = currentCategoryId.value
  if (!id) return []
  return list.filter((p) => String(p.category) === String(id))
})

// Nombres de subcategoría del producto (viven en extraData, pueden ser string, array u objetos)
const getProductSubcategoryNames = (p: Product): string[] => {
  const raw = p.extraData
  let data: Record<string, unknown> = {}
  if (typeof raw === 'string') {
    try {
      data = JSON.parse(raw)
    } catch {
      data = {}
    }
  } else if (raw && typeof raw === 'object') {
    data = raw as Record<string, unknown>
  }
  const toName = (s: unknown): string => {
    if (typeof s === 'string') return s.trim()
    if (s && typeof s === 'object') {
      const n = (s as { name?: unknown }).name
      if (typeof n === 'string') return n.trim()
    }
    return ''
  }
  const sub = data.subcategory ?? data.subcategories
  if (Array.isArray(sub)) return sub.map(toName).filter(Boolean)
  if (typeof sub === 'string') return sub.split(',').map((s) => s.trim()).filter(Boolean)
  return []
}

const filteredProducts = computed(() => {
  const q = searchTerm.value.trim().toLowerCase()
  let list = allProductsForView.value

  if (q) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description || '').toLowerCase().includes(q) ||
        getProductSubcategoryNames(p).some((s) => {
          const ls = s.toLowerCase()
          return ls.includes(q) || q.includes(ls)
        }),
    )
  }

  list = list.filter((p) => {
    const price = p.price
    switch (selectedPriceRange.value) {
      case 'lt100':
        return price < 100000
      case '100-300':
        return price >= 100000 && price <= 300000
      case '300-500':
        return price > 300000 && price <= 500000
      case 'gt500':
        return price > 500000
      default:
        return true
    }
  })

  if (selectedStatus.value !== 'all') {
    list = list.filter((p) => p.status === selectedStatus.value)
  }

  if (showOnlyFavorites.value) {
    list = list.filter((p) => favorites.value.has(p.id))
  }

  if (sortBy.value === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
  if (sortBy.value === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
  if (sortBy.value === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
  return list
})

const totalPages = computed(() => Math.ceil(filteredProducts.value.length / perPage))

const paginatedProducts = computed(() => {
  const start = (currentPage.value - 1) * perPage
  return filteredProducts.value.slice(start, start + perPage)
})

const visiblePages = computed(() => {
  const pages: number[] = []
  const total = totalPages.value
  const current = currentPage.value
  const start = Math.max(1, current - 2)
  const end = Math.min(total, current + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

function categoryName(categoryId: string): string {
  return (
    categories.value.find((c) => String(c.id) === String(categoryId))?.name?.toUpperCase() || ''
  )
}

// El nombre del producto puede traer "Título | Subtítulo" separados por barra
// vertical; sin separador se muestra el nombre completo y no hay subtítulo
function splitProductName(name: string): { title: string; subtitle: string } {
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

function getStatusText(status: string) {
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

function statusClass(status: string) {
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

// ===== Diseños (extraData.designImages): selección visual junto al color =====
const selectedDesignIndex = ref<number | null>(null)
const hoverDesignUrl = ref<string | null>(null)

const selectedGlobalDesignUrl = computed(() =>
  selectedDesignIndex.value !== null && selectedDesignIndex.value >= 0
    ? selectedDesignImages.value[selectedDesignIndex.value] || ''
    : '',
)
const selectedDesignByColor = ref<Record<string, number>>({})

const selectedDesignImages = computed<string[]>(() => getProductDesignImages(selectedProduct.value))

const selectedDesignsEligible = computed(() =>
  selectedProduct.value
    ? isDesignsEligible(selectedProduct.value, categoryName(selectedProduct.value.category))
    : false,
)

const hasDesignChoices = computed(
  () => selectedDesignsEligible.value && selectedDesignImages.value.length > 0,
)

const selectedVariantImagesMap = computed<Record<string, string>>(() =>
  getProductVariantImages(selectedProduct.value),
)

function designIndexFor(color: string): number {
  const idx = selectedDesignByColor.value[color]
  return typeof idx === 'number' ? idx : -1
}

function designChosenFor(color: string): boolean {
  return typeof selectedDesignByColor.value[color] === 'number'
}

function selectDesignForColor(color: string, idx: number) {
  selectedDesignByColor.value = { ...selectedDesignByColor.value, [color]: idx }
}

function designLabelFor(color: string): string {
  const idx = designIndexFor(color)
  return idx >= 0 ? `Diseño ${idx + 1}` : ''
}

const canConfirmSize = computed(() => {
  if (!selectedProduct.value) return false
  const hasColors = (selectedProduct.value.colors?.length ?? 0) > 0
  if (hasColors) {
    if (selectedSizes.value.length === 0) return false
    if (hasDesignChoices.value) return selectedSizes.value.every((color) => designChosenFor(color))
    return true
  }
  if (hasDesignChoices.value) return selectedDesignIndex.value !== null
  return true
})

function addProductToCart(p: Product) {
  const promo = getProductPromoFields(p)
  if ((p.colors && p.colors.length > 0) || hasDesignChoices.value) {
    selectedProduct.value = p
    selectedSizes.value = []
    selectedDesignByColor.value = {}
    selectedDesignIndex.value = null
    showSizeModal.value = true
  } else {
    addToQuotation(
      {
        id: p.id,
        name: p.name,
        sku: p.sku || 'N/A',
        brand: p.brand || 'N/A',
        price: p.price,
        image: p.images?.[0] || '',
        category: String(p.category || ''),
        categoryName: categoryName(p.category),
        description: p.description,
        inStock: p.status === 'available',
        originalPrice: p.originalPrice,
        type: promo.type,
        aplicaIva: promo.aplicaIva,
        discountPercent: promo.discountPercent,
      },
      1,
    )
    openDrawer()
  }
}

function toggleSize(size: string) {
  const idx = selectedSizes.value.indexOf(size)
  if (idx > -1) selectedSizes.value.splice(idx, 1)
  else selectedSizes.value.push(size)
}

function confirmAddToCart() {
  if (!selectedProduct.value) return
  const p = selectedProduct.value
  const promo = getProductPromoFields(p)

  const buildProduct = (color: string, designImage: string) => ({
    id: p.id,
    name: p.name,
    sku: p.sku || 'N/A',
    brand: p.brand || 'N/A',
    price: p.price,
    image: designImage || selectedVariantImagesMap.value[color] || p.images?.[0] || '',
    category: String(p.category || ''),
    categoryName: categoryName(p.category),
    description: p.description,
    inStock: p.status === 'available',
    originalPrice: p.originalPrice,
    type: promo.type,
    aplicaIva: promo.aplicaIva,
    discountPercent: promo.discountPercent,
  })

  if (selectedSizes.value.length > 0) {
    // Una línea por cada color, cada una con SU diseño asignado
    for (const color of selectedSizes.value) {
      const designImage = selectedDesignsEligible.value ? designUrlForSelected(color) : ''
      const characteristic = [color, designLabelFor(color)].filter(Boolean).join(' | ')
      addToQuotation(buildProduct(color, designImage), 1, characteristic || undefined)
    }
  } else {
    // Producto con solo diseños: una línea con el diseño global elegido
    const designImage =
      selectedDesignsEligible.value && selectedDesignIndex.value !== null
        ? selectedDesignImages.value[selectedDesignIndex.value] || ''
        : ''
    const characteristic =
      designImage && selectedDesignIndex.value !== null && selectedDesignIndex.value >= 0
        ? `Dise�o ${selectedDesignIndex.value + 1}`
        : undefined
    addToQuotation(buildProduct('', designImage), 1, characteristic)
  }
  showSizeModal.value = false
  selectedProduct.value = null
  selectedSizes.value = []
  selectedDesignByColor.value = {}
  openDrawer()
}

// Diseño del color elegido (por producto seleccionado en el modal)
function designUrlForSelected(color: string): string {
  const idx = designIndexFor(color)
  return idx >= 0 ? selectedDesignImages.value[idx] || '' : ''
}

function openQuickView(p: Product) {
  quickView.open(p)
}

function handleImageError(e: Event) {
  const img = e.target as HTMLImageElement
  if (img.src !== placeholderImage) img.src = placeholderImage
}

function clearFilters() {
  searchTerm.value = ''
  sortBy.value = 'featured'
  selectedPriceRange.value = 'all'
  selectedStatus.value = 'all'
  showOnlyFavorites.value = false
  currentPage.value = 1
}

function scrollToProducts() {
  document.getElementById('productos-grid')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function toggleFavorite(id: string) {
  if (favorites.value.has(id)) {
    favorites.value.delete(id)
  } else {
    favorites.value.add(id)
  }
  favorites.value = new Set(favorites.value)
  localStorage.setItem('pikiitos-favorites', JSON.stringify([...favorites.value]))
}

watch([searchTerm, selectedPriceRange, selectedStatus, showOnlyFavorites, sortBy], () => {
  currentPage.value = 1
})

watch(
  () => props.slug,
  () => {
    clearFilters()
    error.value = null
    applySubcategoriaQuery()
  },
)

// Permite llegar al catálogo con ?subcategoria=X desde el menú
const applySubcategoriaQuery = () => {
  const sub = route.query.subcategoria
  if (typeof sub === 'string' && sub.trim()) {
    searchTerm.value = sub.trim()
  } else {
    searchTerm.value = ''
  }
}

watch(
  () => route.query.subcategoria,
  () => {
    applySubcategoriaQuery()
  },
  { immediate: true },
)

watch(filtersOpen, (open) => {
  document.body.style.overflow = open && mobileQuery.matches ? 'hidden' : ''
})

onMounted(async () => {
  loading.value = true
  error.value = null
  try {
    if (categories.value.length === 0) await loadCategories()
    if (products.value.length === 0) await loadProducts()
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Error al cargar productos'
  } finally {
    loading.value = false
  }
})

defineOptions({ name: 'CategoryProductsView' })
</script>

<style scoped>
.category-page {
  width: 100%;
  padding-top: 10px;
  background: #fdf6e9;
  min-height: 100vh;
}

/* ===== HERO ===== */
.hero {
  max-width: 1360px;
  margin: 0 auto 1.25rem;
  padding: 0 2rem;
}

.hero-inner {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: 2rem;
  align-items: center;
  background: white;
  border-radius: 18px;
  padding: 2rem 2.5rem;
  box-shadow: 0 4px 20px rgba(0, 61, 31, 0.08);
  border: 1px solid rgba(215, 170, 103, 0.12);
  overflow: hidden;
}

.hero-eyebrow {
  display: inline-block;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  color: #d7aa67;
  background: rgba(215, 170, 103, 0.12);
  border-radius: 999px;
  padding: 0.3rem 0.9rem;
  margin-bottom: 0.75rem;
}

.hero-title {
  margin: 0;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-size: 2rem;
  font-weight: 700;
  line-height: 1.2;
  color: #003d1f;
}

.hero-description {
  margin: 0.9rem 3rem 0 0;
  color: #4b5f55;
  line-height: 1.6;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.95rem;
  text-align: justify;
}

.hero-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 1.25rem;
  padding: 0.7rem 1.6rem;
  background: #00633d;
  color: white;
  border-radius: 999px;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 0.88rem;
  text-decoration: none;
  transition: all 0.2s;
  cursor: pointer;
}

.hero-btn:hover {
  background: #003d1f;
  transform: translateY(-1px);
  box-shadow: 0 4px 14px rgba(0, 61, 31, 0.25);
}

.hero-media {
  min-width: 0;
}

.hero-collage {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  grid-auto-rows: 104px;
  gap: 8px;
}

.hero-collage img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 10px;
  display: block;
}

.collage-tall {
  grid-row: span 2;
}

.hero-single img {
  width: 100%;
  max-height: 300px;
  object-fit: cover;
  border-radius: 12px;
  display: block;
}

/* ===== LAYOUT (filters on the right) ===== */
.layout {
  max-width: 1360px;
  margin: 0 auto;
  padding: 1rem 2rem 3rem;
  display: grid;
  grid-template-columns: 1fr 280px;
  gap: 1.5rem;
  align-items: start;
}

.layout--filters-closed {
  grid-template-columns: 1fr;
}

.content {
  min-width: 0;
}

/* ===== SIDEBAR / FILTERS ===== */
.sidebar {
  background: white;
  border-radius: 16px;
  padding: 1.25rem;
  box-shadow: 0 4px 20px rgba(0, 61, 31, 0.08);
  border: 1px solid rgba(215, 170, 103, 0.12);
  height: fit-content;
  position: sticky;
  top: 100px;
}

.sidebar-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.sidebar-title {
  margin: 0;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
  color: #003d1f;
}

.sidebar-close {
  display: flex;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: none;
  background: #fdf6e9;
  color: #4b5f55;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.sidebar-close:hover {
  background: rgba(215, 170, 103, 0.2);
  color: #003d1f;
}

.filters-backdrop {
  display: none;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background: #fdf6e9;
  border: 1px solid rgba(215, 170, 103, 0.2);
  border-radius: 999px;
  padding: 0.5rem 0.75rem;
  margin-bottom: 1.25rem;
}

.search-icon {
  color: #5d6f66;
  flex-shrink: 0;
}

.search-input {
  border: 0;
  outline: 0;
  width: 100%;
  font-size: 0.85rem;
  background: transparent;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.search-input::placeholder {
  color: #5d6f66;
  opacity: 0.6;
}

.filter-label {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  color: #003d1f;
  margin: 0 0 0.6rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.radio-list {
  display: grid;
  gap: 0.45rem;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.88rem;
  color: #4b5f55;
  cursor: pointer;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.radio-item input[type='radio'] {
  accent-color: #00633d;
  width: 15px;
  height: 15px;
}

.checkbox-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.88rem;
  color: #4b5f55;
  cursor: pointer;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.checkbox-item input[type='checkbox'] {
  accent-color: #00633d;
  width: 15px;
  height: 15px;
}

.fav-count {
  background: #c0564c;
  color: white;
  font-size: 0.65rem;
  font-weight: 700;
  padding: 0.1rem 0.4rem;
  border-radius: 999px;
  min-width: 18px;
  text-align: center;
}

.clear-btn {
  margin-top: 1.25rem;
  width: 100%;
  height: 40px;
  border-radius: 999px;
  background: white;
  border: 1px solid rgba(215, 170, 103, 0.3);
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.clear-btn:hover {
  background: #fdf6e9;
  border-color: #d7aa67;
}

/* ===== TOPBAR ===== */
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.topbar-left {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.filters-toggle {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  height: 40px;
  padding: 0 1rem;
  border-radius: 999px;
  background: white;
  border: 1px solid rgba(215, 170, 103, 0.3);
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.filters-toggle:hover,
.filters-toggle.active {
  background: #003d1f;
  border-color: #003d1f;
  color: white;
}

.toggle-chevron {
  transition: transform 0.2s;
}

.filters-toggle.active .toggle-chevron {
  transform: rotate(180deg);
}

.meta-text {
  font-size: 0.88rem;
  color: #4b5f55;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.meta-text strong {
  color: #003d1f;
  font-weight: 700;
}

.sort {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.sort-label {
  font-size: 0.85rem;
  color: #4b5f55;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.sort-select {
  height: 40px;
  border-radius: 999px;
  border: 1px solid rgba(215, 170, 103, 0.2);
  padding: 0 0.9rem;
  background: white;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.85rem;
}

.error-box {
  background: rgba(220, 38, 38, 0.08);
  border: 1px solid rgba(220, 38, 38, 0.2);
  color: rgba(220, 38, 38, 0.9);
  padding: 0.75rem 1rem;
  border-radius: 12px;
  margin-bottom: 1rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.88rem;
}

/* ===== GRID & CARDS ===== */
.grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1.25rem;
}

@media (max-width: 1280px) {
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 1024px) {
  .grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
@media (max-width: 640px) {
  .grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 0.75rem;
  }
}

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

/* Máximo 2 líneas garantizado; el botón "Ver más" se ancla al final de la
   2ª línea con fondo difuminado que cubre cualquier texto desbordado */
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
  display: flex;
  align-items: baseline;
  gap: 0.4rem;
}

.price {
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  font-size: 1.1rem;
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
  margin-top: 0.75rem;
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

/* ===== SKELETON ===== */
.skeleton {
  pointer-events: none;
}
.skeleton-img {
  aspect-ratio: 1 / 1;
  background: linear-gradient(90deg, #f3efe2 25%, #e8e2cf 50%, #f3efe2 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}
.skeleton-line {
  height: 12px;
  border-radius: 999px;
  background: #f3efe2;
  margin: 8px auto 0;
}
.skeleton-line:first-child {
  margin-top: 14px;
}
.w40 {
  width: 40%;
}
.w60 {
  width: 60%;
}
.w100 {
  width: 90%;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

.empty {
  text-align: center;
  padding: 3rem 0;
  color: #4b5f55;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

/* ===== PAGINATION ===== */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  margin-top: 2rem;
}

.page-btn {
  min-width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid rgba(215, 170, 103, 0.2);
  background: white;
  color: #4b5f55;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 600;
  font-size: 0.85rem;
  cursor: pointer;
  transition: all 0.2s;
}

.page-btn:hover:not(:disabled) {
  background: #fdf6e9;
  border-color: #d7aa67;
}
.page-btn:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}
.page-btn.active {
  background: #003d1f;
  color: white;
  border-color: #003d1f;
}

/* ===== TABLET: filters as right drawer ===== */
@media (max-width: 1024px) {
  .layout {
    grid-template-columns: 1fr;
  }

  .layout--filters-closed {
    grid-template-columns: 1fr;
  }

  .filters-backdrop {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.4);
    z-index: 1100;
  }

  .sidebar {
    position: fixed;
    top: 0;
    right: 0;
    bottom: 0;
    width: min(320px, 88vw);
    border-radius: 16px 0 0 16px;
    z-index: 1200;
    overflow-y: auto;
    animation: slide-in 0.25s ease;
  }
}

@keyframes slide-in {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

/* ===== MOBILE ===== */
@media (max-width: 640px) {
  .category-page {
    padding-top: 0;
  }

  .hero {
    padding: 0 1rem;
    margin-bottom: 1rem;
  }

  .hero-inner {
    grid-template-columns: 1fr;
    padding: 1.25rem;
    gap: 1rem;
    border-radius: 14px;
  }

  .hero-title {
    font-size: 1.35rem;
  }

  .hero-description {
    margin-right: 0;
    font-size: 0.85rem;
  }

  .hero-btn {
    padding: 0.55rem 1.2rem;
    font-size: 0.8rem;
  }

  .hero-collage {
    grid-auto-rows: 64px;
  }

  .layout {
    padding: 0.75rem 1rem 2rem;
    gap: 1rem;
  }

  .topbar {
    flex-wrap: wrap;
  }

  .filters-toggle {
    height: 36px;
    padding: 0 0.8rem;
    font-size: 0.78rem;
  }

  .meta-text {
    font-size: 0.8rem;
  }

  .sort-select {
    height: 36px;
    font-size: 0.8rem;
    padding: 0 0.7rem;
  }

  .card {
    border-radius: 14px;
  }

  .card-info {
    padding: 0.6rem 0.6rem 0.75rem;
  }

  .prod-name {
    font-size: 0.85rem;
    -webkit-line-clamp: 2;
  }

  .prod-desc-preview,
  .see-more {
    font-size: 0.7rem;
  }

  .see-more {
    padding-left: 1.3rem;
  }

  .price {
    font-size: 0.85rem;
  }

  .old-price {
    font-size: 0.65rem;
  }

  .add-btn {
    height: 30px;
    font-size: 0.7rem;
    border-radius: 8px;
    margin-top: 0.5rem;
  }

  .impact-badge {
    padding: 0.2rem 0.45rem;
    font-size: 0.55rem;
    border-radius: 6px;
    top: 0.45rem;
    left: 0.45rem;
  }

  .discount-badge {
    padding: 0.18rem 0.45rem;
    font-size: 0.6rem;
    border-radius: 6px;
    bottom: 0.45rem;
    left: 0.45rem;
  }

  .heart-btn {
    width: 26px;
    height: 26px;
    top: 0.45rem;
    right: 0.45rem;
  }

  .heart-btn svg {
    width: 13px;
    height: 13px;
  }

  .pagination {
    gap: 0.25rem;
    margin-top: 1.5rem;
  }

  .page-btn {
    min-width: 32px;
    height: 32px;
    font-size: 0.8rem;
  }
}
</style>
