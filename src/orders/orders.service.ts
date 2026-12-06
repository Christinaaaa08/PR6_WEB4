import { BadRequestException, Inject, Injectable, NotFoundException, OnModuleInit } from "@nestjs/common"
import { MaterialsService } from "../materials/materials.service.js"
import { STORE_CONFIG, type StoreConfig } from "../shared/config/app-config.provider.js"
import { FEE_CALCULATOR, type FeeCalculator } from "../shared/config/fee-calculator.provider.js"
import { CreateOrderDto } from "./dto/create-order.dto.js"
import { OrderEntity } from "./entities/order.entity.js"

@Injectable()
export class OrdersService implements OnModuleInit {
    private orders: OrderEntity[] = []

    constructor(
        private materialsService: MaterialsService,
        @Inject(STORE_CONFIG) private config: StoreConfig,
        @Inject(FEE_CALCULATOR) private feeCalculator: FeeCalculator
    ) {}

    onModuleInit() {
        console.log("[OrdersService] Готовий приймати замовлення (" + this.config.storeName + ")")
    }

    findAll() {
        return this.orders
    }

    findOne(orderId: string) {
        const order = this.orders.find(o => o.orderId === orderId)
        if (!order) {
            throw new NotFoundException(`Замовлення ${orderId} не знайдено`)
        }
        return order
    }

    createOrder(dto: CreateOrderDto) {
        if (!dto.productId) {
            throw new BadRequestException("productId обов`язковий")
        }
        const quantity = Number(dto.quantity)
        if (isNaN(quantity) || quantity <= 0) {
            throw new BadRequestException("quantity має бути більше 0")
        }

        // якщо матеріалу немає то findOne сам кине 404
        const material = this.materialsService.findOne(dto.productId)

        const subtotal = Number((material.price * quantity).toFixed(2))
        const tax = this.feeCalculator.calculateTax(subtotal)
        const total = Number((subtotal + tax).toFixed(2))

        const order: OrderEntity = {
            orderId: "ord-" + Date.now() + "-" + (this.orders.length + 1),
            productId: material.id,
            productTitle: material.title,
            productSlug: material.slug,
            unitOfMeasure: material.unitOfMeasure,
            unitPrice: material.price,
            quantity: quantity,
            totalWeightKg: Number((material.weightPerUnitKg * quantity).toFixed(2)),
            isHeavyCargo: material.isHeavyCargo,
            subtotal: subtotal,
            taxPercent: this.config.taxPercent,
            taxAmount: tax,
            total: total,
            currency: this.config.defaultCurrency,
            customerEmail: dto.customerEmail,
            status: "confirmed",
            createdAt: new Date().toISOString()
        }

        this.orders.push(order)
        console.log("Нове замовлення " + order.orderId + ", сума " + order.total + " " + order.currency)
        return order
    }
}
