import { Test, TestingModule } from "@nestjs/testing"
import { ContextIdFactory } from "@nestjs/core"
import { MaterialsController } from "./materials.controller.js"
import { MaterialsService } from "./materials.service.js"
import { SlugService } from "../shared/slug/slug.service.js"
import { RequestIdService } from "../shared/scope/request-id.service.js"
import { TransientCounterService } from "../shared/scope/transient-counter.service.js"

describe("MaterialsController", () => {
    let module: TestingModule
    let controller: MaterialsController

    beforeEach(async () => {
        module = await Test.createTestingModule({
            controllers: [MaterialsController],
            providers: [MaterialsService, SlugService, RequestIdService, TransientCounterService]
        }).compile()

        module.get(MaterialsService).onModuleInit()
        controller = await module.resolve(MaterialsController)
    })

    it("should return all materials", () => {
        expect(controller.findAll({})).toHaveLength(3)
    })

    it("should parse query params", () => {
        const heavy = controller.findAll({ isHeavyCargo: true })
        expect(heavy.every(m => m.isHeavyCargo)).toBe(true)
        expect(controller.findAll({ maxPrice: 100 })).toHaveLength(1)
        expect(controller.findAll({ limit: 2 })).toHaveLength(2)
    })

    it("should find by id and by slug", () => {
        expect(controller.findOne("3").title).toBe("Бетон М300 товарний")
        expect(controller.findBySlug("tsement-pts-500").id).toBe("1")
    })

    it("should create material with slug", () => {
        const created = controller.create({
            title: "Пісок річковий",
            price: 650,
            unitOfMeasure: "m3",
            weightPerUnitKg: 1500,
            isHeavyCargo: true
        })
        expect(created.slug).toBe("pisok-richkovyi")
    })

    it("should create a new controller instance per request context", async () => {
        const first = await module.resolve(MaterialsController, ContextIdFactory.create())
        const second = await module.resolve(MaterialsController, ContextIdFactory.create())

        const a = first.scopeDemo()
        const b = second.scopeDemo()

        expect(first).not.toBe(second)
        expect(a.requestScoped.requestId).not.toBe(b.requestScoped.requestId)
        expect(b.requestScoped.instanceNumber).toBeGreaterThan(a.requestScoped.instanceNumber)
        expect(a.transientScoped.serviceInstance).toBe(b.transientScoped.serviceInstance)
    })
})
