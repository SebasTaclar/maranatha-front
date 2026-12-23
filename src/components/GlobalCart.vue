<template>
  <div v-if="!isAdminRoute" class="global-quotation">
    <!-- Drawer overlay -->
    <div v-if="isDrawerOpen" class="drawer-overlay" @click="closeDrawer">
      <div class="drawer-panel" @click.stop>
        <!-- Header -->
        <div class="drawer-header">
          <div class="drawer-header-content">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
              <line x1="3" y1="6" x2="21" y2="6"/>
              <path d="M16 10a4 4 0 01-8 0"/>
            </svg>
            <h3>Mi Carrito</h3>
          </div>
          <div class="drawer-header-actions">
            <button v-if="quotationItems.length > 0" type="button" @click="clearQuotation" class="drawer-clear-btn" aria-label="Limpiar carrito">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 6h18"/>
                <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
              </svg>
              Limpiar
            </button>
            <button type="button" @click="closeDrawer" class="drawer-close-btn" aria-label="Cerrar carrito">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="m18 6-12 12"/>
                <path d="m6 6 12 12"/>
              </svg>
            </button>
          </div>
        </div>

        <!-- Content -->
        <div class="drawer-content">
          <div v-if="quotationItems.length === 0" class="drawer-empty">
            <div class="empty-bag">
              <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
            </div>
            <p class="empty-title">Tu carrito esta vacio</p>
            <span class="empty-sub">Agrega productos desde el catalogo</span>
            <button type="button" @click="closeDrawer" class="empty-btn">Explorar productos</button>
          </div>

          <div v-else class="drawer-items">
            <div v-for="group in groupedItems" :key="group.id" class="drawer-item">
              <img :src="group.image" :alt="group.name" class="drawer-item-image" />
              <div class="drawer-item-info">
                <div class="drawer-item-header">
                  <h4 class="drawer-item-name">{{ mainTitle(group.name) }}</h4>
                  <button
                    v-if="group.lines.length === 1"
                    type="button"
                    class="drawer-item-remove"
                    @click="removeFromQuotation(group.lines[0].id, group.lines[0].characteristic)"
                    aria-label="Eliminar producto"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <path d="M3 6h18"/>
                      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                    </svg>
                  </button>
                </div>

                <div class="drawer-item-tags">
                  <span v-if="group.categoryName" class="tag tag-category">{{ group.categoryName }}</span>
                </div>

                <div class="drawer-line-list">
                  <div v-for="line in group.lines" :key="lineKey(line)" class="drawer-line">
                    <div class="drawer-line-main">
                      <span v-if="line.characteristic" class="tag tag-size">{{ line.characteristic }}</span>
                      <div class="drawer-item-quantity">
                        <button
                          type="button"
                          class="qty-btn"
                          @click="updateQuantity(line.id, line.quantity - 1, line.characteristic)"
                          aria-label="Disminuir cantidad"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        </button>
                        <span class="qty-value">{{ line.quantity }}</span>
                        <button
                          type="button"
                          class="qty-btn qty-plus"
                          @click="updateQuantity(line.id, line.quantity + 1, line.characteristic)"
                          aria-label="Aumentar cantidad"
                        >
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                        </button>
                      </div>
                      <span v-if="line.price" class="drawer-item-price">${{ getLineCharged(line).toLocaleString('es-CO') }}</span>
                      <button
                        v-if="group.lines.length > 1"
                        type="button"
                        class="drawer-item-remove drawer-line-remove"
                        @click="removeFromQuotation(line.id, line.characteristic)"
                        aria-label="Eliminar variante"
                      >
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M3 6h18"/>
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
                <p v-if="(detailById.get(group.id)?.percent || 0) > 0" class="drawer-item-discount">
                  {{ discountAppliedText(group) }}
                </p>
                <p v-else-if="(detailById.get(group.id)?.unitsToDiscount || 0) > 0" class="drawer-item-hint">
                  Agrega {{ detailById.get(group.id)?.unitsToDiscount }} unidad(es) más para obtener {{ group.lines[0].discountPercent }}% de descuento
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div v-if="quotationItems.length > 0" class="drawer-footer">
          <div class="drawer-summary">
            <div class="summary-row">
              <span class="summary-count">{{ totalItems }} {{ totalItems === 1 ? 'producto' : 'productos' }}</span>
              <span v-if="discountTotal > 0" class="summary-discount">-${{ discountTotal.toLocaleString('es-CO') }} descuento</span>
            </div>
            <div class="summary-row">
              <span class="summary-count">Total</span>
              <span v-if="finalTotal > 0" class="summary-total">${{ finalTotal.toLocaleString('es-CO') }}</span>
            </div>
            <p class="cart-shipping-free-note">{{ t('checkout.shippingFreeFrom') }}</p>
          </div>
          <div class="drawer-actions">
            <button type="button" @click="closeDrawer" class="btn-continue">
              Seguir explorando
            </button>
            <button type="button" @click="goToCheckout" class="btn-checkout">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
                <line x1="3" y1="6" x2="21" y2="6"/>
                <path d="M16 10a4 4 0 01-8 0"/>
              </svg>
              Comprar ahora
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import {
  useQuotation,
  getLineChargedTotal,
  PRODUCT_TYPE_LITERATURE,
} from '@/composables/useQuotation'
import { useProducts } from '@/composables/useProducts'
import type { QuotationItem } from '@/composables/useQuotation'

