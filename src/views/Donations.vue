<template>
  <main class="donations-page">
    <section class="donations-hero">
      <div class="donations-hero-overlay"></div>
      <h1>Gracias por querer donar</h1>
    </section>

    <section class="donations-content">
      <div class="donations-image">
        <img :src="selectedDonationImage" alt="Familias apoyadas por la Fundación Maranatha PHES" />
        <div class="donations-gallery" aria-label="Galería de imágenes de la donación">
          <button
            v-for="image in donationImages"
            :key="image"
            type="button"
            class="donations-thumbnail"
            :class="{ 'donations-thumbnail--active': selectedDonationImage === image }"
            :aria-label="`Ver imagen ${donationImages.indexOf(image) + 1}`"
            :aria-pressed="selectedDonationImage === image"
            @click="selectedDonationImage = image"
          >
            <img :src="image" alt="" loading="lazy" />
          </button>
        </div>
      </div>

      <div class="donations-info">
        <p class="donations-eyebrow">Tu aporte transforma vidas</p>
        <h2>Donación a la Fundación Maranatha PHES</h2>
        <p class="donations-minimum">A partir de: $5,000.00</p>
        <hr class="donations-divider" />
        <p class="donations-lead">
          Tu donación permite que la Fundación Maranatha PHES continúe llevando el mensaje de
          salvación de Jesús y brindando ayuda social a madres, cabeza de hogar, personas en
          condición de discapacidad y familias vulnerables. Elige el valor que deseas donar y súmate
          a esta obra.
        </p>

        <div class="donations-amount">
          <span class="donations-amount-label">Elige un valor rapido a donar</span>
          <div class="donations-chips" role="group" aria-label="Monto de la donación">
            <button
              v-for="preset in presetAmounts"
              :key="preset"
              type="button"
              class="donations-chip"
              :class="{ 'donations-chip--active': !isCustomAmount && donationAmount === preset }"
              @click="selectPreset(preset)"
            >
              ${{ preset.toLocaleString('es-CO') }}
            </button>
          </div>
          <div class="donations-custom-row">
            <button
              type="button"
              class="donations-chip"
              :class="{ 'donations-chip--active': isCustomAmount }"
              @click="enableCustomAmount"
            >
              Otro monto
            </button>
          </div>
          <div v-if="isCustomAmount" class="donations-amount-field">
            <span class="donations-amount-prefix">$</span>
            <input
              id="donation-amount"
              v-model.number="donationAmount"
              type="number"
              :min="effectiveMin"
              :step="unitPrice > 1 ? unitPrice : 100"
              class="donations-amount-input"
              placeholder="Ingresa el valor, ej. 30000"
              @blur="clampDonationAmount"
            />
          </div>
          <span
            v-if="isCustomAmount && totalDonation < effectiveMin"
            class="donations-amount-hint"
          >
            Valor mínimo de donación: ${{ effectiveMin.toLocaleString('es-CO') }}
          </span>
        </div>

        <button type="button" class="donations-button" @click="openDonationModal">
          <i class="fa-solid fa-heart"></i>
          Donar ${{ formattedTotal }}
        </button>

        <p class="donations-note">
          También puedes escribirnos para conocer los medios disponibles para realizar tu donación
          de forma segura.
        </p>

        <div class="donations-share">
          <strong>Comparte esta donación</strong>
          <a
            :href="shareLinks.facebook"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Compartir en Facebook"
          >
            <i class="fa-brands fa-facebook-f"></i>
          </a>
          <a
            :href="shareLinks.whatsapp"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Compartir por WhatsApp"
          >
            <i class="fa-brands fa-whatsapp"></i>
          </a>
          <a
            :href="shareLinks.pinterest"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Compartir en Pinterest"
          >
            <i class="fa-brands fa-pinterest-p"></i>
          </a>
          <a
            :href="shareLinks.linkedin"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Compartir en LinkedIn"
          >
            <i class="fa-brands fa-linkedin-in"></i>
          </a>
        </div>
      </div>
    </section>

    <section class="donations-description">
      <h2>Descripción</h2>
      <p>
        Con esta donación estás apoyando directamente la misión de la Fundación Maranatha PHES:
        compartir el mensaje de salvación de Jesús y acompañar a familias que viven situaciones de
        necesidad.
      </p>
      <p>Tus aportes se destinan a:</p>
      <ul class="donations-list">
        <li>Campañas de evangelización y tiempos de oración en barrios y comunidades.</li>
        <li>
          Jornadas de entrega de alimentos, vestuario y elementos básicos a familias vulnerables.
        </li>
        <li>Acompañamiento a madres y padres cabeza de hogar, fortaleciendo su hogar y su fe.</li>
        <li>Actividades y apoyo para personas con discapacidad y sus familias.</li>
      </ul>
      <p>
        Esta donación es voluntaria y puedes definir el valor que deseas aportar. Cada peso suma
        para que más personas reciban ayuda material, espiritual y un mensaje de esperanza. Gracias
        por ser parte de lo que Dios está haciendo a través de la fundación Maranatha Phes.
      </p>
    </section>

    <!-- FAQ de donaciones -->
    <section class="donations-faq">
      <h2>Preguntas frecuentes sobre donaciones</h2>

      <details class="donations-faq-item">
        <summary>¿Cómo se procesa mi donación?</summary>
        <p>
          El pago se procesa de forma segura a través de <strong>Bold</strong>, con tarjeta de
          crédito o débito, PSE, Botón Bancolombia o Nequi. El cobro se realiza siempre en pesos
          colombianos (COP).
        </p>
      </details>

      <details class="donations-faq-item">
        <summary>¿Puedo hacer una donación empresarial o de un valor grande?</summary>
        <p>
          Para donaciones mayores a $5.000.000 o aportes empresariales, escríbenos por WhatsApp al
          <a href="https://wa.me/573213691619" target="_blank" rel="noopener noreferrer"
            >(+57) 321 369 1619</a
          >
          y te acompañamos personalmente en el proceso.
        </p>
      </details>
    </section>

    <iframe
      src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d31816.20510130938!2d-74.08024700000001!3d4.589422!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x8e3f9901aa3a237b%3A0x7b32c092de17b7f0!2sCra.%207%20%232-16%20interior%203%2C%20Bogot%C3%A1%2C%20Colombia!5e0!3m2!1ses!2sus!4v1792526500733!5m2!1ses!2sus"
      class="donations-map"
      allowfullscreen
      loading="lazy"
      referrerpolicy="strict-origin-when-cross-origin"
      title="Ubicación Fundación Maranatha PHES"
    ></iframe>

    <!-- Popup de confirmación de donación -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition-opacity duration-200"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-150"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
      >
        <div v-if="showConfirmModal" class="donation-modal-overlay" @click.self="closeDonationModal">
          <div class="donation-modal" role="dialog" aria-modal="true" aria-label="Confirmar donación">
            <button
              type="button"
              class="donation-modal-close"
              aria-label="Cerrar"
              :disabled="isProcessing"
              @click="closeDonationModal"
            >
              ✕
            </button>

            <div class="donation-modal-icon">
              <i class="fa-solid fa-heart"></i>
            </div>

            <h3>Confirmar tu donación</h3>
            <p class="donation-modal-sub">
              Estás apoyando la misión de la Fundación Maranatha PHES.
            </p>

            <div class="donation-modal-amount">
              <span class="donation-modal-amount-label">Valor a donar</span>
              <span class="donation-modal-amount-value">${{ formattedTotal }}</span>
            </div>

            <p v-if="!productLookupDone" class="donation-modal-note">
              Verificando la pasarela de pago...
            </p>
            <p v-else-if="configIssue" class="donation-modal-error">⚠️ {{ configIssue }}</p>
            <p
              v-else-if="totalDonation < effectiveMin"
              class="donation-modal-error"
            >
              ⚠️ El valor mínimo de donación es ${{ effectiveMin.toLocaleString('es-CO') }}.
            </p>
            <p
              v-else-if="totalDonation > MAX_DONATION"
              class="donation-modal-error"
            >
              ⚠️ El máximo por transacción en Bold es ${{
                MAX_DONATION.toLocaleString('es-CO')
              }}. Para montos mayores escríbenos por WhatsApp al (+57) 321 369 1619.
            </p>
            <p v-else-if="!isMultipleOfUnit" class="donation-modal-error">
              ⚠️ El valor debe ser múltiplo de ${{ unitPrice.toLocaleString('es-CO') }} para
              procesar la donación.
            </p>

            <div class="donation-modal-form">
              <label>
                Nombre completo <span class="required">*</span>
                <input v-model="donorData.name" type="text" autocomplete="name" />
              </label>
              <label>
                Correo electrónico <span class="required">*</span>
                <input v-model="donorData.email" type="email" autocomplete="email" />
              </label>
              <label>
                Teléfono (opcional)
                <input v-model="donorData.contactNumber" type="tel" />
              </label>
            </div>

            <p v-if="modalError" class="donation-modal-error">⚠️ {{ modalError }}</p>

            <div class="donation-modal-actions">
              <button
                type="button"
                class="donation-modal-cancel"
                :disabled="isProcessing"
                @click="closeDonationModal"
              >
                Cancelar
              </button>
              <button
                type="button"
                class="donation-modal-confirm"
                :disabled="
                  isProcessing ||
                  !productLookupDone ||
                  !!configIssue ||
                  totalDonation < effectiveMin ||
                  totalDonation > MAX_DONATION ||
                  !isMultipleOfUnit
                "
                @click="confirmDonation"
              >
                <i v-if="!isProcessing" class="fa-solid fa-lock"></i>
                <span v-if="!isProcessing">Donar ${{ formattedTotal }}</span>
                <span v-else>Procesando...</span>
              </button>
            </div>

            <p class="donation-modal-note">
              Serás redirigido a la pasarela segura de Bold para completar tu donación. Usamos tus
              datos únicamente para procesar y agradecer tu donación.
            </p>
          </div>
        </div>
      </Transition>
    </Teleport>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { productService } from '@/services/api/productService'
