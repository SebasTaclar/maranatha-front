<template>
  <section class="products-section">
    <div class="products-container">
      <!-- Section Header -->
      <div class="section-header">
        <div class="section-header-title">
          <p class="products-eyebrow">Lo más querido</p>
          <h2>Productos Destacados</h2>
          <p class="section-header-sub">
            Piezas hechas con amor por nuestra comunidad. Cada compra apoya la labor de
            Fundación Maranatha PHES.
          </p>
        </div>

        <div class="section-header-actions">
          <div class="nav-arrows">
            <button
              class="nav-arrow"
              :disabled="!canScrollLeft"
              aria-label="Anterior"
              @click="scrollLeft"
            >
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button
              class="nav-arrow"
              :disabled="!canScrollRight"
              aria-label="Siguiente"
              @click="scrollRight"
            >
              <i class="fa-solid fa-chevron-right"></i>
            </button>
          </div>
          <RouterLink to="/productos" class="products-cta">
            Ver todos
            <i class="fa-solid fa-arrow-right"></i>
          </RouterLink>
        </div>
      </div>

      <!-- Products Carousel -->
      <div class="products-carousel">
        <!-- Loading skeleton -->
        <div v-if="loading" class="products-track is-loading">
          <div v-for="i in 4" :key="i" class="product-slide">
            <div class="skeleton-card">
              <div class="skeleton-img"></div>
              <div class="skeleton-body">
                <div class="skeleton-line w-3-4"></div>
                <div class="skeleton-line w-1-2"></div>
                <div class="skeleton-line w-1-3"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Actual products -->
        <div
          v-else-if="featuredProducts.length > 0"
          ref="scrollContainer"
          class="products-track"
          @scroll="updateScrollState"
        >
          <div
            v-for="product in featuredProducts"
            :key="product.id"
            class="product-slide"
          >
            <FeaturedProductCard
              :product="product"
              @quick-view="openQuickView"
            />
          </div>
        </div>

        <!-- Empty state -->
        <div v-else class="products-empty">
          <p>Por el momento no hay productos destacados. Vuelve a visitarnos pronto.</p>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import FeaturedProductCard from '@/components/FeaturedProductCard.vue'
import { useProducts } from '@/composables/useProducts'
import { useProductQuickView } from '@/composables/useProductQuickView'

const { products, loading, loadProducts, categories, loadCategories } = useProducts()
const { open: openQuickView } = useProductQuickView()

const scrollContainer = ref<HTMLElement | null>(null)
const canScrollLeft = ref(false)
const canScrollRight = ref(true)

const scrollAmount = 320

const scrollLeft = () => {
  scrollContainer.value?.scrollBy({ left: -scrollAmount, behavior: 'smooth' })
}

const scrollRight = () => {
  scrollContainer.value?.scrollBy({ left: scrollAmount, behavior: 'smooth' })
}

const updateScrollState = () => {
  const el = scrollContainer.value
  if (!el) return
  canScrollLeft.value = el.scrollLeft > 10
  canScrollRight.value = el.scrollLeft < el.scrollWidth - el.clientWidth - 10
}

onMounted(async () => {
  if (categories.value.length === 0) await loadCategories()
  await loadProducts()
  updateScrollState()
})

onUnmounted(() => {})

const featuredProducts = computed(() => {
  return products.value.filter(p => p.isShowcase && p.status !== 'out-of-stock')
})

defineOptions({ name: 'ProductsSection' })
</script>

<style scoped>
.products-section {
  background: #f9f4e8;
  color: #283734;
}

.products-container {
  max-width: 92rem;
  margin: 0 auto;
  padding: 5.5rem 2rem 6rem;
}

/* ===== HEADER ===== */
.section-header {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  margin-bottom: 2.75rem;
}

.section-header-title {
  max-width: 36rem;
}

.products-eyebrow {
  color: #806850;
  font-family: 'Callisto MT', 'Roundo', sans-serif;
  font-size: 1.1rem;
  font-weight: 700;
}

.section-header-title h2 {
  margin-top: 0.35rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: clamp(1.75rem, 3vw, 2.3rem);
  font-weight: 700;
  line-height: 1.05;
  color: #003d1f;
}

.section-header-sub {
  margin-top: 1rem;
  color: #6f7775;
  font-size: 0.95rem;
  line-height: 1.65;
}

.section-header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.nav-arrows {
  display: flex;
  gap: 0.5rem;
}

.nav-arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border: 1px solid rgba(0, 61, 31, 0.18);
  border-radius: 9999px;
  background: #ffffff;
  color: #003d1f;
  font-size: 0.8rem;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    border-color 0.2s ease,
    transform 0.15s ease;
}

.nav-arrow:hover:not(:disabled) {
  background: #003d1f;
  border-color: #003d1f;
  color: #ffffff;
  transform: translateY(-1px);
}

.nav-arrow:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.products-cta {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.65rem 1.5rem;
  border-radius: 9999px;
  background: #d7aa67;
  color: #003d1f;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
  font-weight: 800;
  text-transform: uppercase;
  text-decoration: none;
  white-space: nowrap;
  transition:
    background 0.2s ease,
    transform 0.15s ease;
}

.products-cta:hover {
  background: #e4bd80;
  transform: translateY(-2px);
}

.products-cta i {
  font-size: 0.7rem;
}

/* ===== CARRUSEL ===== */
.products-track {
  display: flex;
  gap: 1.15rem;
  overflow-x: auto;
  padding-bottom: 0.5rem;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.products-track::-webkit-scrollbar {
  display: none;
}

.products-track.is-loading {
  overflow: hidden;
}

.product-slide {
  flex-shrink: 0;
  width: calc(50% - 0.575rem);
  display: flex;
}

.product-slide :deep(.card) {
  flex: 1;
  width: 100%;
}

@media (min-width: 700px) {
  .product-slide {
    width: calc(33.333% - 0.77rem);
  }
}

@media (min-width: 1024px) {
  .product-slide {
    width: calc(25% - 0.86rem);
  }
}

.products-empty {
  padding: 3.5rem 1.5rem;
  border-radius: 1.1rem;
  background: #ffffff;
  box-shadow: 0 5px 16px rgba(40, 55, 52, 0.06);
  text-align: center;
}

.products-empty p {
  margin: 0;
  color: #6f7775;
  font-size: 1rem;
}

/* ===== SKELETON ===== */
.skeleton-card {
  pointer-events: none;
  overflow: hidden;
  border-radius: 1rem;
  background: #ffffff;
  box-shadow: 0 5px 16px rgba(40, 55, 52, 0.06);
}

.skeleton-img {
  aspect-ratio: 3 / 4;
  background: linear-gradient(90deg, #f1ead9 25%, #e9e0cb 50%, #f1ead9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.skeleton-body {
  display: grid;
  gap: 0.65rem;
  padding: 1rem;
}

.skeleton-line {
  height: 12px;
  border-radius: 999px;
  background: linear-gradient(90deg, #f1ead9 25%, #e9e0cb 50%, #f1ead9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

.w-3-4 {
  width: 75%;
}

.w-1-2 {
  width: 50%;
}

.w-1-3 {
  width: 33%;
}

@keyframes shimmer {
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
}

/* ===== RESPONSIVE ===== */
@media (max-width: 700px) {
  .products-container {
    padding: 3.5rem 1.5rem 4rem;
  }

  .section-header-actions {
    width: 100%;
    justify-content: space-between;
  }

  .section-header-sub {
    font-size: 0.9rem;
  }
}
</style>
