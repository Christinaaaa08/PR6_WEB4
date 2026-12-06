import { Test, TestingModule } from "@nestjs/testing"
import { BadRequestException, NotFoundException } from "@nestjs/common"
import { OrdersService } from "./orders.service.js"
import { MaterialsService } from "../materials/materials.service.js"
import { SlugService } from "../shared/slug/slug.service.js"
import { TransientCounterService } from "../shared/scope/transient-counter.service.js"
import { StoreConfigProvider } from "../shared/config/app-config.provider.js"
import { FeeCalculatorProvider } from "../shared/config/fee-calculator.provider.js"

describe("OrdersService", () => {
    let service: OrdersService

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                OrdersService,
                MaterialsService,
                SlugService,
                TransientCounterService,
                StoreConfigProvider,
                FeeCalculatorProvider
            ]
        }).compile()

        module.get(MaterialsService).onModuleInit()
        service = module.get(OrdersService)
    })

    it("should start with empty order list", () => {
        expect(service.findAll()).toEqual([])
    })

    it("should create order: price from MaterialsService, tax from FEE_CALCULATOR", () => {
        const order = service.createOrder({
            productId: "2",
            quantity: 25,
            customerEmail: "student@college.edu"
        })

        expect(order.productTitle).toBe("Плитка керамічна для підлоги")
        expect(order.productSlug).toBe("plytka-keramichna-dlya-pidlohy")
        expect(order.unitPrice).toBe(420)
        expect(order.subtotal).toBe(10500)
        expect(order.taxPercent).toBe(20)
        expect(order.taxAmount).toBe(2100)
        expect(order.total).toBe(12600)
        expect(order.totalWeightKg).toBe(450)
        expect(order.currency).toBe("UAH")
        expect(order.status).toBe("confirmed")
        expect(service.findAll()).toHaveLength(1)
    })

    it("should round fractional prices to kopecks", () => {
        const order = service.createOrder({ productId: "1", quantity: 3 })
        expect(order.subtotal).toBe(29.4)
        expect(order.taxAmount).toBe(5.88)
        expect(order.total).toBe(35.28)
    })

    it("should throw NotFoundException for unknown product", () => {
        expect(() => service.createOrder({ productId: "mat-404", quantity: 1 })).toThrow(NotFoundException)
    })

    it("should throw BadRequestException for invalid quantity or productId", () => {
        expect(() => service.createOrder({ productId: "1", quantity: 0 })).toThrow(BadRequestException)
        expect(() => service.createOrder({ productId: "", quantity: 1 })).toThrow(BadRequestException)
    })

    it("should find order by id", () => {
        const created = service.createOrder({ productId: "3", quantity: 2 })
        expect(service.findOne(created.orderId)).toEqual(created)
        expect(() => service.findOne("ord-unknown")).toThrow(NotFoundException)
    })
})
