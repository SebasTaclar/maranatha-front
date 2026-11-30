<template>
  <div class="payment-success">
    <div class="container">
      <div class="success-icon">{{ stateIcon }}</div>
      <h1>{{ stateTitle }}</h1>
      <p>{{ stateMessage }}</p>

      <!-- Resumen de la compra verificada -->
      <div v-if="purchase" class="purchase-summary">
        <div class="summary-row">
          <span>Orden</span>
          <strong>#{{ purchase.id }}</strong>
        </div>
        <div class="summary-row" v-for="(item, idx) in purchase.items" :key="idx">
          <span>{{ item.quantity }}x {{ item.productName }}</span>
          <span>${{ item.totalPrice.toLocaleString('es-CO') }}</span>
        </div>
        <div class="summary-row summary-total-row">
          <span>Total</span>
          <strong>${{ purchase.amount.toLocaleString('es-CO') }}</strong>
        </div>
      </div>

      <div v-if="verifying" class="verifying-note">Verificando el estado de tu pago...</div>

      <div class="actions">
        <button v-if="!verifying" @click="goHome" class="btn-primary">Volver al inicio</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { paymentService } from '@/services/api/paymentService'
import type { Purchase } from '@/services/api/paymentService'
import { useQuotation } from '@/composables/useQuotation'

const router = useRouter()
const { clearQuotation } = useQuotation()

const verifying = ref(true)
const approved = ref(false)
const purchase = ref<Purchase | null>(null)

const MAX_ATTEMPTS = 3
const RETRY_DELAY_MS = 2000

const stateIcon = computed(() => (approved.value ? '✅' : '⏳'))
const stateTitle = computed(() => (approved.value ? '¡Pago Exitoso!' : 'Estamos verificando tu pago'))
const stateMessage = computed(() =>
  approved.value
    ? 'Tu pago se ha procesado correctamente. Gracias por tu compra.'
    : 'Tu pago se ha procesado correctamente. Tus números han sido reservados.',
)

const finalizeApproved = () => {
  approved.value = true
  // Solo ahora, con el pago confirmado contra el backend, se limpia el carrito
  clearQuotation()
  sessionStorage.removeItem('pendingPurchaseId')
}

const verifyPurchase = async (attempt = 1): Promise<void> => {
  const pendingPurchaseId = sessionStorage.getItem('pendingPurchaseId')

  // Sin compra pendiente: flujo directo, no hay carrito que gestionar
  if (!pendingPurchaseId) {
    verifying.value = false
    approved.value = true
    return
  }

  try {
    const found = await paymentService.getPurchaseById(pendingPurchaseId)

    if (found && (found.status === 'APPROVED' || found.status === 'COMPLETED')) {
      purchase.value = found
      finalizeApproved()
      verifying.value = false
      return
    }

    if (found && found.status === 'REJECTED') {
      approved.value = false
      verifying.value = false
      return
    }

    // PENDING u otros estados: reintentar un número limitado de veces
    if (attempt < MAX_ATTEMPTS) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS))
      return await verifyPurchase(attempt + 1)
    }

    // Sigue pendiente tras los reintentos: el carrito se conserva
    purchase.value = found
    verifying.value = false
  } catch (error) {
    console.error('Error verificando la compra:', error)
    // Ante error de verificación, conservar el carrito por seguridad
    verifying.value = false
  }
}

onMounted(() => {
  verifyPurchase()
})

onBeforeUnmount(() => {
  // Limpieza defensiva si el usuario navega antes de terminar la verificación
  if (approved.value) sessionStorage.removeItem('pendingPurchaseId')
})

const goHome = () => {
  router.push('/')
}
</script>

<style scoped>
.payment-success {
  min-height: 100vh;
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f172a 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
}

.container {
  background: rgba(30, 41, 59, 0.8);
  border-radius: 16px;
  padding: 3rem;
  text-align: center;
  max-width: 500px;
  width: 100%;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(96, 165, 250, 0.2);
}

.success-icon {
  font-size: 5rem;
  margin-bottom: 1rem;
  filter: drop-shadow(0 0 20px rgba(34, 197, 94, 0.5));
}

h1 {
  color: #22c55e;
  font-size: 2rem;
  margin-bottom: 1rem;
}

p {
  color: #e2e8f0;
  font-size: 1.1rem;
  margin-bottom: 2rem;
  line-height: 1.6;
}

.purchase-summary {
  background: rgba(15, 23, 42, 0.5);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  color: #cbd5e1;
  font-size: 0.9rem;
}

.summary-row strong,
.summary-total-row strong {
  color: #ffffff;
}

.summary-total-row {
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  padding-top: 0.5rem;
  margin-top: 0.5rem;
  font-size: 1rem;
}

.verifying-note {
  color: #94a3b8;
  font-size: 0.85rem;
  margin-bottom: 1.5rem;
}

.btn-primary {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
  border: none;
  padding: 1rem 2rem;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 4px 15px rgba(16, 185, 129, 0.3);
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(16, 185, 129, 0.4);
}
</style>