const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { products } = useProducts()

const {
  quotationItems,
  isDrawerOpen,
  totalItems,
  discountTotal,
  finalTotal,
  discountDetails,
  removeFromQuotation,
  updateQuantity,
  closeDrawer,
  clearQuotation,
} = useQuotation()

const detailById = computed(() => {
  const map = new Map<string, { percent: number; unitsToDiscount: number }>()
  for (const d of discountDetails.value) {
    map.set(d.id, { percent: d.percent, unitsToDiscount: d.unitsToDiscount })
  }
  return map
})

// En el carrito solo se muestran el título principal y la foto principal del
// producto (la foto de la variante vive en cada línea, no en el bloque).
const mainTitle = (name: string): string => (name || '').split('|')[0].trim()

const mainImageFor = (productId: string): string => {
  const product = products.value.find((p) => p.id === productId)
  return product?.images?.[0] || ''
}

// Agrupa las líneas por producto: un solo bloque en el drawer aunque tenga
// varias variantes (colores/tallas). Los datos del carrito siguen siendo
// una línea por variante (el pago envía cantidad y color por línea).
interface ItemGroup {
  id: string
  name: string
  image: string
  categoryName?: string
  lines: QuotationItem[]
}

const groupedItems = computed<ItemGroup[]>(() => {
  const groups: ItemGroup[] = []
  const byId = new Map<string, ItemGroup>()
  for (const item of quotationItems.value) {
    let group = byId.get(item.id)
    if (!group) {
      group = {
        id: item.id,
        name: item.name,
        image: mainImageFor(item.id) || item.image,
        categoryName: item.categoryName,
        lines: [],
      }
      byId.set(item.id, group)
      groups.push(group)
    }
    group.lines.push(item)
  }
  return groups
})

const lineKey = (line: QuotationItem) =>
  line.characteristic ? `${line.id}_${line.characteristic}` : line.id

// Total cobrado por línea (precio con descuento aplicado)
const getLineCharged = (item: QuotationItem) =>
  getLineChargedTotal(item.price, item.quantity, detailById.value.get(item.id)?.percent || 0)

// Mensaje del descuento con el motivo: unidades del producto (mínimo 6) o desde 1 unidad
const groupUnits = (group: ItemGroup) => group.lines.reduce((sum, line) => sum + line.quantity, 0)

const discountAppliedText = (group: ItemGroup): string => {
  const percent = detailById.value.get(group.id)?.percent || 0
  if (percent <= 0) return ''
  if (group.lines[0]?.type === PRODUCT_TYPE_LITERATURE) {
    return `-${percent}% aplicado (descuento por cantidad desde 1 unidad)`
  }
  return `-${percent}% aplicado (por llevar ${groupUnits(group)} unidades de este producto)`
}

const goToCheckout = () => {
  closeDrawer()
  router.push('/checkout')
}

const isAdminRoute = computed(() => route.path.startsWith('/admin'))

watch(
  () => isAdminRoute.value,
  (isAdmin) => {
    if (isAdmin) closeDrawer()
  },
  { immediate: true }
)
</script>