import { paymentService } from '@/services/api/paymentService'
import type { CreateProductPaymentRequest } from '@/services/api/paymentService'

// Producto "Donación" en el backend: debe existir con precio unitario de $1 COP,
// así quantity = valor donado en pesos y Bold cobra el monto exacto.
const DONATION_PRODUCT_SKU = 'DONACION'
// El backend exige identificación (mínimo 6 caracteres) y teléfono (mínimo 10
// caracteres) como campos requeridos: al no pedirlos al donante se envían
// estos placeholders
const DONOR_ID_PLACEHOLDER = 'DONANTE'
const DONOR_PHONE_PLACEHOLDER = '3000000000'
const MIN_DONATION = 5000
// Límite por transacción según Bold: $5.000.000 aplica a tarjeta y PSE
// (Botón Bancolombia y Nequi llegan a $10.000.000)
const MAX_DONATION = 5000000

const presetAmounts = [5000, 20000, 50000, 100000, 200000]

const donationImages = [
  'https://res.cloudinary.com/dlwzazojt/image/upload/v1793029231/Maranatha_phes24-1024x768_uqobh7.webp',
  'https://res.cloudinary.com/dlwzazojt/image/upload/v1793029231/Maranatha_phes23-1024x768_exfcxl.webp',
  'https://res.cloudinary.com/dlwzazojt/image/upload/v1793029231/Maranatha_phes21-570x428_bh24mt.webp',
  'https://res.cloudinary.com/dlwzazojt/image/upload/v1793029232/Maranatha_phes16_xd3cqj.webp',
  'https://res.cloudinary.com/dlwzazojt/image/upload/v1793029232/Maranatha_phes15_tj0vgr.webp',
  'https://res.cloudinary.com/dlwzazojt/image/upload/v1793029231/Maranatha_phes23-1024x768_exfcxl.webp',
]

