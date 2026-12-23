<template>
  <div class="checkout-page">
    <div class="checkout-container">
      <!-- Header -->
      <div class="checkout-header">
        <button class="back-button" @click="goBack">
          <span class="icon">←</span>
          {{ t('checkout.back') }}
        </button>
        <h1 class="checkout-title">{{ t('checkout.title') }}</h1>
      </div>

      <!-- Aviso de compra previa confirmada -->
      <div v-if="bannerMessage" class="info-banner">
        <span>✅ {{ bannerMessage }}</span>
      </div>

      <div class="checkout-content">
        <!-- Resumen del pedido (lado izquierdo) -->
        <div class="order-summary">
          <h2>{{ t('checkout.summaryTitle') }}</h2>

          <div class="cart-items">
            <div
              v-for="item in cartItems"
              :key="item.id"
              class="cart-item"
            >
              <img
                :src="displayImage(item)"
                :alt="item.name"
                class="item-image"
              >
              <div class="item-details">
                <h3>{{ item.name }}</h3>
                <div v-if="item.characteristic || item.categoryName" class="item-characteristics">
                  <span v-if="item.characteristic" class="item-char-badge">
                    {{ item.characteristic }}
                  </span>
                  <span v-if="item.categoryName" class="item-char-badge item-char-category">
                    {{ item.categoryName }}
                  </span>
                </div>
                <p class="item-quantity">
                  Cantidad: {{ item.quantity }} · {{ t('checkout.unitValue') }}:
                  ${{ formatCop(item.price ?? 0) }} COP
                </p>
                <p class="item-price">
                  {{ t('checkout.productValue') }}: ${{ formatCop(getItemLineTotal(item)) }} COP
                </p>
                <p
                  v-if="getItemLineDiscount(item).percent > 0"
                  class="item-discount-tag"
                >
                  {{ getDiscountReason(item) }}
                </p>
                <p
                  v-else-if="getItemLineDiscount(item).unitsToDiscount > 0"
                  class="item-discount-hint"
                >
                  {{
                    t('checkout.unitsForDiscount', {
                      n: getItemLineDiscount(item).unitsToDiscount,
                      p: item.discountPercent,
                    })
                  }}
                </p>
              </div>
            </div>

            <div v-if="cartItems.length === 0" class="empty-cart">
              <p>{{ t('checkout.emptyCart') }}</p>
              <button @click="goBack" class="btn-primary">{{ t('checkout.goStore') }}</button>
            </div>
          </div>

          <div v-if="cartItems.length > 0" class="order-total">
            <div v-if="ivaGroupTotals.withIva.count > 0" class="iva-group">
              <p class="iva-group-title">{{ t('checkout.ivaGroupTitle') }}</p>
              <div class="total-row">
                <span>{{ t('checkout.subtotal') }}:</span>
                <span>${{ formatCop(ivaGroupTotals.withIva.subtotal) }} COP</span>
              </div>
              <div
                v-if="ivaGroupTotals.withIva.merchandiseDiscount > 0"
                class="total-row total-discount"
              >
                <span>{{ t('checkout.discountMerch') }}:</span>
                <span>-${{ formatCop(ivaGroupTotals.withIva.merchandiseDiscount) }} COP</span>
              </div>
              <div
                v-if="ivaGroupTotals.withIva.literatureDiscount > 0"
                class="total-row total-discount"
              >
                <span>{{ t('checkout.discountLiterature') }}:</span>
                <span>-${{ formatCop(ivaGroupTotals.withIva.literatureDiscount) }} COP</span>
              </div>
              <div class="total-row total-iva">
                <span>{{ t('checkout.baseWithoutIva') }}:</span>
                <span>${{ formatCop(ivaGroupTotals.withIva.base) }} COP</span>
              </div>
              <div class="total-row total-iva">
                <span>{{ t('checkout.ivaRate') }}:</span>
                <span>${{ formatCop(ivaGroupTotals.withIva.iva) }} COP</span>
              </div>
              <div class="total-row group-subtotal">
                <span>{{ t('checkout.subtotalWithIva') }}:</span>
                <span>${{ formatCop(ivaGroupTotals.withIva.chargedTotal) }} COP</span>
              </div>
            </div>

            <div v-if="ivaGroupTotals.withoutIva.count > 0" class="iva-group">
              <p class="iva-group-title">{{ t('checkout.noIvaGroupTitle') }}</p>
              <div class="total-row">
                <span>{{ t('checkout.subtotal') }}:</span>
                <span>${{ formatCop(ivaGroupTotals.withoutIva.subtotal) }} COP</span>
              </div>
              <div
                v-if="ivaGroupTotals.withoutIva.merchandiseDiscount > 0"
                class="total-row total-discount"
              >
                <span>{{ t('checkout.discountMerch') }}:</span>
                <span>-${{ formatCop(ivaGroupTotals.withoutIva.merchandiseDiscount) }} COP</span>
              </div>
              <div
                v-if="ivaGroupTotals.withoutIva.literatureDiscount > 0"
                class="total-row total-discount"
              >
                <span>{{ t('checkout.discountLiterature') }}:</span>
                <span>-${{ formatCop(ivaGroupTotals.withoutIva.literatureDiscount) }} COP</span>
              </div>
              <div class="total-row group-subtotal">
                <span>{{ t('checkout.subtotalWithoutIva') }}:</span>
                <span>${{ formatCop(ivaGroupTotals.withoutIva.chargedTotal) }} COP</span>
              </div>
            </div>

            <div class="total-row">
              <span>{{ t('checkout.shipping') }}:</span>
              <span>{{ t('checkout.shippingByDestination') }}</span>
            </div>
            <p class="shipping-free-note shipping-free-note-summary">
              {{ t('checkout.shippingFreeFrom') }}
            </p>
            <div class="total-row total-final">
              <span>{{ t('checkout.total') }}:</span>
              <span>${{ formatCop(finalTotal) }} COP</span>
            </div>
            <p v-if="discountTotal > 0" class="total-note">
              {{ t('checkout.totalAtDelivery') }}
            </p>
          </div>

          <!-- Botón seguir comprando -->
          <div v-if="cartItems.length > 0" class="continue-shopping">
            <button @click="goToHome" class="btn-continue">
              ← {{ t('checkout.continueShopping') }}
            </button>
          </div>
        </div>

        <!-- Formulario de contacto y entrega (lado derecho) -->
        <div class="checkout-form">
          <!-- Sección de contacto -->
          <div class="form-section">
            <h2>{{ t('checkout.contactTitle') }}</h2>
            <div class="form-group">
              <label for="name">{{ t('checkout.fullName') }} <span class="required">*</span></label>
              <input
                id="name"
                v-model="formData.name"
                type="text"
                :placeholder="t('checkout.fullNamePlaceholder')"
                :class="{ 'error': errors.name }"
                @input="clearError('name')"
              >
              <span v-if="errors.name" class="error-message">{{ errors.name }}</span>
            </div>

            <div class="form-group">
              <label for="email">{{ t('checkout.email') }} <span class="required">*</span></label>
              <input
                id="email"
                v-model="formData.email"
                type="email"
                :placeholder="t('checkout.emailPlaceholder')"
                :class="{ 'error': errors.email }"
                @input="clearError('email')"
              >
              <span v-if="errors.email" class="error-message">{{ errors.email }}</span>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="identificationNumber">{{ t('checkout.idNumber') }} <span class="required">*</span></label>
                <input
                  id="identificationNumber"
                  v-model="formData.identificationNumber"
                  type="text"
                  :placeholder="t('checkout.idNumberPlaceholder')"
                  :class="{ 'error': errors.identificationNumber }"
                  @input="clearError('identificationNumber')"
                >
                <span v-if="errors.identificationNumber" class="error-message">{{ errors.identificationNumber }}</span>
              </div>

              <div class="form-group">
                <label for="contactNumber">{{ t('checkout.phone') }} <span class="required">*</span></label>
                <input
                  id="contactNumber"
                  v-model="formData.contactNumber"
                  type="tel"
                  :placeholder="t('checkout.phonePlaceholder')"
                  :class="{ 'error': errors.contactNumber }"
                  @input="clearError('contactNumber')"
                >
                <span v-if="errors.contactNumber" class="error-message">{{ errors.contactNumber }}</span>
              </div>
            </div>

            <div class="instagram-link-container">
              <p class="instagram-text">
                <a :href="instagramUrl" target="_blank" class="instagram-link" rel="noopener noreferrer">
                  <span class="ig-dot" aria-hidden="true"></span>
                  {{ t('social.instagramFollow') }}
                </a>
              </p>
            </div>

            <div class="form-group checkbox">
              <label class="checkbox-label">
                <input
                  v-model="formData.acceptTerms"
                  type="checkbox"
                >
                <span>
                  {{ t('checkout.termsAcceptPrefix') }}
                  <router-link to="/terms-and-conditions" class="privacy-link">
                    {{ t('checkout.termsAcceptLink') }}
                  </router-link>
                  <span class="required">*</span>
                </span>
              </label>
              <span v-if="errors.acceptTerms" class="error-message">{{ errors.acceptTerms }}</span>
            </div>
          </div>

          <!-- Sección de entrega -->
          <div class="form-section">
            <h2>{{ t('checkout.deliveryTitle') }}</h2>

            <p class="shipping-note">{{ t('checkout.shippingNote') }}</p>
            <details class="shipping-rates-details" open>
              <summary>{{ t('checkout.shippingRates') }}</summary>
              <div
                class="shipping-rates-table-wrapper"
                role="region"
                :aria-label="t('checkout.shippingRates')"
                tabindex="0"
              >
                <table class="shipping-rates-table">
                  <thead>
                    <tr>
                      <th scope="col">{{ t('checkout.shippingLocal') }}</th>
                      <th scope="col">{{ t('checkout.shippingRegional') }}</th>
                      <th scope="col">{{ t('checkout.shippingMetro') }}</th>
                      <th scope="col">{{ t('checkout.shippingMunicipal') }}</th>
                      <th scope="col">{{ t('checkout.shippingDifficultAccess') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>${{ formatCop(7900) }}</td>
                      <td>${{ formatCop(11600) }}</td>
                      <td>${{ formatCop(17600) }}</td>
                      <td>${{ formatCop(20000) }}</td>
                      <td>${{ formatCop(31000) }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </details>
            <p class="shipping-free-note">{{ t('checkout.shippingFreeFrom') }}</p>

            <!-- Dirección de envío -->
            <div class="address-section">
              <div class="form-group">
                <label for="address">{{ t('checkout.address') }} <span class="required">*</span></label>
                <input
                  id="address"
                  v-model="formData.address"
                  type="text"
                  :placeholder="t('checkout.addressPlaceholder')"
                  :class="{ 'error': errors.address }"
                  @input="clearError('address')"
                >
                <span v-if="errors.address" class="error-message">{{ errors.address }}</span>
              </div>

              <div class="form-group">
                <label for="addressDetails">{{ t('checkout.addressDetails') }}</label>
                <input
                  id="addressDetails"
                  v-model="formData.addressDetails"
                  type="text"
                  :placeholder="t('checkout.addressDetailsPlaceholder')"
                >
              </div>

              <div class="form-group">
                <label for="neighborhood">{{ t('checkout.neighborhood') }} <span class="required">*</span></label>
                <input
                  id="neighborhood"
                  v-model="formData.neighborhood"
                  type="text"
                  :placeholder="t('checkout.neighborhoodPlaceholder')"
                  :class="{ 'error': errors.neighborhood }"
                  @input="clearError('neighborhood')"
                >
                <span v-if="errors.neighborhood" class="error-message">{{ errors.neighborhood }}</span>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label for="city">{{ t('checkout.city') }} <span class="required">*</span></label>
                  <input
                    id="city"
                    v-model="formData.city"
                    type="text"
                    :placeholder="t('checkout.cityPlaceholder')"
                    :class="{ 'error': errors.city }"
                    @input="clearError('city')"
                  >
                  <span v-if="errors.city" class="error-message">{{ errors.city }}</span>
                </div>

                <div class="form-group">
                  <label for="phone">{{ t('checkout.deliveryPhone') }} <span class="required">*</span></label>
                  <input
                    id="phone"
                    v-model="formData.phone"
                    type="tel"
                    :placeholder="t('checkout.phonePlaceholder')"
                    :class="{ 'error': errors.phone }"
                    @input="clearError('phone')"
                  >
                  <span v-if="errors.phone" class="error-message">{{ errors.phone }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Mensaje de error general -->
          <div v-if="errors.general" class="error-alert">
            <span>⚠️ {{ errors.general }}</span>
          </div>

          <!-- Botón de confirmar pedido -->
          <button
            v-if="cartItems.length > 0"
            class="btn-confirm"
            :disabled="isProcessing"
            @click="confirmOrder"
          >
            <span v-if="!isProcessing">{{ t('checkout.confirm') }} - ${{ formatCop(finalTotal) }}</span>
            <span v-else>{{ t('checkout.processing') }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
  useQuotation,
  getLineChargedTotal,
  PRODUCT_TYPE_MERCHANDISE,
  PRODUCT_TYPE_LITERATURE,
} from '@/composables/useQuotation'
import { paymentService } from '@/services/api/paymentService'
import type { QuotationItem } from '@/composables/useQuotation'
import type { CreateProductPaymentRequest } from '@/services/api/paymentService'
import { useI18n } from 'vue-i18n'
import { SOCIALS } from '@/config/brand'
import { useProducts } from '@/composables/useProducts'

defineOptions({
  name: 'CheckoutView'
})

const router = useRouter()
const { products, loadProducts } = useProducts()
const {
  quotationItems,
  ivaGroupTotals,
  discountTotal,
  finalTotal,
  discountDetails,
  clearQuotation,
} = useQuotation()
const { t } = useI18n()

// Formatea valores COP agrupados en miles con separador colombiano (37.500)
const formatCop = (value: number): string => {
  try {
    return Number(value || 0).toLocaleString('es-CO')
  } catch {
    return String(value || 0)
  }
}

const cartItems = quotationItems

// Imagen principal del producto (no la del diseño elegido): se resuelve contra
// el catálogo por id y cae a la imagen de la línea si el producto ya no existe
const mainProductImages = computed<Record<string, string>>(() => {
  const map: Record<string, string> = {}
  products.value.forEach((p) => {
    map[String(p.id)] = p.images?.[0] || ''
  })
  return map
})

const displayImage = (item: QuotationItem): string =>
  mainProductImages.value[String(item.id)] || item.image

const instagramUrl = SOCIALS.instagramUrl

interface CheckoutFormData {
  name: string
  email: string
  identificationNumber: string
  contactNumber: string
  acceptTerms: boolean
  address: string
  addressDetails: string
  neighborhood: string
  city: string
  phone: string
}

const CHECKOUT_FORM_STORAGE_KEY = 'maranatha_checkout_form'

const createEmptyCheckoutForm = (): CheckoutFormData => ({
  name: '',
  email: '',
  identificationNumber: '',
  contactNumber: '',
  acceptTerms: false,
  address: '',
  addressDetails: '',
  neighborhood: '',
  city: '',
  phone: '',
})

const loadCheckoutForm = (): CheckoutFormData => {
  const emptyForm = createEmptyCheckoutForm()

  try {
    const storedForm = sessionStorage.getItem(CHECKOUT_FORM_STORAGE_KEY)
    if (!storedForm) return emptyForm

    const parsed: unknown = JSON.parse(storedForm)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return emptyForm

    const data = parsed as Record<string, unknown>
    const readString = (field: string): string => {
      const value = data[field]
      return typeof value === 'string' ? value : ''
    }

    return {
      name: readString('name'),
      email: readString('email'),
      identificationNumber: readString('identificationNumber'),
      contactNumber: readString('contactNumber'),
      acceptTerms: data.acceptTerms === true,
      address: readString('address'),
      addressDetails: readString('addressDetails'),
      neighborhood: readString('neighborhood'),
      city: readString('city'),
      phone: readString('phone'),
    }
  } catch (error) {
    console.error('Error al recuperar los datos del checkout:', error)
    return emptyForm
  }
}

// Mantener los datos durante la navegación de esta pestaña, por ejemplo al leer los términos.
const formData = ref<CheckoutFormData>(loadCheckoutForm())

watch(
  formData,
  (value) => {
    try {
      sessionStorage.setItem(CHECKOUT_FORM_STORAGE_KEY, JSON.stringify(value))
    } catch (error) {
      console.error('Error al guardar los datos del checkout:', error)
    }
  },
  { deep: true, flush: 'sync' },
)

const isProcessing = ref(false)
const errors = ref<Record<string, string>>({})

// Función para verificar si el usuario ya aceptó los términos
const checkTermsAcceptance = () => {
  const termsAccepted = sessionStorage.getItem('termsAccepted')
  console.log('🔍 Verificando términos aceptados en sessionStorage:', termsAccepted)
  if (termsAccepted === 'true') {
    formData.value.acceptTerms = true
    console.log('✅ Términos marcados automáticamente')
  }
}

// Listener para cuando la ventana recupera el foco (usuario vuelve de otra pestaña)
const handleWindowFocus = () => {
  console.log('👀 Ventana recuperó el foco, verificando términos...')
  checkTermsAcceptance()
  verifyPendingPurchase()
}

// Anti-duplicados: si el usuario vuelve al checkout con una compra ya aprobada,
// se limpia el carrito y se avisa; si está pendiente, puede reintentar.
const bannerMessage = ref('')
const verifyPendingPurchase = async () => {
  const pendingPurchaseId = sessionStorage.getItem('pendingPurchaseId')
  if (!pendingPurchaseId) return

  try {
    const found = await paymentService.getPurchaseById(pendingPurchaseId)

    if (found && (found.status === 'APPROVED' || found.status === 'COMPLETED')) {
      clearQuotation()
      sessionStorage.removeItem('pendingPurchaseId')
      bannerMessage.value = `Tu pago de la orden #${found.id} ya fue confirmado. Si deseas comprar de nuevo, agrega productos al carrito.`
    }
  } catch (error) {
    console.error('Error verificando compra pendiente:', error)
  }
}

// Verificar al montar el componente
onMounted(() => {
  console.log('🏁 Componente Checkout montado')
  checkTermsAcceptance()
  verifyPendingPurchase()

  if (!products.value.length) {
    loadProducts().catch(() => {})
  }

  // Agregar listener para cuando vuelve el foco a la ventana
  window.addEventListener('focus', handleWindowFocus)
})

// Limpiar el listener al desmontar
onUnmounted(() => {
  window.removeEventListener('focus', handleWindowFocus)
})

// Total final (subtotal - descuentos); el IVA ya viene incluido en los precios

const discountDetailById = computed(() => {
  const map = new Map<string, { percent: number; unitsToDiscount: number }>()
  for (const d of discountDetails.value) {
    map.set(d.id, { percent: d.percent, unitsToDiscount: d.unitsToDiscount })
  }
  return map
})

const getItemLineDiscount = (item: QuotationItem) =>
  discountDetailById.value.get(item.id) || { percent: 0, unitsToDiscount: 0 }

const getItemLineTotal = (item: QuotationItem) => {
  const { percent } = getItemLineDiscount(item)
  return getLineChargedTotal(item.price, item.quantity, percent)
}

// Unidades totales del producto (sumando variantes) para explicar el motivo del descuento
const productQtyById = computed(() => {
  const map = new Map<string, number>()
  for (const item of cartItems.value) {
    if (item.type === PRODUCT_TYPE_MERCHANDISE) {
      map.set(item.id, (map.get(item.id) || 0) + item.quantity)
    }
  }
  return map
})

  // Explica por qué aplica el descuento: cantidad del producto (Merchandising, mínimo 6)
// o descuento por cantidad desde 1 unidad (Literatura)
const getDiscountReason = (item: QuotationItem): string => {
  const { percent } = getItemLineDiscount(item)
  if (item.type === PRODUCT_TYPE_LITERATURE) {
    return t('checkout.discountAppliedLiterature', { p: percent })
  }
  const productQty = productQtyById.value.get(item.id) || item.quantity
  return t('checkout.discountAppliedMerch', { p: percent, n: productQty })
}

// Validación
const validateForm = (): boolean => {
  errors.value = {}

  if (!formData.value.name.trim()) {
    errors.value.name = t('checkout.errors.nameRequired')
  }

  if (!formData.value.email.trim()) {
    errors.value.email = t('checkout.errors.emailRequired')
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
    errors.value.email = t('checkout.errors.emailInvalid')
  }

  if (!formData.value.identificationNumber.trim()) {
    errors.value.identificationNumber = t('checkout.errors.idRequired')
  }

  if (!formData.value.contactNumber.trim()) {
    errors.value.contactNumber = t('checkout.errors.phoneRequired')
  }

  if (!formData.value.address.trim()) {
    errors.value.address = t('checkout.errors.addressRequired')
  }
  if (!formData.value.neighborhood.trim()) {
    errors.value.neighborhood = t('checkout.errors.neighborhoodRequired')
  }
  if (!formData.value.city.trim()) {
    errors.value.city = t('checkout.errors.cityRequired')
  }
  if (!formData.value.phone.trim()) {
    errors.value.phone = t('checkout.errors.deliveryPhoneRequired')
  }

  if (!formData.value.acceptTerms) {
    errors.value.acceptTerms = t('checkout.errors.termsRequired')
  }

  return Object.keys(errors.value).length === 0
}

const clearError = (field: string) => {
  delete errors.value[field]
}

const confirmOrder = async () => {
  console.log('🔵 Iniciando confirmOrder...')

  if (!validateForm()) {
    console.log('❌ Validación fallida')
    return
  }

  console.log('✅ Validación exitosa')
  isProcessing.value = true

  // Limpiar errores previos
  errors.value.general = ''

  try {
    // Verificar que haya items en el carrito
    if (cartItems.value.length === 0) {
      throw new Error('El carrito está vacío')
    }

    // Preparar los items del carrito para el backend
    const items = cartItems.value.map(item => {
      const productId = parseInt(item.id)

      // Validar que el ID sea un número válido
      if (isNaN(productId)) {
        console.error('❌ ID de producto inválido:', item.id)
        throw new Error(`ID de producto inválido: ${item.id}`)
      }

      const cartItem: {
        productId: number
        quantity: number
        selectedColor?: string
        extraData?: Record<string, unknown>
      } = {
        productId: productId,
        quantity: item.quantity
      }

      const characteristics = item.characteristic
        ?.split(' | ')
        .map((part) => part.trim())
        .filter(Boolean) ?? []
      const design = characteristics.find((part) => /^Diseño\s+\d+$/i.test(part))
      const color = characteristics.find((part) => part !== design)

      if (color) {
        cartItem.selectedColor = color
      }
      if (design) {
        cartItem.extraData = { design }
      }

      return cartItem
    })

    console.log('📦 Items preparados:', items)
    console.log('📦 CartItems originales:', cartItems.value)

    // Preparar el request para el backend
    const paymentRequest: CreateProductPaymentRequest = {
      buyerEmail: formData.value.email,
      buyerName: formData.value.name,
      buyerIdentificationNumber: formData.value.identificationNumber,
      buyerContactNumber: formData.value.contactNumber,
      items: items
    }

    // El backend recibe toda la información de entrega en un solo campo.
    paymentRequest.shippingAddress = [
      `Dirección: ${formData.value.address.trim()}`,
      formData.value.addressDetails.trim()
        ? `Detalle: ${formData.value.addressDetails.trim()}`
        : '',
      `Barrio: ${formData.value.neighborhood.trim()}`,
      `Ciudad: ${formData.value.city.trim()}`,
    ]
      .filter(Boolean)
      .join(', ')

    console.log('📤 Enviando request de pago:', paymentRequest)

    // Llamar al backend para crear el pago con Bold
    const response = await paymentService.createBoldPayment(paymentRequest)

    console.log('📥 Respuesta completa del backend:', response)
    console.log('📥 response.success:', response.success)
    console.log('📥 response.data:', response.data)

    if (response.success && response.data) {
      // Redirigir a la URL de pago de Bold
      const paymentUrl = response.data.payment.paymentUrl
      console.log('💳 URL de pago obtenida:', paymentUrl)
      console.log('💳 Tipo de paymentUrl:', typeof paymentUrl)
      console.log('💳 paymentUrl válida:', !!paymentUrl)

      if (!paymentUrl) {
        throw new Error('No se recibió URL de pago del servidor')
      }

      // Guardar info de la compra antes de redirigir
      sessionStorage.setItem('pendingPurchaseId', response.data.purchase.id.toString())
      console.log('💾 Purchase ID guardado:', response.data.purchase.id)

      // El carrito NO se limpia aquí: solo se limpia cuando el pago
      // esté confirmado contra el backend (páginas de retorno)

      // Redirigir a Bold
      console.log('🚀 Redirigiendo a:', paymentUrl)
      window.location.href = paymentUrl
    } else {
      console.error('❌ Response no exitoso:', response)
      throw new Error(response.message || 'Error al crear el pago')
    }
  } catch (error: unknown) {
    console.error('❌ Error capturado en catch:', error)
    console.error('❌ Tipo de error:', typeof error)
    console.error('❌ Error completo:', JSON.stringify(error, null, 2))

    // Mostrar error al usuario
    let errorMessage = 'Hubo un problema al procesar tu pago. '

    if (error instanceof Error) {
      errorMessage = error.message
      console.error('❌ Error message:', error.message)
      console.error('❌ Error stack:', error.stack)
    }

    // Si es un error de axios/fetch
    if (typeof error === 'object' && error !== null) {
      const err = error as Record<string, unknown>
      if (err.response) {
        console.error('❌ Error response:', err.response)
        const response = err.response as Record<string, unknown>
        console.error('❌ Error response.data:', response.data)

        if (response.data && typeof response.data === 'object') {
          const data = response.data as Record<string, unknown>
          const backendMessage = (data.message as string) || (data.error as string)

          if (backendMessage) {
            // Si es error 500 del servidor
            if (response.status === 500) {
              errorMessage = '⚠️ Error en el servidor de pagos. Por favor contacta a soporte o intenta más tarde.'
            } else {
              errorMessage = backendMessage
            }
          }
        }
      }
    }

    errors.value.general = errorMessage
    console.error('❌ Error mostrado al usuario:', errorMessage)

    isProcessing.value = false
  }
}

const goBack = () => {
  router.push('/')
}

const goToHome = () => {
  router.push('/')
}
</script>

<style scoped>
.checkout-page {
  min-height: 100vh;
  background: #FDF6E9;
  padding: 10px 5rem;
  padding-bottom: 3rem;
}

.checkout-container {
  max-width: 1400px;
  margin: 0 auto;
}

.checkout-header {
  margin-bottom: 2rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-button {
  background: #ffffff;
  border: 2px solid #efe8d2;
  padding: 0.65rem 1.25rem;
  border-radius: 12px;
  cursor: pointer;
  font-size: 0.9rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
  color: #003D1F;
}

.back-button:hover {
  background: #003D1F;
  color: #ffffff;
  border-color: #003D1F;
}

.checkout-title {
  font-size: 2rem;
  color: #003D1F;
  margin: 0;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
}

.info-banner {
  background: rgba(0, 99, 61, 0.08);
  border: 1px solid rgba(0, 99, 61, 0.25);
  color: #003D1F;
  padding: 0.9rem 1.25rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.9rem;
  font-weight: 500;
}

.checkout-content {
  display: grid;
  grid-template-columns: 1fr 1.4fr;
  gap: 1.5rem;
  align-items: start;
}

/* Resumen del pedido */
.order-summary {
  background: #ffffff;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 61, 31, 0.06);
  height: fit-content;
  position: sticky;
  top: 6rem;
  border: 1px solid #efe8d2;
}

.order-summary h2 {
  font-size: 1.3rem;
  margin-bottom: 1.25rem;
  color: #003D1F;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
}

.cart-items {
  max-height: 380px;
  overflow-y: auto;
  margin-bottom: 1.25rem;
}

.cart-items::-webkit-scrollbar {
  width: 4px;
}

.cart-items::-webkit-scrollbar-thumb {
  background: #efe8d2;
  border-radius: 10px;
}

.cart-item {
  display: flex;
  gap: 0.85rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid #efe8d2;
}

.cart-item:last-child {
  border-bottom: none;
}

.item-image {
  width: 72px;
  height: 72px;
  object-fit: cover;
  border-radius: 12px;
  border: 2px solid #efe8d2;
}

.item-details h3 {
  font-size: 0.9rem;
  margin: 0 0 0.3rem 0;
  color: #003D1F;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-weight: 600;
}

.item-characteristics {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin: 0.35rem 0;
}

.item-char-badge {
  font-size: 0.7rem;
  color: #003D1F;
  background: #D7AA67;
  padding: 0.2rem 0.55rem;
  border-radius: 50px;
  display: inline-block;
  font-weight: 700;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.item-char-category {
  background: rgba(0, 61, 31, 0.08);
  color: #4B5F55;
}

.item-quantity {
  font-size: 0.8rem;
  color: #5D6F66;
  margin: 0.15rem 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.item-price {
  font-size: 1rem;
  font-weight: 700;
  color: #003D1F;
  margin: 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.empty-cart {
  text-align: center;
  padding: 3rem 1rem;
  color: #5D6F66;
}

.order-total {
  border-top: 2px solid #efe8d2;
  padding-top: 1rem;
}

.total-row {
  display: flex;
  justify-content: space-between;
  padding: 0.5rem 0;
  font-size: 0.9rem;
  color: #5D6F66;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.total-final {
  border-top: 2px solid #efe8d2;
  margin-top: 0.5rem;
  padding-top: 0.85rem;
  font-size: 1.15rem;
  font-weight: 700;
  color: #003D1F;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.total-discount {
  color: #c0564c;
  font-weight: 600;
}

.total-iva {
  color: #4B5F55;
  font-size: 0.8rem;
}

/* Bloques del desglose por IVA (tipo factura) */
.iva-group {
  padding: 0.6rem 0.75rem;
  background: rgba(0, 61, 31, 0.03);
  border: 1px solid #efe8d2;
  border-radius: 12px;
  margin-bottom: 0.6rem;
}

.iva-group-title {
  font-size: 0.78rem;
  font-weight: 700;
  color: #003D1F;
  margin: 0 0 0.25rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.group-subtotal {
  font-weight: 700;
  color: #003D1F;
  border-top: 1px dashed #efe8d2;
  margin-top: 0.25rem;
}

.total-note {
  font-size: 0.75rem;
  color: #5D6F66;
  margin: 0.5rem 0 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.item-discount-tag {
  font-size: 0.75rem;
  color: #c0564c;
  font-weight: 700;
  margin: 0.15rem 0 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.item-discount-hint {
  font-size: 0.72rem;
  color: #4B5F55;
  margin: 0.15rem 0 0;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.continue-shopping {
  margin-top: 1.25rem;
  text-align: center;
}

.btn-continue {
  background: #FDF6E9;
  color: #003D1F;
  border: 2px solid #efe8d2;
  padding: 0.7rem 1.5rem;
  border-radius: 12px;
  font-size: 0.9rem;
  font-weight: 600;
  font-family: 'Roundo', 'Nunito', sans-serif;
  cursor: pointer;
  transition: all 0.2s ease;
  width: 100%;
}

.btn-continue:hover {
  background: #003D1F;
  color: #ffffff;
  border-color: #003D1F;
}

/* Formulario */
.checkout-form {
  background: #ffffff;
  border-radius: 20px;
  padding: 2rem;
  box-shadow: 0 4px 20px rgba(0, 61, 31, 0.06);
  border: 1px solid #efe8d2;
}

.form-section {
  margin-bottom: 2rem;
}

.form-section h2 {
  font-size: 1.25rem;
  margin-bottom: 1.25rem;
  color: #003D1F;
  font-family: 'Callisto MT', 'Roundo', 'Nunito', sans-serif;
  font-weight: 700;
  padding-bottom: 0.75rem;
  border-bottom: 2px solid #efe8d2;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.4rem;
  font-weight: 600;
  color: #003D1F;
  font-size: 0.85rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.form-group input[type="text"],
.form-group input[type="email"],
.form-group input[type="tel"] {
  width: 100%;
  padding: 0.8rem 1rem;
  border: 2px solid #efe8d2;
  border-radius: 12px;
  font-size: 0.9rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  transition: all 0.2s ease;
  background: #FDF6E9;
  color: #003D1F;
  box-sizing: border-box;
}

.form-group input:focus {
  outline: none;
  border-color: #D7AA67;
  box-shadow: 0 0 0 3px rgba(215, 170, 103, 0.15);
  background: #ffffff;
}

.form-group input::placeholder {
  color: #5D6F66;
  opacity: 0.6;
}

.form-group input.error {
  border-color: #C0564C;
  background: #FDF0EE;
}

.error-message {
  color: #C0564C;
  font-size: 0.8rem;
  margin-top: 0.3rem;
  display: block;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  cursor: pointer;
  font-weight: normal;
  color: #003D1F;
  font-size: 0.85rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.checkbox-label input[type="checkbox"] {
  width: 18px;
  height: 18px;
  cursor: pointer;
  accent-color: #D7AA67;
}

.instagram-link-container {
  background: linear-gradient(135deg, #FDF6E9, #efe8d2);
  padding: 1rem;
  border-radius: 14px;
  margin-bottom: 1rem;
  text-align: center;
  border: 1px solid #efe8d2;
}

.instagram-text {
  margin: 0;
}

.instagram-link {
  color: #003D1F;
  text-decoration: none;
  font-weight: 600;
  font-size: 0.9rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s ease;
}

.ig-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #D7AA67;
  box-shadow: 0 0 0 4px rgba(215, 170, 103, 0.2);
  flex-shrink: 0;
}

.instagram-link:hover {
  color: #D7AA67;
}

.privacy-link {
  color: #D7AA67;
  text-decoration: underline;
  font-weight: 600;
}

.privacy-link:hover {
  color: #003D1F;
}

.required {
  color: #C0564C;
  margin-left: 0.15rem;
}

/* Dirección de envío */
.shipping-note {
  font-size: 0.85rem;
  color: #5D6F66;
  margin-bottom: 1.25rem;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.shipping-free-note {
  color: #003D1F;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
}

.shipping-rates-details {
  margin-top: 0.5rem;
}

.shipping-rates-details summary {
  width: fit-content;
  color: #003D1F;
  cursor: pointer;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.9rem;
  font-weight: 600;
}

.shipping-rates-table-wrapper {
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
}

.shipping-rates-table {
  width: 100%;
  min-width: 560px;
  border-collapse: collapse;
  text-align: center;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.78rem;
}

.shipping-rates-table th,
.shipping-rates-table td {
  padding: 0.65rem 0.45rem;
  border-right: 1px solid #e5e7eb;
}

.shipping-rates-table th:last-child,
.shipping-rates-table td:last-child {
  border-right: 0;
}

.shipping-rates-table th {
  background: #f5f6f5;
  color: #003D1F;
  font-weight: 600;
}

.shipping-rates-table td {
  color: #26332d;
}

.shipping-free-note {
  margin: 0.65rem 0 1rem;
}

.shipping-free-note-summary {
  margin: 0.25rem 0 0.75rem;
  font-size: 0.82rem;
}

.address-section {
  margin-top: 1rem;
}

/* Alerta de error */
.error-alert {
  background: #FDF0EE;
  border: 1px solid #C0564C;
  border-radius: 14px;
  padding: 1rem;
  margin-top: 1.5rem;
  color: #C0564C;
  font-weight: 600;
  text-align: center;
  font-family: 'Roundo', 'Nunito', sans-serif;
  font-size: 0.9rem;
}

/* Botón de confirmar */
.btn-confirm {
  width: 100%;
  padding: 1.15rem;
  background: #D7AA67;
  color: #003D1F;
  border: none;
  border-radius: 14px;
  font-size: 1.05rem;
  font-weight: 700;
  font-family: 'Roundo', 'Nunito', sans-serif;
  cursor: pointer;
  transition: all 0.2s ease;
  margin-top: 1.5rem;
}

.btn-confirm:hover:not(:disabled) {
  background: #003D1F;
  color: #ffffff;
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 61, 31, 0.2);
}

.btn-confirm:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  padding: 0.85rem 2rem;
  background: #D7AA67;
  color: #003D1F;
  border: none;
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 700;
  font-family: 'Roundo', 'Nunito', sans-serif;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background: #003D1F;
  color: #ffffff;
}

/* Animaciones */
.fade-enter-active,
.fade-leave-active {
  transition: all 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Responsive */
@media (max-width: 968px) {
  .checkout-content {
    grid-template-columns: 1fr;
  }

  .order-summary {
    position: static;
    order: 2;
  }

  .checkout-form {
    order: 1;
  }

  .form-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .checkout-page {
    padding: 0;
  }

  .checkout-title {
    font-size: 1.5rem;
  }

  .order-summary,
  .checkout-form {
    padding: 1.25rem;
    border-radius: 16px;
  }
}
</style>
