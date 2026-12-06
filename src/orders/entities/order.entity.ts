export class OrderEntity {
    orderId: string
    productId: string
    productTitle: string
    productSlug: string
    unitOfMeasure: string
    unitPrice: number
    quantity: number
    totalWeightKg: number
    isHeavyCargo: boolean
    subtotal: number
    taxPercent: number
    taxAmount: number
    total: number
    currency: string
    customerEmail?: string
    status: string
    createdAt: string
}
