import { apiClient } from './apiConfig'
import type { ApiResponse } from './apiConfig'

// Tipos para el sistema de pagos de productos
export interface CreateProductPaymentRequest {
  buyerEmail: string
  buyerName: string
  buyerIdentificationNumber: string
  buyerContactNumber: string
  shippingAddress?: string
  items: {
    productId: number
    quantity: number
    selectedColor?: string
    extraData?: Record<string, unknown>
  }[]
}

export interface ProductPaymentItem {
  productName: string
  quantity: number
  unitPrice: number
  totalPrice: number
  selectedColor?: string
}

export interface ProductPaymentResponse {
  message: string
  purchase: {
    id: number
    totalAmount: number
    currency: string
    status: string
    orderStatus: string
    items: ProductPaymentItem[]
  }
  payment: {
    wompiTransactionId?: string
    boldTransactionId?: string
    paymentUrl: string
    provider: string
  }
}

export interface Purchase {
  id: number
  items: ProductPaymentItem[]
  buyerEmail: string
  buyerName: string
  buyerContactNumber?: string
  buyerIdentificationNumber?: string
  shippingAddress?: string
  status: 'PENDING' | 'APPROVED' | 'COMPLETED' | 'REJECTED' | 'CANCELLED'
  orderStatus?: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED'
  amount: number
  currency: string
  createdAt: string
  updatedAt: string
}

export interface GetPurchasesResponse {
  email?: string
  count: number
  purchases: Purchase[]
}

export class PaymentService {
  /**
   * Crear un nuevo pago para productos del checkout (Wompi)
   */
  async createProductPayment(
    request: CreateProductPaymentRequest,
  ): Promise<ApiResponse<ProductPaymentResponse>> {
    try {
      const response = await apiClient.post<ProductPaymentResponse>('/payment/create', request)
      return response
    } catch (error) {
      console.error('Error creating product payment:', error)
      throw error
    }
  }

  /**
   * Crear un nuevo pago con Bold para productos del checkout
   */
  async createBoldPayment(
    request: CreateProductPaymentRequest,
  ): Promise<ApiResponse<ProductPaymentResponse>> {
    try {
      const response = await apiClient.post<ProductPaymentResponse>('/payment/bold/create', request)
      return response
    } catch (error) {
      console.error('Error creating Bold payment:', error)
      throw error
    }
  }

  /**
   * Obtener todas las compras de un usuario por email
   */
  async getPurchasesByEmail(email: string): Promise<ApiResponse<GetPurchasesResponse>> {
    try {
      const response = await apiClient.get<GetPurchasesResponse>(
        `/purchases?email=${encodeURIComponent(email)}`,
      )
      return response
    } catch (error) {
      console.error('Error getting purchases:', error)
      throw error
    }
  }

  /**
   * Obtener todas las compras (solo para administradores)
   */
  async getAllPurchases(): Promise<ApiResponse<GetPurchasesResponse>> {
    try {
      const response = await apiClient.get<GetPurchasesResponse>('/purchases')
      return response
    } catch (error) {
      console.error('Error getting all purchases:', error)
      throw error
    }
  }

  /**
   * Obtener una compra por su ID.
   * La API no expone GET /purchases/{id}, por lo que se trae el listado
   * y se filtra client-side.
   */
  async getPurchaseById(purchaseId: string | number): Promise<Purchase | null> {
    try {
      const response = await this.getAllPurchases()
      if (response.success && response.data) {
        const found = response.data.purchases.find(
          (p) => String(p.id) === String(purchaseId),
        )
        return found || null
      }
      return null
    } catch (error) {
      console.error('Error getting purchase by ID:', error)
      return null
    }
  }

  /**
   * Verificar si un usuario ya compró un producto específico
   */
  async hasUserPurchasedProduct(email: string, productName: string): Promise<boolean> {
    try {
      const response = await this.getPurchasesByEmail(email)
      if (response.success && response.data) {
        return response.data.purchases.some(
          (purchase) =>
            purchase.items?.some((item) => item.productName === productName) &&
            (purchase.status === 'APPROVED' || purchase.status === 'COMPLETED'),
        )
      }
      return false
    } catch (error) {
      console.error('Error checking product purchase:', error)
      return false
    }
  }

  /**
   * Reenviar email de compra exitosa
   */
  async resendPurchaseEmail(purchaseId: string): Promise<ApiResponse<{ message: string }>> {
    try {
      const response = await apiClient.post<{ message: string }>('/purchase/resend-email', {
        purchaseId,
      })
      return response
    } catch (error) {
      console.error('Error resending purchase email:', error)
      throw error
    }
  }

  /**
   * Actualizar el estado de envío (orderStatus) de una compra.
   * Al pasar a DELIVERED el backend envía el Newsletter-3 de confirmación de entrega.
   */
  async updatePurchaseOrderStatus(
    purchaseId: string,
    orderStatus: 'PENDING' | 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED',
  ): Promise<ApiResponse<{ message: string; purchase: Purchase }>> {
    try {
      const response = await apiClient.put<{ message: string; purchase: Purchase }>(
        `/purchase/${purchaseId}/update`,
        { orderStatus },
      )
      return response
    } catch (error) {
      console.error('Error updating purchase order status:', error)
      throw error
    }
  }

  /**
   * Actualizar email de una compra
   */
  async updatePurchaseEmail(
    purchaseId: string,
    buyerEmail: string,
  ): Promise<ApiResponse<{ message: string; purchase: Purchase }>> {
    try {
      const response = await apiClient.put<{ message: string; purchase: Purchase }>(
        `/purchase/${purchaseId}/update`,
        { buyerEmail },
      )
      return response
    } catch (error) {
      console.error('Error updating purchase email:', error)
      throw error
    }
  }
}

// Instancia singleton del servicio de pagos
export const paymentService = new PaymentService()