const selectedDonationImage = ref(donationImages[0])
const donationAmount = ref(50000)
const isCustomAmount = ref(false)

const showConfirmModal = ref(false)
const isProcessing = ref(false)
const modalError = ref('')
const donationProductId = ref<number | null>(null)
const donationProductPrice = ref<number | null>(null)
const productLookupDone = ref(false)
const donorData = ref({
  name: '',
  email: '',
  contactNumber: '',
})

const totalDonation = computed(() => donationAmount.value || 0)

const formattedTotal = computed(() => totalDonation.value.toLocaleString('es-CO'))

// Precio unitario del producto de donación (el backend valida su mínimo).
// quantity = total / unitPrice → el cobro de Bold siempre es el valor exacto.
const unitPrice = computed(() => donationProductPrice.value || 1)

// Mínimo efectivo: primer múltiplo del precio unitario que supere el filtro de $5.000
const effectiveMin = computed(() =>
  Math.ceil(MIN_DONATION / unitPrice.value) * unitPrice.value,
)

const isMultipleOfUnit = computed(
  () => totalDonation.value > 0 && totalDonation.value % unitPrice.value === 0,
)

const selectPreset = (amount: number) => {
  donationAmount.value = amount
  isCustomAmount.value = false
}

const enableCustomAmount = () => {
  isCustomAmount.value = true
  donationAmount.value = 0
}

