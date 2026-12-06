import { Test, TestingModule } from "@nestjs/testing"
import { OrdersController } from "./orders.controller.js"
import { OrdersService } from "./orders.service.js"
import { MaterialsService } from "../materials/materials.service.js"
import { STORE_CONFIG } from "../shared/config/app-config.provider.js"
import { FEE_CALCULATOR, type FeeCalculator } from "../shared/config/fee-calculator.provider.js"

describe("OrdersController", () => {
    let controller: OrdersController

    const materialsServiceMock = {
        findOne: (id: string) => ({
            id,
            title: "Бетон М300 товарний",
            slug: "beton-m300-tovarnyi",
            price: 2950,
            unitOfMeasure: "m3",
            weightPerUnitKg: 2400,
            isHeavyCargo: true
        })
    }
    const feeCalculatorMock: FeeCalculator = {
        calculateTax: amount => amount * 0.1
    }

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [OrdersController],
            providers: [
                OrdersService,
                { provide: MaterialsService, useValue: materialsServiceMock },
                {
                    provide: STORE_CONFIG,
                    useValue: {
                        storeName: "Test",
                        defaultCurrency: "UAH",
                        taxPercent: 10
                    }
                },
                { provide: FEE_CALCULATOR, useValue: feeCalculatorMock }
            ]
        }).compile()

        controller = module.get(OrdersController)
    })

    it("should create order using injected (mocked) providers", () => {
        const order = controller.createOrder({ productId: "3", quantity: 2 })
        expect(order.subtotal).toBe(5900)
        expect(order.taxAmount).toBe(590)
        expect(order.total).toBe(6490)
        expect(order.totalWeightKg).toBe(4800)
    })

    it("should list and fetch orders", () => {
        const order = controller.createOrder({ productId: "3", quantity: 1 })
        expect(controller.findAll()).toHaveLength(1)
        expect(controller.findOne(order.orderId).orderId).toBe(order.orderId)
    })
})