<style scoped>
.global-quotation {
  --mara-green: #003d1f;
  --mara-green-light: #4b5f55;
  --mara-gold: #d7aa67;
  --mara-terra: #c0564c;
  --mara-cream: #fdf6e9;
  --mara-cream-dark: #efe8d2;
  --mara-text: #283734;
  --mara-text-light: #5d6f66;
}

/* Overlay */
.drawer-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 40, 22, 0.45);
  z-index: 3000;
  backdrop-filter: blur(6px);
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

/* Panel */
.drawer-panel {
  position: fixed;
  top: 0;
  right: 0;
  width: 420px;
  max-width: 90vw;
  height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  box-shadow: -8px 0 40px rgba(0, 40, 22, 0.18);
  animation: slideIn 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

@keyframes slideIn {
  from { transform: translateX(100%); }
  to { transform: translateX(0); }
}

/* Header */
.drawer-header {
  padding: 1.25rem 1.5rem;
  border-bottom: 1px solid var(--mara-cream-dark);
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--mara-green);
  color: #ffffff;
}

.drawer-header-content {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.drawer-header-actions {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.drawer-clear-btn {
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 8px;
  padding: 0.4rem 0.65rem;
  cursor: pointer;
  color: #ffffff;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 0.75rem;
  font-weight: 600;
  font-family: 'Roundo', 'Nunito', sans-serif;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.drawer-clear-btn:hover {
  background: rgba(229, 57, 53, 0.3);
  color: #ffcdd2;
}

.drawer-header h3 {
  margin: 0;
  font-size: 1.15rem;
  font-weight: 700;
  color: #ffffff;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
}

.drawer-close-btn {
  background: rgba(255, 255, 255, 0.15);
  border: none;
  border-radius: 8px;
  padding: 0.4rem;
  cursor: pointer;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease;
}

.drawer-close-btn:hover {
  background: rgba(255, 255, 255, 0.25);
}

/* Content */
.drawer-content {
  flex: 1;
  overflow-y: auto;
  padding: 1rem 1.5rem;
}

/* Empty */
.drawer-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
  gap: 0.5rem;
}

.empty-bag {
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background: var(--mara-cream);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 0.75rem;
  color: var(--mara-gold);
}

.empty-title {
  margin: 0;
  font-weight: 700;
  font-size: 1.05rem;
  color: var(--mara-green);
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
}

.empty-sub {
  font-size: 0.85rem;
  color: var(--mara-text-light);
  margin-bottom: 0.5rem;
}

.empty-btn {
  margin-top: 0.5rem;
  padding: 0.6rem 1.5rem;
  background: var(--mara-green);
  color: #ffffff;
  border: none;
  border-radius: 50px;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.empty-btn:hover {
  background: var(--mara-gold);
  color: var(--mara-green);
}

/* Items */
.drawer-items {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.drawer-item {
  display: flex;
  gap: 0.85rem;
  padding: 0.9rem;
  background: var(--mara-cream);
  border-radius: 14px;
  border: 1px solid transparent;
  position: relative;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.drawer-item:hover {
  border-color: var(--mara-gold);
  box-shadow: 0 2px 12px rgba(215, 170, 103, 0.2);
}

.drawer-item-image {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 10px;
  border: 2px solid #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.drawer-item-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  min-width: 0;
}

.drawer-item-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.5rem;
}

.drawer-item-name {
  margin: 0;
  font-size: 0.88rem;
  font-weight: 700;
  color: var(--mara-green);
  line-height: 1.3;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
}

.drawer-item-remove {
  background: none;
  border: none;
  cursor: pointer;
  color: var(--mara-text-light);
  padding: 0.2rem;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.drawer-item-remove:hover {
  color: #e53935;
  background: rgba(229, 57, 53, 0.08);
}

.drawer-item-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.tag {
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.2rem 0.55rem;
  border-radius: 50px;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.tag-size {
  background: var(--mara-gold);
  color: var(--mara-green);
}

.tag-category {
  background: rgba(0, 61, 31, 0.08);
  color: var(--mara-green-light);
}

.drawer-item-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 0.25rem;
}

.drawer-item-quantity {
  display: flex;
  align-items: center;
  gap: 0;
  border: 1px solid var(--mara-cream-dark);
  border-radius: 8px;
  overflow: hidden;
  background: #ffffff;
}

.qty-btn {
  border: none;
  background: #ffffff;
  width: 28px;
  height: 28px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s ease;
  color: var(--mara-green-light);
}

.qty-btn:hover {
  background: var(--mara-cream);
  color: var(--mara-green);
}

.qty-plus {
  background: var(--mara-green);
  color: #ffffff;
}

.qty-plus:hover {
  background: var(--mara-gold);
  color: var(--mara-green);
}

.qty-value {
  min-width: 32px;
  text-align: center;
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--mara-green);
  border-left: 1px solid var(--mara-cream-dark);
  border-right: 1px solid var(--mara-cream-dark);
  padding: 0.2rem 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.drawer-item-price {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--mara-green);
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.drawer-item-discount {
  font-size: 0.72rem;
  color: var(--mara-terra);
  font-weight: 700;
  margin: 0.15rem 0 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.drawer-item-hint {
  font-size: 0.7rem;
  color: var(--mara-green-light);
  margin: 0.15rem 0 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

/* Sub-líneas por variante dentro del bloque del producto */
.drawer-line-list {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-top: 0.4rem;
}

.drawer-line {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding: 0.3rem 0;
  border-top: 1px dashed var(--mara-cream-dark);
}

.drawer-line:first-child {
  border-top: none;
  padding-top: 0;
}

.drawer-line-main {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.drawer-line-main .drawer-item-price {
  margin-left: auto;
}

.drawer-line-remove {
  opacity: 0.55;
  transition: opacity 0.15s ease;
}

.drawer-line-remove:hover {
  opacity: 1;
}

/* Footer */
.drawer-footer {
  padding: 1rem 1.5rem 1.5rem;
  border-top: 1px solid var(--mara-cream-dark);
  background: #ffffff;
}

.drawer-summary {
  margin-bottom: 1rem;
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.summary-count {
  font-size: 0.85rem;
  color: var(--mara-text-light);
  font-weight: 600;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.summary-total {
  font-size: 1.2rem;
  font-weight: 800;
  color: var(--mara-green);
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.summary-discount {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--mara-terra);
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.cart-shipping-free-note {
  margin: 0.4rem 0 0;
  color: var(--mara-green);
  font-size: 0.8rem;
  font-weight: 700;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.drawer-actions {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.btn-continue,
.btn-checkout {
  border: none;
  border-radius: 12px;
  padding: 0.85rem 1rem;
  cursor: pointer;
  font-weight: 700;
  font-size: 0.9rem;
  transition: all 0.2s ease;
  text-align: center;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.btn-continue {
  background: var(--mara-cream);
  color: var(--mara-green-light);
  border: 1px solid var(--mara-cream-dark);
}

.btn-continue:hover {
  background: var(--mara-cream-dark);
  color: var(--mara-green);
}

.btn-checkout {
  background: var(--mara-gold);
  color: var(--mara-green);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-checkout:hover {
  background: var(--mara-green);
  color: #ffffff;
  transform: translateY(-1px);
  box-shadow: 0 4px 16px rgba(0, 40, 22, 0.25);
}

/* Responsive */
@media (max-width: 640px) {
  .drawer-panel {
    width: 100%;
    max-width: 100%;
  }

  .drawer-header {
    padding: 1rem;
  }

  .drawer-clear-btn {
    padding: 0.35rem 0.5rem;
    font-size: 0.7rem;
  }

  .drawer-header h3 {
    font-size: 1rem;
  }

  .drawer-content {
    padding: 0.75rem;
  }

  .drawer-item {
    padding: 0.75rem;
  }

  .drawer-item-image {
    width: 60px;
    height: 60px;
  }

  .drawer-item-info {
    min-width: 0;
    width: 0;
    flex: 1;
  }

  .drawer-item-name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .drawer-item-bottom {
    gap: 0.5rem;
  }

  .drawer-item-price {
    white-space: nowrap;
  }

  .drawer-footer {
    padding: 0.75rem 1rem 1rem;
  }

  .summary-row {
    gap: 0.5rem;
  }
}
</style>