// Filtro de mínimo y alineación al precio unitario: al salir del campo el valor
// se ajusta al múltiplo más cercano (y mínimo $5.000 equivalentes)
const clampDonationAmount = () => {
  const p = unitPrice.value
  if (!donationAmount.value || donationAmount.value < effectiveMin.value) {
    donationAmount.value = effectiveMin.value
    return
  }
  const rounded = Math.round(donationAmount.value / p) * p
  donationAmount.value = Math.max(effectiveMin.value, rounded)
}

// Buscar el producto "Donación" configurado en el backend
onMounted(async () => {
  try {
    const result = await productService.getProducts()
    if (result.success && result.data) {
      const rawData = result.data
      const items = Array.isArray(rawData) ? rawData : rawData.products || []
      const donationProduct = items.find(
        (p: any) => String(p.sku || '').toUpperCase() === DONATION_PRODUCT_SKU,
      )
      if (donationProduct) {
        donationProductId.value = Number(donationProduct.id)
        donationProductPrice.value = Number(donationProduct.price || 0)
      }
    }
  } catch (error) {
    console.error('Error buscando el producto de donación:', error)
  } finally {
    productLookupDone.value = true
  }
})

const openDonationModal = () => {
  modalError.value = ''
  showConfirmModal.value = true
}

// Estado de configuración del producto "Donación" en el backend
const configIssue = computed<string | null>(() => {
  if (!productLookupDone.value) return null
  if (!donationProductId.value) {
    return 'La donación en línea aún no está configurada. Crea en el admin un producto con SKU "DONACION".'
  }
  return null
})

const closeDonationModal = () => {
  if (isProcessing.value) return
  showConfirmModal.value = false
}

const confirmDonation = async () => {
  modalError.value = ''

  if (!donorData.value.name.trim()) {
    modalError.value = 'Ingresa tu nombre completo.'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donorData.value.email.trim())) {
    modalError.value = 'Ingresa un correo electrónico válido.'
    return
  }
  if (totalDonation.value < effectiveMin.value) {
    modalError.value = `El valor mínimo de donación es $${effectiveMin.value.toLocaleString('es-CO')}.`
    return
  }
  if (totalDonation.value > MAX_DONATION) {
    modalError.value = `El máximo por transacción en Bold es $${MAX_DONATION.toLocaleString('es-CO')}. Para montos mayores escríbenos por WhatsApp.`
    return
  }
  if (!Number.isInteger(totalDonation.value / unitPrice.value)) {
    modalError.value = `El valor debe ser múltiplo de $${unitPrice.value.toLocaleString('es-CO')} para procesar la donación.`
    return
  }

  isProcessing.value = true

  try {
    // El backend exige buyerIdentificationNumber (mínimo 6 caracteres) y
    // buyerContactNumber como campos requeridos: al no pedirlos al donante
    // se envían con valor de relleno
    const request: CreateProductPaymentRequest = {
      buyerEmail: donorData.value.email.trim(),
      buyerName: donorData.value.name.trim(),
      buyerIdentificationNumber: DONOR_ID_PLACEHOLDER,
      buyerContactNumber: donorData.value.contactNumber.trim() || DONOR_PHONE_PLACEHOLDER,
      items: [
        {
          productId: donationProductId.value as number,
          quantity: totalDonation.value / unitPrice.value,
        },
      ],
    }

    const response = await paymentService.createBoldPayment(request)

    if (response.success && response.data?.payment?.paymentUrl) {
      sessionStorage.setItem('pendingPurchaseId', String(response.data.purchase.id))
      showConfirmModal.value = false
      window.location.href = response.data.payment.paymentUrl
      return
    }

    modalError.value = response.message || 'No se pudo iniciar el pago. Intenta nuevamente.'
  } catch (error: unknown) {
    console.error('Error creando el pago de donación:', error)
    modalError.value =
      error instanceof Error
        ? error.message
        : 'Hubo un problema al procesar tu donación. Intenta nuevamente.'
  } finally {
    isProcessing.value = false
  }
}

const shareUrl = encodeURIComponent(window.location.href)
const shareTitle = encodeURIComponent('Donación a la Fundación Maranatha PHES')
const shareLinks = {
  facebook: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
  whatsapp: `https://wa.me/?text=${shareTitle}%20${shareUrl}`,
  pinterest: `https://pinterest.com/pin/create/button/?url=${shareUrl}&description=${shareTitle}`,
  linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
}

defineOptions({ name: 'DonationsView' })
</script>

<style scoped>
.donations-page {
  min-height: calc(100vh - 5rem);
  background: #fffdf9;
  color: #283734;
  font-family: 'Roundo', 'Nunito', sans-serif;
}

.donations-hero {
  position: relative;
  display: grid;
  min-height: 18rem;
  place-items: center;
  overflow: hidden;
  background: url('https://res.cloudinary.com/dlwzazojt/image/upload/v1793029230/Maranatha_phes35_sfrd9i.webp')
    center / cover no-repeat;
}

.donations-hero-overlay {
  position: absolute;
  inset: 0;
  background: rgba(40, 55, 52, 0.78);
}

.donations-hero h1 {
  position: relative;
  z-index: 1;
  color: #ffffff;
  font-size: clamp(2.2rem, 5vw, 4rem);
  font-weight: 900;
  text-align: center;
}

.donations-content {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(22rem, 0.9fr);
  gap: 4rem;
  width: min(calc(100% - 3rem), 76rem);
  margin: -3rem auto 0;
  padding: 2rem;
  position: relative;
  z-index: 2;
  border-radius: 1.5rem;
  background: #ffffff;
  box-shadow: 0 1rem 2.5rem rgba(40, 55, 52, 0.14);
}

.donations-image img {
  display: block;
  width: 100%;
  height: 31rem;
  border-radius: 1rem;
  object-fit: cover;
}

.donations-gallery {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 0.75rem;
}

.donations-thumbnail {
  width: 4.5rem;
  height: 4.5rem;
  padding: 0;
  overflow: hidden;
  border: 2px solid transparent;
  border-radius: 0.5rem;
  background: #f3efe6;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    transform 0.2s ease;
}

.donations-thumbnail:hover,
.donations-thumbnail--active {
  border-color: #d7aa67;
  transform: translateY(-2px);
}

.donations-thumbnail img {
  width: 100%;
  height: 100%;
  border-radius: 0;
  object-fit: cover;
}

.donations-info {
  align-self: center;
}

.donations-eyebrow {
  color: #b18a4d;
  font-size: 1rem;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.donations-info h2 {
  max-width: 32rem;
  margin-top: 0.7rem;
  font-size: clamp(2rem, 3.5vw, 2rem);
  font-weight: 900;
  line-height: 1.05;
}

.donations-lead {
  margin-top: 1.3rem;
  color: #68746f;
  font-size: 0.9rem;
  line-height: 1.75;
}

.donations-minimum {
  margin-top: 2rem;
  color: #003d1f;
  font-size: 0.9rem;
  font-weight: 900;
}

.donations-divider {
  margin: 1.3rem 0;
  border: 0;
  border-top: 1px solid #e8e1d3;
}

.donations-amount {
  display: grid;
  gap: 0.6rem;
  margin-top: 1.6rem;
}

.donations-amount-label {
  font-size: 0.85rem;
  font-weight: 700;
}

.donations-chips {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.4rem;
}

.donations-chip {
  flex: 1;
  padding: 0.6rem 0.4rem;
  border: 1px solid #d9d4c8;
  border-radius: 9999px;
  background: #ffffff;
  color: #283734;
  font: inherit;
  font-size: 0.88rem;
  font-weight: 700;
  text-align: center;
  white-space: nowrap;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    background 0.2s ease,
    color 0.2s ease;
}

.donations-chip:hover {
  border-color: #d7aa67;
}

.donations-chip--active {
  border-color: #d7aa67;
  background: #d7aa67;
  color: #003d1f;
}

.donations-custom-row {
  display: flex;
  margin-top: 0.55rem;
}

.donations-custom-row .donations-chip {
  flex: 0 0 auto;
  padding: 0.55rem 1.3rem;
}

.donations-amount-field {
  position: relative;
  width: 100%;
  max-width: 15rem;
}

.donations-amount-prefix {
  position: absolute;
  top: 50%;
  left: 1rem;
  transform: translateY(-50%);
  color: #283734;
  font-weight: 700;
  pointer-events: none;
}

.donations-amount-input {
  width: 100%;
  padding: 0.8rem 1rem 0.8rem 2.2rem;
  border: 1px solid #d9d4c8;
  border-radius: 0.5rem;
  color: #283734;
  font: inherit;
}

.donations-amount-hint {
  color: #c0564c;
  font-size: 0.78rem;
  font-weight: 600;
}

.donations-button {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  margin-top: 1.4rem;
  padding: 0.95rem 1.7rem;
  border-radius: 9999px;
  background: #d7aa67;
  color: #283734;
  font-size: 1rem;
  font-weight: 900;
  transition: background 0.2s ease;
}

.donations-share {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-top: 1.5rem;
  color: #283734;
  font-size: 0.8rem;
}

.donations-share a {
  display: grid;
  width: 2rem;
  height: 2rem;
  place-items: center;
  border-radius: 50%;
  background: #f5f0e5;
  color: #283734;
}

.donations-button:hover {
  background: #c89a56;
}

.donations-note {
  max-width: 28rem;
  margin-top: 1rem;
  color: #87918e;
  font-size: 0.8rem;
  line-height: 1.6;
}

.donations-description {
  width: min(calc(100% - 3rem), 76rem);
  margin: 0 auto;
  padding: 4rem 2rem 5rem;
}

.donations-description h2 {
  font-size: 1.8rem;
  font-weight: 900;
}

.donations-description p {
  max-width: 52rem;
  margin-top: 0.8rem;
  color: #68746f;
  line-height: 1.75;
}

.donations-list {
  max-width: 60rem;
  margin: 0.25rem 0 0;
  padding-left: 1.5rem;
  color: #68746f;
  line-height: 1.75;
}

.donations-list li::marker {
  color: #68746f;
}

.donations-map {
  display: block;
  width: 100%;
  height: 16rem;
  border: 0;
}

/* ===== FAQ ===== */
.donations-faq {
  width: min(calc(100% - 3rem), 76rem);
  margin: 0 auto;
  padding: 0 2rem 4rem;
}

.donations-faq h2 {
  font-size: 1.8rem;
  font-weight: 900;
  color: #003d1f;
}

.donations-faq-item {
  margin-top: 0.9rem;
  padding: 1rem 1.25rem;
  border: 1px solid #e8e1d3;
  border-radius: 0.9rem;
  background: #ffffff;
}

.donations-faq-item summary {
  color: #283734;
  font-weight: 700;
  font-size: 0.95rem;
  cursor: pointer;
}

.donations-faq-item p {
  margin: 0.7rem 0 0;
  color: #68746f;
  font-size: 0.9rem;
  line-height: 1.7;
}

.donations-faq-item a {
  color: #b18a4d;
  font-weight: 700;
  text-decoration: underline;
}

/* ===== POPUP DE CONFIRMACIÓN ===== */
.donation-modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 2400;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(0, 40, 22, 0.55);
  backdrop-filter: blur(4px);
}

.donation-modal {
  position: relative;
  width: min(26rem, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 2rem 1.75rem 1.5rem;
  border-radius: 1.25rem;
  background: #fdf6e9;
  box-shadow: 0 1.5rem 3rem rgba(0, 40, 22, 0.3);
  text-align: center;
}

.donation-modal-close {
  position: absolute;
  top: 0.9rem;
  right: 0.9rem;
  width: 2rem;
  height: 2rem;
  border: 0;
  border-radius: 50%;
  background: rgba(0, 61, 31, 0.08);
  color: #283734;
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.2s ease;
}

.donation-modal-close:hover:not(:disabled) {
  background: rgba(0, 61, 31, 0.15);
}

.donation-modal-icon {
  display: grid;
  width: 3.4rem;
  height: 3.4rem;
  margin: 0 auto 0.75rem;
  place-items: center;
  border-radius: 50%;
  background: #003d1f;
  color: #d7aa67;
  font-size: 1.2rem;
}

.donation-modal h3 {
  margin: 0;
  color: #003d1f;
  font-size: 1.4rem;
  font-weight: 900;
}

.donation-modal-sub {
  margin: 0.4rem 0 0;
  color: #4b5f55;
  font-size: 0.85rem;
}

.donation-modal-amount {
  display: grid;
  gap: 0.15rem;
  margin: 1.25rem 0;
  padding: 1rem 1.25rem;
  border: 1px solid rgba(215, 170, 103, 0.5);
  border-radius: 0.9rem;
  background: #ffffff;
}

.donation-modal-amount-label {
  color: #4b5f55;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.donation-modal-amount-value {
  color: #003d1f;
  font-size: 2.1rem;
  font-weight: 900;
  line-height: 1.1;
}

.donation-modal-amount-detail {
  color: #87918e;
  font-size: 0.78rem;
}

.donation-modal-form {
  display: grid;
  gap: 0.85rem;
  text-align: left;
}

.donation-modal-form label {
  display: grid;
  gap: 0.3rem;
  color: #283734;
  font-size: 0.8rem;
  font-weight: 700;
}

.donation-modal-form input {
  width: 100%;
  padding: 0.65rem 0.85rem;
  border: 1px solid #d9d4c8;
  border-radius: 0.6rem;
  color: #283734;
  font: inherit;
  font-weight: 500;
  box-sizing: border-box;
}

.donation-modal-form input:focus {
  outline: none;
  border-color: #d7aa67;
  box-shadow: 0 0 0 3px rgba(215, 170, 103, 0.2);
}

.donation-modal-row {
  display: grid;
  gap: 0.75rem;
}

.required {
  color: #c0564c;
}

.donation-modal-error {
  margin: 0.9rem 0 0;
  padding: 0.6rem 0.8rem;
  border: 1px solid rgba(192, 86, 76, 0.4);
  border-radius: 0.6rem;
  background: #fdf0ee;
  color: #c0564c;
  font-size: 0.8rem;
  text-align: left;
}

.donation-modal-actions {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 0.65rem;
  margin-top: 1.25rem;
}

.donation-modal-cancel {
  padding: 0.8rem 1.1rem;
  border: 1px solid #d9d4c8;
  border-radius: 9999px;
  background: #ffffff;
  color: #4b5f55;
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;
}

.donation-modal-cancel:hover:not(:disabled) {
  background: #efe8d2;
}

.donation-modal-confirm {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.8rem 1.4rem;
  border: 0;
  border-radius: 9999px;
  background: #d7aa67;
  color: #003d1f;
  font: inherit;
  font-size: 0.9rem;
  font-weight: 900;
  cursor: pointer;
  transition: background 0.2s ease;
}

.donation-modal-confirm:hover:not(:disabled) {
  background: #003d1f;
  color: #d7aa67;
}

.donation-modal-confirm:disabled {
  opacity: 0.6;
  cursor: wait;
}

.donation-modal-note {
  margin: 0.9rem 0 0;
  color: #87918e;
  font-size: 0.72rem;
  line-height: 1.5;
}

@media (max-width: 700px) {
  .donations-hero {
    min-height: 14rem;
  }

  .donations-chip {
    font-size: 0.75rem;
    padding: 0.5rem 0.25rem;
  }

  .donations-custom-row .donations-chip {
    padding: 0.5rem 1.1rem;
  }

  .donations-content {
    grid-template-columns: 1fr;
    gap: 1.5rem;
    width: calc(100% - 1rem);
    margin-top: -1.5rem;
    padding: 1rem;
  }

  .donations-image img {
    height: 18rem;
  }

  .donations-thumbnail {
    width: 3.8rem;
    height: 3.8rem;
  }

  .donations-info h2 {
    font-size: 1.9rem;
  }

  .donations-lead {
    font-size: 0.95rem;
  }

  .donations-minimum {
    margin-top: 1.2rem;
  }

  .donations-description {
    width: calc(100% - 1rem);
    padding: 2rem 1rem 3rem;
  }

  .donations-map {
    height: 13rem;
  }
}
</style>
